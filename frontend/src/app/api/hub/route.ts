import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { getServerSupabase } from "@/lib/supabase/server";
import { account, initial } from "@/hub/data";
import { Account, State, Draft, Work, View, Role, Question, roles, admin, reviewer, moderator, badgeGroups, games, day, keyFor, streak, rewards } from "@/hub/model";
import { previewEnabled } from "@/hub/local";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const globalPool=globalThis as typeof globalThis & {eduPool?:Pool};
const now=()=>new Date().toISOString();
const str=(v:unknown,n=240)=>typeof v==="string"?v.trim().slice(0,n):"";
const num=(v:unknown,max=100)=>Math.min(max,Math.max(0,Math.floor(Number(v)||0)));
const toggle=(a:string[],k:string)=>a.includes(k)?a.filter(x=>x!==k):[...a,k];
const valid=(s:string)=>/^[a-zA-Z0-9-]{1,70}$/.test(s)&&!Object.hasOwn(Object.prototype,s);
class Input extends Error {}
function requireThat(condition:unknown,message="You don’t have permission for this action."):asserts condition{
 if(!condition)throw new Input(message);
}
function asWork(d:Draft):Work{
 const {id,title,topic,author,description,kind,parts,path,revision}=d;
 return {id,title,topic,author,description,kind,parts,path,revision};
}
function publicWork(w:Work):Work{
 return {...w,parts:w.parts.map(p=>({...p,questions:p.questions.map(q=>({prompt:q.prompt,choices:q.choices,explanation:""}))}))};
}
function notice(u:Account,text:string){
 if(u.notify)u.notifications=[text,...u.notifications].slice(0,100);
}
function award(u:Account,name:string){
 if(!u.awards[name]){u.awards[name]=now();notice(u,"Badge earned · "+name)}
}
function recognition(s:State,u:Account) {
 const articles=Object.values(s.live).filter(w=>w.author===u.id&&w.kind==="article");
 const people=new Set(articles.flatMap(w=>s.reactions[w.id]||[]).filter(id=>id!==u.id&&s.accounts[id]));
 for(const [name,n] of [["Community Voice",s.config.voice],["Influential Writer",s.config.influential]] as const) {
  if(people.size>=n)award(u,name);else delete u.awards[name];
 }
}
function reward(s:State,u:Account,id:string,reason:keyof typeof rewards){
 if(u.events.some(e=>e.id===id))return;
 u.events.unshift({id,reason,amount:s.config.rewards[reason],at:now()});
 if(!u.days.includes(day()))u.days.push(day());
 const count=(r:string)=>u.events.filter(e=>e.reason===r).length;
 if(reason==="lesson")award(u,"First Chapter");
 if(count("article")>=3)award(u,"Curious Mind");
 if(count("assessment")>=3)award(u,"Deep Thinker");
 if(count("lesson")>=5)award(u,"Knowledge Seeker");
 if(count("course")>=1)award(u,"Scholar");
 const n=streak(u.days).current;
 if(n>=7)award(u,"Consistent Learner");
 if(n&&n%7===0&&reason!=="week")reward(s,u,"week:"+day(),"week");
 if(reason==="lesson"||reason==="article")reward(s,u,"daily:"+day(),"daily");
}
function publish(s:State,d:Draft){
 const author=s.accounts[d.author];
 const snapshot={...asWork(d),released:now()};
 s.live[d.id]=snapshot;
 d.status="PUBLISHED";d.released=snapshot.released;delete d.scheduled;
 reward(s,author,"published:"+d.id,d.kind==="article"?"publishedArticle":"publishedCourse");
 award(author,d.kind==="course"?"Course Creator":"Author");
 award(author,d.kind==="course"?"Knowledge Contributor":"Published Author");
 notice(author,"Published · "+d.title);
}
function project(s:State,u:Account|null,preview:boolean):View{
 const staff=admin(u),mod=moderator(u);
 const people=Object.values(s.accounts);
 const visible=Object.values(s.live);
 const publicIds=new Set(visible.map(w=>w.author));
 for(const c of s.comments)if(!c.hidden)publicIds.add(c.owner);
 return {preview,me:u,config:s.config,works:visible.map(publicWork),
 people:people.filter(p=>staff||reviewer(u)||p.visible||publicIds.has(p.id)||u?.id===p.id)
 .map(p=>({id:p.id,name:p.name,bio:p.visible?p.bio:"",avatar:p.visible?p.avatar:"",roles:staff?p.roles:[]})),
 drafts:Object.values(s.drafts).filter(d=>u&&(staff||d.author===u.id||reviewer(u)&&d.status!=="DRAFT"&&(!d.reviewer||d.reviewer===u.id))),
 offers:s.offers.filter(o=>reviewer(u)||o.owner===u?.id),
 comments:s.comments.filter(c=>mod||(!c.hidden&&s.live[c.work])).map(c=>({...c,reports:mod?c.reports:[]})),
 likes:Object.fromEntries(Object.entries(s.reactions).map(([k,a])=>[k,a.length])),
 liked:Object.keys(s.reactions).filter(k=>u&&s.reactions[k].includes(u.id)),
 opportunities:s.opportunities.filter(o=>staff||o.active),
 audit:staff?s.audit.slice(0,80):[],
 totals:staff?{members:people.length,minutes:Math.floor(people.flatMap(p=>Object.values(p.progress)).reduce((n,r)=>n+r.seconds,0)/60),completions:people.flatMap(p=>Object.values(p.progress)).filter(r=>r.completed).length}:undefined};
}
type Payload=Record<string,unknown>;
function mutate(s:State,u:Account,a:Payload){
 const op=str(a.op),id=str(a.id);
 requireThat(!id||valid(id),"Invalid identifier");
 const w=s.live[id], d=s.drafts[id],staff=admin(u);
 const log=(msg:string)=>{s.audit.unshift(now()+" · "+u.name+" · "+msg);s.audit=s.audit.slice(0,500)};
 if(op==="profile"){
  u.name=str(a.name,70)||u.name;u.bio=str(a.bio,500);u.goal=str(a.goal);u.education=str(a.education);
  u.interests=s.config.topics.filter(t=>Array.isArray(a.interests)&&a.interests.includes(t));
  u.visible=!!a.visible;u.notify=!!a.notify;u.size=Math.max(16,num(a.size,28));
  if(typeof a.avatar==="string"&&(!a.avatar||/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(a.avatar)))u.avatar=str(a.avatar,400000);
 }else if(op==="readNotifications"){u.notifications=[]}
 else if(op==="offer"){
  requireThat(a.permission&&str(a.body),"Confirm distribution rights and add your proposal.");
  s.offers.unshift({id:randomUUID(),owner:u.id,kind:str(a.kind),body:str(a.body,20000),at:now(),status:"SUBMITTED"});
 }else if(op==="offerStatus"){
  const o=s.offers.find(x=>x.id===id);requireThat(reviewer(u)&&o&&["UNDER_REVIEW","REVISION_REQUESTED","APPROVED","REJECTED","ARCHIVED"].includes(str(a.status)));
  o.status=str(a.status);notice(s.accounts[o.owner],"Proposal · "+o.status);log(o.kind+" "+o.status);
 }else if(op==="draft"){
  requireThat(!d||staff||d.author===u.id);
  requireThat(!d||["DRAFT","REVISION_REQUESTED","REJECTED","PUBLISHED","ARCHIVED"].includes(d.status),"This version is already in review.");
  requireThat(!d||a.revision===d.revision,"This draft changed. Reload before editing.");
  requireThat(str(a.title)&&Array.isArray(a.parts)&&a.parts.length>0,"A title and at least one section are required.");
  const parts=a.parts.slice(0,80).map((part:Payload,i:number)=>({
   id:valid(str(part.id))?str(part.id):randomUUID(),title:str(part.title,180)||"Section "+(i+1),
   module:str(part.module,120),body:str(part.body,750000),reflection:str(part.reflection,1000),
   questions:(Array.isArray(part.questions)?part.questions:[]).slice(0,40).map((q:Question)=>{
    const choices=q.choices.slice(0,8).map(c=>str(c,500));
    requireThat(str(q.prompt)&&choices.length>1&&choices.every(Boolean)&&Number.isInteger(q.answer)&&Number(q.answer)>=0&&Number(q.answer)<choices.length,"Complete all question fields.");
    return {prompt:str(q.prompt,500),choices,answer:Number(q.answer),explanation:str(q.explanation,800),pool:str(q.pool)};
   })
  }));
  requireThat(new Set(parts.map(p=>p.id)).size===parts.length,"Duplicate lesson IDs.");
  requireThat(a.parts.every(p=>typeof p.body==="string"&&p.body.length<=750000),"Please reduce this lesson to 750,000 characters including images.");
  if(a.submit)requireThat(a.permission&&parts.every(p=>p.body),"Confirm your rights and include written material in each lesson.");
  const author=staff&&valid(str(a.author))&&s.accounts[str(a.author)]?str(a.author):d?.author||u.id;
  const item:Draft={id:d?.id||randomUUID(),author,kind:d?.kind||(a.kind==="course"?"course":"article"),title:str(a.title,180),cover:typeof a.cover==="string"&&a.cover.length<400000&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(a.cover)?a.cover:"",description:str(a.description,600),topic:str(a.topic),path:str(a.path),parts,revision:(d?.revision||0)+1,
   status:a.submit?"SUBMITTED":"DRAFT",feedback:"",reviewer:"",history:d?.history||[]};
  item.history.unshift({work:asWork(item),at:now(),by:u.id,status:item.status});
  s.drafts[item.id]=item;log(item.title+" · "+item.status);return {saved:item.id};
 }else if(op==="review"){
  requireThat(d&&reviewer(u)&&a.revision===d.revision);
  const target=str(a.status);
  if(target==="UNDER_REVIEW"){
   requireThat(["SUBMITTED","UNDER_REVIEW"].includes(d.status)&&(!d.reviewer||staff||d.reviewer===u.id));
   const person=staff&&str(a.reviewer)?str(a.reviewer):u.id;
   requireThat(valid(person)&&s.accounts[person]&&reviewer(s.accounts[person])&&person!==d.author,"Assign an independent reviewer.");
   d.reviewer=person;d.status="UNDER_REVIEW";
  }else if(target==="APPROVED"||target==="REJECTED"||target==="REVISION_REQUESTED"){
   requireThat(d.status==="UNDER_REVIEW"&&d.author!==u.id&&(staff||d.reviewer===u.id),"An independent reviewer must review the submission.");
   d.feedback=str(a.feedback,3000);d.status=target;
   if(target==="APPROVED")award(u,"Content Reviewer");
  }else if(target==="PUBLISHED"){
   requireThat(staff&&d.status==="APPROVED");
   if(a.schedule&&Date.parse(str(a.schedule))>Date.now())d.scheduled=new Date(str(a.schedule)).toISOString();
   else publish(s,d);
  }else if(target==="ARCHIVED"){
   requireThat(staff);d.status="ARCHIVED";delete d.scheduled;delete s.live[id];recognition(s,s.accounts[d.author]);
  }else throw new Input("Unknown editorial step.");
  d.history.unshift({work:asWork(d),at:now(),by:u.id,status:d.status});
  notice(s.accounts[d.author],d.title+" · "+(d.scheduled?"Scheduled":d.status));log(d.title+" · "+d.status);
 }else if(op==="like"){
  requireThat(w);s.reactions[id]=toggle(s.reactions[id]||[],u.id);recognition(s,s.accounts[w.author]);
 }else if(op==="comment"){
  requireThat(w&&str(a.body),"Write a comment first.");
  const parent=str(a.parent);requireThat(!parent||s.comments.some(c=>c.id===parent&&c.work===id&&!c.hidden));
  s.comments.push({id:randomUUID(),work:id,parent,owner:u.id,body:str(a.body,2000),hidden:false,reports:[],at:now()});
 }else if(op==="flag"||op==="hide"){
  const c=s.comments.find(c=>c.id===id);requireThat(c);
  if(op==="flag"){if(!c.reports.includes(u.id))c.reports.push(u.id)}
  else{requireThat(moderator(u));c.hidden=!c.hidden;c.reports=[];log("Moderation · "+id)}
 }else if(op==="bookmark"){requireThat(w);u.bookmarks=toggle(u.bookmarks,id)}
 else if(op==="enrol"){requireThat(w?.kind==="course");if(!u.enrolled.includes(id))u.enrolled.push(id)}
 else if(["beat","finish","grade"].includes(op)){
  requireThat(w&&w.revision===a.revision,"This version has changed. Reload the page.");
  const part=w.parts.find(p=>p.id===a.part);requireThat(part);
  requireThat(w.kind==="article"||u.enrolled.includes(id),"Enrol before recording progress.");
  const key=keyFor(w,part),t=Date.now();
  const r=u.progress[key]??={seconds:0,depth:0,position:0,sections:[],updated:now(),attempts:0,session:"",visits:0};
  if(op==="beat"){
   const elapsed=Math.max(0,(t-Date.parse(r.updated))/1000);
   if(r.session!==a.session){
    if(r.session&&elapsed<14)return {busy:true};
    r.visits++;r.session=str(a.session);
   }else r.seconds+=Math.min(12,num(a.seconds,12),Math.ceil(elapsed));
   r.position=num(a.position);r.depth=Math.max(r.depth,r.position);
   if(Array.isArray(a.sections))r.sections=[...new Set([...r.sections,...a.sections.slice(0,100).map(x=>str(x,12))])].slice(0,100);
   r.updated=now();
  }else if(op==="grade"){
   requireThat(part.questions.length&&Array.isArray(a.answers)&&r.attempts<10,"No attempts available.");
   const answers=a.answers;
   const score=Math.round(100*part.questions.filter((q,i)=>q.answer===answers[i]).length/part.questions.length);
   r.attempts++;r.score=Math.max(r.score||0,score);
   u.attempts.unshift({part:key,at:now(),score});
   if(score>=70&&w.author!==u.id)reward(s,u,"assessment:"+id+":"+part.id,"assessment");
   return {score,feedback:part.questions.map((q,i)=>(q.answer===answers[i]?"Correct. ":"Try again. ")+q.explanation)};
  }else{
   const seconds=Math.min(60,Math.max(8,Math.floor(part.body.split(/\s+/).length/5)));
   requireThat(r.seconds>=seconds&&r.depth>=80,"Read to the end and spend at least "+seconds+" active seconds here before finishing.");
   r.completed??=now();
   if(w.author!==u.id){
    if(w.kind==="course")reward(s,u,"lesson:"+id+":"+part.id,"lesson");
    if(w.parts.every(p=>u.progress[keyFor(w,p)]?.completed))reward(s,u,w.kind+":"+id,w.kind);
   }
  }
 }else if(op==="arcade"){
  requireThat(a.player===u.id&&typeof a.data==="string"&&a.data.length<1500000);
  u.arcade=a.data;u.lastGame=str(a.game);
 }else if(op==="saveOpportunity"||op==="apply"){
  requireThat(s.opportunities.some(o=>o.id===id&&o.active));
  if(op==="apply"){if(a.status)u.applications[id]=str(a.status);else delete u.applications[id]}
  else u.saved=toggle(u.saved,id);
 }else if(op==="opportunity"){
  requireThat(staff&&str(a.title));const o={id:id||randomUUID(),title:str(a.title),deadline:str(a.deadline),kind:str(a.kind),eligibility:str(a.eligibility),funding:str(a.funding),topic:str(a.topic),url:/^https:\/\//.test(str(a.url))?str(a.url,1500):"",active:!!a.active};
  s.opportunities=[o,...s.opportunities.filter(x=>x.id!==o.id)];log(o.title);
 }else if(op==="role"){
  requireThat(staff&&s.accounts[id]&&id!==u.id&&roles.includes(a.role as Role)&&a.role!=="super administrator"&&(a.role!=="administrator"||(u.demo&&u.roles.includes("super administrator"))));
  s.accounts[id].roles=toggle(s.accounts[id].roles,str(a.role)) as Role[];log("Changed "+str(a.role)+" for "+s.accounts[id].name);
 }else if(op==="badge"){
  const b=str(a.badge);requireThat(staff&&s.accounts[id]&&Object.values(badgeGroups).flat().includes(b)&&!badgeGroups["Early members"].includes(b));
  if(s.accounts[id].awards[b])delete s.accounts[id].awards[b];else award(s.accounts[id],b);
  log("Badge · "+b+" · "+s.accounts[id].name);
 }else if(op==="config"){
  requireThat(staff);const c=s.config;
  c.notice=str(a.notice,500);c.contact=str(a.contact);c.voice=Math.max(1,num(a.voice,100000));c.influential=Math.max(1,num(a.influential,100000));
  c.launch=str(a.launch);c.betaStart=str(a.betaStart);c.earlyDays=num(a.earlyDays,365);
  if(Array.isArray(a.topics))c.topics=[...new Set(a.topics.map(x=>str(x,70)).filter(Boolean))].slice(0,80);
  requireThat(c.topics.length,"Keep at least one topic.");
  c.games=games.filter(g=>Array.isArray(a.games)&&a.games.includes(g));
  for(const k of Object.keys(rewards) as (keyof typeof rewards)[]) c.rewards[k]=num((a.rewards as ConfigRewards)?.[k],10000);
  if(Array.isArray(a.thresholds)){const arr=a.thresholds.map(x=>num(x,1000000));requireThat(arr.length===10&&arr[0]===0&&arr.every((x,i)=>!i||x>arr[i-1]),"Levels must increase from zero.");c.thresholds=arr}
  log("Updated platform settings");
 }else throw new Input("Unknown action.");
 return {};
}
type ConfigRewards=typeof rewards;

async function handle(req:NextRequest){
 const preview=previewEnabled(req.headers.get("host"));
 const connectionString=process.env.EDUHUB_DATABASE_URL;
 if(!connectionString||preview&&new URL(connectionString).host!=="127.0.0.1:54982")return NextResponse.json({error:"The learning database is not configured."},{status:503});
 let client;
 let requestPool:Pool|undefined;
 let sourceProfile:{interests:string|null;goal:string;size:number;education:string}|null=null;
 let saved:string[]=[];
 let applications:Record<string,string>={};
 let listings:State["opportunities"]=[];
 try{
  if(req.method==="POST")requireThat(req.headers.get("origin")===("http://"+req.headers.get("host"))||req.headers.get("origin")===("https://"+req.headers.get("host")));
  const a:Payload=req.method==="POST"?await req.json():{};
  let id="",name="",granted:Role[]=[],registered="",eligible=false;
  if(preview){
   const persona=a.op==="switch"?str(a.id):req.cookies.get("edu-local-persona")?.value;
   if(persona&&["admin","reviewer","learner"].includes(persona))id=persona;
  }else{
   const db=await getServerSupabase();const {data:{user}}=await db.auth.getUser();
   if(user){
    id=user.id;registered=user.created_at;eligible=!!user.email_confirmed_at&&user.app_metadata?.test_account!==true;
    const [profileResult,prefs,favorites,tracker]=await Promise.all([
      db.from("profiles").select("full_name,role,interests,institution,academic_level").eq("id",id).single(),
      db.from("learner_preferences").select("learning_goal,large_text").eq("user_id",id).maybeSingle(),
      db.from("saved_opportunities").select("opportunity_id").eq("user_id",id),
      db.from("applications").select("opportunity_id,status").eq("user_id",id)
    ]);
    const profile=profileResult.data;
    saved=(favorites.data||[]).map(row=>row.opportunity_id);
    applications=Object.fromEntries((tracker.data||[]).map(row=>[row.opportunity_id,row.status]));
    sourceProfile={interests:profile?.interests,goal:prefs.data?.learning_goal||"",size:prefs.data?.large_text?22:19,education:profile?.institution||profile?.academic_level||""};
    requireThat(profile);name=profile.full_name||"Member";
    if(profile.role==="admin")granted.push("administrator");
    if(user.app_metadata?.super_admin===true&&profile.role==="admin")granted.push("super administrator");
    const {data}=await db.from("editorial_grants").select("capability").eq("user_id",id);
    for(const g of data||[])granted.push(g.capability);
   }
  }
  // A Worker cannot share a socket opened in a different request.
  const pool=preview
   ? (globalPool.eduPool??=new Pool({connectionString,max:5,connectionTimeoutMillis:5000}))
   : (requestPool=new Pool({connectionString,max:1,connectionTimeoutMillis:5000}));
  client=await pool.connect();await client.query("begin");
  const tenant=preview?"local-demo":"eduhub";
  await client.query("select pg_advisory_xact_lock(hashtext($1))",[tenant]);
  const stored=await client.query("select state from eduhub_private.hub where name=$1 for update",[tenant]);
  const s:State=stored.rows[0]?.state||initial(preview);
  if(!preview){
   // Use only reviewed public fields from the existing opportunity schema.
   const rows=await client.query(`select id,title,type as kind,coalesce(themes[1],'') as topic,
     to_char(deadline,'YYYY-MM-DD') as deadline,official_url as url,
     array_to_string(eligibility,', ') as eligibility,funding,true as active
     from public.opportunities where status='published' and not is_demo and (deadline is null or deadline>=now())
     order by deadline nulls last limit 100`);
   listings=rows.rows.map(row=>({...row,deadline:row.deadline||"",url:/^https?:\/\//i.test(row.url)?row.url:""}));
  }
  const old=new Map(Object.values(s.accounts).map(p=>[p.id,p.events.length]));
  const u=id?(s.accounts[id]??=account(id,name,granted)):null;
  if(!preview&&u){
   u.roles=[...new Set([...granted,...u.roles.filter(r=>["moderator","course creator","author"].includes(r))])];
   u.created=registered;
   u.saved=saved;u.applications=applications;
   if(sourceProfile){
     u.goal=sourceProfile.goal;u.size=sourceProfile.size;u.education=sourceProfile.education;
     u.interests=s.config.topics.filter(t=>sourceProfile?.interests?.toLowerCase().includes(t.toLowerCase()));
   }
   const launch=Date.parse(s.config.launch),start=Date.parse(registered);
   if(eligible&&launch<=Date.now()){
    if(start>=launch&&start<launch+86400000)award(u,"Day One");
    if(start>=launch&&start<launch+s.config.earlyDays*86400000)award(u,"Early Adopter");
    if(start>=Date.parse(s.config.betaStart)&&start<launch)award(u,"Beta Pioneer");
    if(start>=launch&&Object.values(s.accounts).filter(p=>!p.demo&&p.awards["Founding 100"]).length<100)award(u,"Founding 100");
   }
  }
  for(const d of Object.values(s.drafts))if(d.status==="APPROVED"&&d.scheduled&&Date.parse(d.scheduled)<=Date.now())publish(s,d);
  let result={};
  if(!preview&&["apply","saveOpportunity","profile"].includes(str(a.op)))throw new Input("Use the profile and opportunity pages for your Supabase account.");
  if(a.op&&a.op!=="switch"){requireThat(u,"Sign in to save changes.");result=mutate(s,u,a)}
  if(u&&preview&&u.notify){
   for(const o of s.opportunities.filter(o=>o.active&&u.saved.includes(o.id))){
    const distance=(Date.parse(o.deadline)-Date.parse(day()))/86400000;
    const note=o.title+" · deadline "+o.deadline;
    if(distance>=0&&distance<=7&&!u.notifications.includes(note))notice(u,note);
   }
  }
  for(const p of Object.values(s.accounts)){
   const additions=p.events.slice(0,p.events.length-(old.get(p.id)||0));
   for(const e of additions)await client.query("insert into eduhub_private.xp_ledger(tenant,learner,event_id,reason,amount,earned_at) values ($1,$2,$3,$4,$5,$6) on conflict do nothing",[tenant,p.id,e.id,e.reason,e.amount,e.at]);
  }
  if(!stored.rowCount&&preview)for(const e of s.accounts.learner.events)await client.query("insert into eduhub_private.xp_ledger values ($1,$2,$3,$4,$5,$6) on conflict do nothing",[tenant,"learner",e.id,e.reason,e.amount,e.at]);
  await client.query("insert into eduhub_private.hub(name,state) values ($1,$2) on conflict(name) do update set state=excluded.state,updated_at=now()",[tenant,JSON.stringify(s)]);
  await client.query("commit");
  const view=project(s,u,preview);
  if(!preview)view.opportunities=[...listings,...view.opportunities];
  const res=NextResponse.json({view,result},{headers:{"Cache-Control":"no-store"}});
  if(preview&&a.op==="switch")res.cookies.set("edu-local-persona",id,{sameSite:"strict",httpOnly:true,path:"/"});
  return res;
 }catch(error){
  if(client)await client.query("rollback").catch(()=>{});
  if(!(error instanceof Input))console.error("EduHub request failed",error instanceof Error?error.name:"unknown");
  return NextResponse.json({error:error instanceof Input?error.message:"Could not save or load your workspace. Check the local database."},{status:error instanceof Input?400:503});
 }finally{client?.release();await requestPool?.end()}
}
export const GET=handle;
export const POST=handle;
