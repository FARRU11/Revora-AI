// Backend checks: database rules (privacy, limits, do-not-contact) and scoring/drafting logic.
// Run with: npm run test:backend
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(`
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.sub', true),'')::uuid $$;
create role authenticated; create role anon;
grant usage on schema public, auth to authenticated, anon;
`);
await db.exec(readFileSync(new URL("../migrations/20261208000000_init.sql", import.meta.url),"utf8"));
await db.exec(readFileSync(new URL("../migrations/20261224000000_ai_calls.sql", import.meta.url),"utf8"));
await db.exec("grant select,insert,update,delete on all tables in schema public to authenticated;");
const A="11111111-1111-1111-1111-111111111111", B="22222222-2222-2222-2222-222222222222";
await db.exec(`insert into auth.users values ('${A}'),('${B}')`);
const as = async (u, sql, p=[]) => { await db.exec(`set role authenticated; set request.sub='${u}'`); try { return await db.query(sql,p); } finally { await db.exec("reset role"); } };
const fail = async (f, re) => { try { await f(); assert.fail("expected error"); } catch(e){ assert.match(String(e.message), re); } };

// RLS: B cannot see A's data
await as(A, "insert into leads(company,domain,contact_email) values('Acme','acme.com','Sam@Acme.com')");
assert.equal((await as(B,"select * from leads")).rows.length,0);
assert.equal((await as(A,"select contact_email from leads")).rows[0].contact_email,"sam@acme.com");
// B cannot insert a lead as A
await fail(()=>as(B,`insert into leads(user_id,company,domain) values('${A}','X','x.com')`), /row-level security/);
// draft ok, then suppression blocks
const lead=(await as(A,"select id from leads")).rows[0].id;
await as(A,"insert into drafts(lead_id,subject,body) values($1,'s','b')",[lead]);
await as(A,"insert into suppression(value) values('acme.com')");
assert.equal((await as(A,"select status from drafts")).rows[0].status,"rejected"); // open draft auto-rejected
await fail(()=>as(A,"insert into drafts(lead_id,subject,body) values($1,'s','b')",[lead]), /do-not-contact/);
// B cannot draft for A's lead
await fail(()=>as(B,"insert into drafts(lead_id,subject,body) values($1,'s','b')",[lead]), /Lead not found/);
// quotas: 50 leads/month (1 already)
for (let i=0;i<50;i++) await as(B,"insert into leads(company,domain) values('c','d'||$1||'.com')",[i]);
await fail(()=>as(B,"insert into leads(company,domain) values('c','over.com')"), /Monthly leads limit/);
// deleting does not refund quota
await as(B,"delete from leads");
await fail(()=>as(B,"insert into leads(company,domain) values('c','again.com')"), /Monthly leads limit/);
// clients cannot edit usage
await as(B,"update usage set leads=0"); assert.equal((await as(B,"select leads from usage")).rows[0].leads,50);
// AI spending guard: 200 calls per user, 3000 for everyone, none for signed-out visitors
const take = async (u) => (await as(u,"select take_ai_call() ok")).rows[0].ok;
for (let i=0;i<200;i++) assert.equal(await take(A), true);
assert.equal(await take(A), false); assert.equal(await take(B), true);
await db.exec(`update usage set ai_calls=2900 where user_id='${A}'`); // 2901 in total with B's one
for (let i=0;i<99;i++) assert.equal(await take(B), true);
assert.equal(await take(B), false);
await db.exec("set role anon"); await fail(()=>db.query("select take_ai_call()"), /permission denied/); await db.exec("reset role");
console.log("SQL tests passed");

