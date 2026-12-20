export const roles = ["contributor","author","course creator","reviewer","moderator","administrator","super administrator"] as const;
export type Role = typeof roles[number];
export const levels = ["Curious Mind","Explorer","Thinker","Investigator","Analyst","Strategist","Scholar","Intellectual","Sage","Polymath"];
export const cutoffs = [0,100,300,600,1000,1750,2750,4000,6000,10000];
export const rewards = {article:10,lesson:20,course:150,assessment:30,daily:25,publishedArticle:100,publishedCourse:300,week:75};
export const games = ["Memory Matrix","Logic Grid","Bias Detective","The Dilemma","The Governor"];
export const topics = ["Critical thinking","Strategic thinking","Logical reasoning","Decision-making","Memory and attention","Game theory","Social psychology","Geopolitics","Global affairs","Philosophy","Ethics","Economics","Behavioural science","Media literacy","Personal development"];
export const badgeGroups = {
  "Early members":["Founding 100","Early Adopter","Beta Pioneer","Day One"],
  Contributors:["Founding Developer","Founding Educator","Course Creator","Author","Content Reviewer","Game Developer","Creative Contributor","Community Contributor"],
  Community:["Published Author","Community Voice","Influential Writer","Knowledge Contributor"],
  Learning:["First Chapter","Curious Mind","Deep Thinker","Knowledge Seeker","Consistent Learner","Scholar"],
};
export const statuses = ["DRAFT","SUBMITTED","UNDER_REVIEW","REVISION_REQUESTED","APPROVED","PUBLISHED","REJECTED","ARCHIVED"] as const;
export type Status = typeof statuses[number];
export interface Question {prompt:string; choices:string[]; answer?:number; explanation:string; pool?:string}
export interface Part {id:string; module:string; title:string; body:string; reflection:string; questions:Question[]}
export type Work = {cover?:string;id:string; kind:"article"|"course"; title:string; description:string; topic:string; author:string; parts:Part[]; revision:number; released?:string; path:string};
export type Draft = Work & {status:Status; reviewer:string; feedback:string; history:{at:string;by:string;status:Status;work:Work}[]; scheduled?:string};
export type Progress = {seconds:number; position:number; depth:number; sections:string[]; updated:string; completed?:string; score?:number; attempts:number; session:string; visits:number};
export type Profile = {id:string; name:string; bio:string; avatar:string; interests:string[]; goal:string; education:string; visible:boolean; notify:boolean; size:number; roles:Role[]; created:string; demo:boolean};
export type Activity = {id:string;reason:string; amount:number; at:string};
export type Account = Profile & {bookmarks:string[]; enrolled:string[]; progress:Record<string,Progress>; saved:string[]; applications:Record<string,string>; awards:Record<string,string>; events:Activity[]; notifications:string[]; days:string[]; lastGame?:string; arcade?:string; attempts:{part:string;at:string;score:number}[]};
export type Comment = {id:string;work:string;owner:string;body:string;parent:string;hidden:boolean;at:string;reports:string[]};
export type Offer = {id:string;owner:string;kind:string;body:string;at:string;status:string};
export type Opportunity = {id:string;title:string;kind:string;topic:string;deadline:string;url:string;eligibility:string;funding:string;active:boolean};
export type Config = {topics:string[]; games:string[]; rewards:typeof rewards; thresholds:number[]; voice:number; influential:number; launch:string; betaStart:string; earlyDays:number; notice:string; contact:string};
export type State = {accounts:Record<string,Account>; drafts:Record<string,Draft>; live:Record<string,Work>; comments:Comment[]; reactions:Record<string,string[]>; offers:Offer[]; opportunities:Opportunity[]; config:Config; audit:string[]};
export type PublicProfile = Pick<Profile,"id"|"name"|"roles"|"bio"|"avatar">;
export type View = {preview:boolean; me:Account|null; people:PublicProfile[]; works:Work[]; drafts:Draft[]; comments:Comment[]; likes:Record<string,number>; liked:string[]; offers:Offer[]; opportunities:Opportunity[]; config:Config; audit:string[]; totals?:{members:number;minutes:number;completions:number}};
export function admin(u:Profile|null){return !!u?.roles.some(r=>r==="administrator"||r==="super administrator")}
export function reviewer(u:Profile|null){return admin(u)||!!u?.roles.includes("reviewer")}
export function moderator(u:Profile|null){return admin(u)||!!u?.roles.includes("moderator")}
export function level(xp:number,limits:number[]){return Math.max(0,limits.filter(n=>xp>=n).length-1)}
export const day=(n=Date.now())=>new Date(n).toISOString().slice(0,10);
export const keyFor=(w:Work,p:Part)=>[w.id,w.revision,p.id].join(":");
export function streak(days:string[]){
 let count=0,longest=0,prev=0;
 for(const d of [...new Set(days)].sort()){const time=Date.parse(d);count=time-prev===86400000?count+1:1;longest=Math.max(count,longest);prev=time}
 return {current:prev>=Date.parse(day())-86400000?count:0,longest};
}
export function blankPart():Part{return {id:crypto.randomUUID(),title:"",module:"",body:"",reflection:"",questions:[]}}
export function blankWork(kind:Work["kind"],author:string):Work{return {id:"",kind,author,title:"",topic:topics[0],revision:0,description:"",path:"",parts:[blankPart()]}}
export const minutes=(text:string)=>Math.max(1,Math.ceil(text.trim().split(/\s+/).length/200));