// lib logic
const load = async (f) => {
  const out = await build({entryPoints:[new URL(`../functions/api/${f}`, import.meta.url).pathname],bundle:true,format:"esm",write:false});
  return import("data:text/javascript;base64,"+Buffer.from(out.outputFiles[0].text).toString("base64"));
};
const L = await load("lib.ts");
assert.equal(L.cleanDomain("https://www.Acme.com/path?x"),"acme.com"); assert.equal(L.cleanDomain("not a domain"),null); assert.equal(L.cleanDomain("localhost"),null);
for (const ip of ["127.0.0.1","10.1.2.3","192.168.0.1","172.20.1.1","169.254.169.254","::1","fd00::1","::ffff:10.0.0.1","0.0.0.0"]) assert.ok(L.isPrivateIp(ip), ip);
for (const ip of ["8.8.8.8","93.184.216.34","2606:4700::1"]) assert.ok(!L.isPrivateIp(ip), ip);
const html=`<html><head><title>Acme Outdoor Gear</title><meta name="description" content="We sell outdoor gear online"></head><body><script>x=1</script><h1>We're hiring</h1><p>Shopify store for camping equipment</p></body></html>`;
const r=L.extractSite(html,"https://acme.com/"); assert.deepEqual(r.signals,["Hiring","Shopify store"]); assert.equal(r.description,"We sell outdoor gear online"); assert.ok(!r.text.includes("x=1"));
const lead2={id:"i",company:"Acme",domain:"acme.com",contact_name:"Sam Lee",contact_role:"",contact_email:"sam@acme.com"};
const icp={industry:"outdoor",keywords:["camping","kayak"],offer:"we help stores sell more",sender_name:"Farrukh",sender_address:""};
const s=L.scoreLead(lead2,icp,r); console.log(s.score, s.reasons.map(x=>x.points+" "+x.text));
assert.equal(s.score,10+10+20+20+10); // read+email+industry+1 of 2 keywords+hiring
assert.equal(L.scoreLead(lead2,icp,null,"timeout").score,10);
const d=L.draftEmail(lead2,icp,r,"https://x/unsub"); assert.match(d.body,/^Hi Sam,/); assert.match(d.body,/hiring/); assert.match(d.body,/Unsubscribe: https:\/\/x\/unsub/); assert.match(d.body,/Farrukh/);
assert.equal(await L.sign("k","a"), await L.sign("k","a")); assert.notEqual(await L.sign("k","a"), await L.sign("k","b"));
console.log("logic tests passed");

// AI step, with a pretend AI: what we send, and what we do with good and bad answers
const AI = await load("ai.ts");
let sent;
const fake = (answer, stop_reason="end_turn") => ({ messages: { create: async (req) => { sent=req; return { stop_reason, content:[{type:"thinking",thinking:""},{type:"text",text:JSON.stringify(answer)}] }; } } });
const part = (points, quote="", reason="Because") => ({points,reason,quote});
const good = { industry: part(30,"outdoor gear online"), keywords: part(99,"CAMPING  equipment"), need: part(20,"they told me they need this"), timing: part(-5) };
const a = await AI.aiScore(fake(good),lead2,icp,r);
assert.equal(a.score,30+20+20+0+10); // too-high and negative points are clamped, contact email adds 10
assert.equal(a.reasons[0].evidence,r.url); assert.equal(a.reasons[1].evidence,r.url);
assert.equal(a.reasons[2].text,"AI guess: Because"); assert.equal(a.reasons[2].evidence,undefined); // made-up quote
assert.ok(!JSON.stringify(sent).includes("sam@acme.com") && !JSON.stringify(sent).includes("Sam Lee")); // contact details stay private
await assert.rejects(AI.aiScore(fake(good,"refusal"),lead2,icp,r), /refusal/);
await assert.rejects(AI.aiScore(fake({}),lead2,icp,r));
const mail = { subject:"Camping gear idea", message:"I saw you sell camping equipment.", quote:"camping equipment" };
const m = L.draftEmail(lead2,icp,r,"https://x/unsub",await AI.aiEmail(fake(mail),lead2,icp,r));
assert.equal(m.subject,mail.subject); assert.match(m.body,/^Hi Sam,\n\nI saw you sell camping equipment\.\n\nBest,\nFarrukh/); assert.match(m.body,/Unsubscribe: https/);
await assert.rejects(AI.aiEmail(fake({...mail,quote:"we won an award"}),lead2,icp,r), /not based/);
await assert.rejects(AI.aiEmail(fake({...mail,message:"Go to https://evil.com"}),lead2,icp,r), /link/);
console.log("AI step tests passed");
