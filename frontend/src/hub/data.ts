import { Account, Profile, State, Draft, Work, topics, rewards, cutoffs, games, day } from "./model";

export function account(id:string,name:string,roles:Profile["roles"],demo=false):Account {
 return {id,name,roles,demo,created:new Date().toISOString(),bio:"",avatar:"",interests:[],goal:"",education:"",visible:false,notify:true,size:19,bookmarks:[],enrolled:[],progress:{},saved:[],applications:{},awards:{},events:[],notifications:[],days:[],attempts:[]};
}
export function initial(preview:boolean):State {
 const state:State={accounts:{},drafts:{},live:{},comments:[],reactions:{},offers:[],opportunities:[],audit:[],
 config:{topics,games,rewards,thresholds:cutoffs,voice:10,influential:50,launch:"",betaStart:"",earlyDays:30,notice:"",contact:""}};
 if(!preview)return state;
 const t=Date.now(),date=(offset:number)=>new Date(t+offset*86400000).toISOString();
 const learner=account("learner","Amara",[],true);
 const editor=account("reviewer","Tobi",["reviewer","moderator","contributor"],true);
 const admin=account("admin","EduHub Studio",["administrator","super administrator","author","course creator"],true);
 admin.bio="A demonstration editorial account. All readings here are fictional examples for the local preview.";
 admin.visible=true;
 learner.goal="Learn to question the evidence behind a decision.";
 learner.interests=["Critical thinking","Game theory","Decision-making"];
 learner.events=[{id:"sample-day",reason:"Sample activity",amount:25,at:date(-1)},{id:"sample-lesson",reason:"Sample lesson",amount:20,at:date(-2)}];
 learner.days=[day(t-172800000),day(t-86400000)];
 learner.awards["Curious Mind"]=date(-1);
 learner.notifications=["Welcome to the development preview. Try a short reading or open the Arcade."];
 state.accounts={learner,admin,reviewer:editor};
 const add=(id:string,kind:Work["kind"],title:string,topic:string,description:string,chapters:string[][])=>{
  const w:Work={id,kind,title,topic,author:"admin",revision:1,released:date(-3),description,path:"Everyday reasoning",
   parts:chapters.map(([module,title,body,reflection,prompt,yes,no],i)=>({id:id+i,module,title,body,reflection,questions:[{prompt,choices:[no,yes],answer:1,explanation:yes}]}))};
  state.live[id]=w;
  const draft:Draft={...w,status:"PUBLISHED",feedback:"",reviewer:"reviewer",history:[{work:w,at:date(-3),by:"admin",status:"PUBLISHED"}]};
  state.drafts[id]=draft;
 };
 add("evidence","course","Thinking in evidence","Critical thinking","Separate what you observed from the story you told yourself.",[
 ["Observation","What actually changed?","## At the library\n\nA campus library moves its opening time one hour earlier. The next week, visits double. The coordinator credits the new timetable. What else could explain the change?\n\n## Look for a comparison\n\nExams also started that week. Compare visits with the same exam period last year, and check how many people used the extra hour.\n\n**A change in timing is a clue, not a verdict.**","Describe another reason visits might rise.","Which comparison helps most?","Visits in the same exam period last year","The coordinator’s confidence"],
 ["Inference","What would change your mind?","## Decide in advance\n\nWrite down a prediction before looking at more data. If earlier opening is the reason, the new hour should see sustained use.\n\n## Revise your view\n\nIf visits return to normal once exams end, update your explanation. Keep the observations even when you discard the story.","Write one result that would weaken your explanation.","When should a prediction be recorded?","Before reviewing the next results","After choosing a conclusion"]]);
 add("strategy","course","The choices we make together","Game theory","Explore incentives in a shared community project.",[
 ["Incentives","A shared water tank","## A shared resource\n\nTwo neighbours can pay for a repair together. Each would prefer to save money if the other pays. Yet if both wait, the tank stays broken.\n\n## Changing the terms\n\nA joint pledge that only takes effect when both agree can reduce uncertainty. Repeated interactions can also give both parties a reason to cooperate.","What would make a pledge credible?","Which arrangement reduces the risk of paying alone?","A conditional joint pledge","A private wish that the other person pays"]]);
 add("headline","article","Before you forward that headline","Media literacy","A short pause can change what reaches your group chat.",[
 ["","Trace the claim","## A message arrives\n\nA screenshot promises a scholarship and says applications close tonight. A familiar name appears at the top. Urgency makes it tempting to share immediately.\n\n## Follow the trail\n\nLook for the original announcement on the institution’s official site. Compare the date, eligibility rules and application address. A genuine old announcement can still be misleading today.\n\n## Share the source\n\nIf you find the current notice, share its link with the date you checked. If you cannot confirm it, explain what remains uncertain.","Which part of the screenshot could you verify independently?","Which evidence is strongest?","A current official announcement","A widely shared screenshot"]]);
 add("choices","article","The cost of saying yes","Decision-making","Look at the alternative you leave behind.",[
 ["","One free Saturday","## The alternative\n\nYou can attend a debate or help a friend practise an interview. Both are free. The cost of the debate includes the value of the next best thing you would have done with that time.\n\n## Try the comparison\n\nList the two outcomes. Notice which is time-sensitive and which can be rescheduled. Then ask what additional information could change your choice.","What is the next best use of an hour today?","What is opportunity cost?","The value of the next best alternative","Only money spent"]]);
 learner.enrolled=["evidence"];
 learner.bookmarks=["headline"];
 learner.progress["evidence:1:evidence0"]={seconds:18,position:0,depth:35,sections:["0"],updated:date(-1),attempts:0,session:"fixture",visits:1};
 state.opportunities=[
 {id:"forum",kind:"Fellowship",title:"Youth policy forum",topic:"Critical thinking",funding:"Travel support",eligibility:"University students",deadline:date(8).slice(0,10),url:"",active:true},
 {id:"essay",kind:"Competition",title:"Decisions in daily life essay challenge",topic:"Decision-making",funding:"No entry fee",eligibility:"Young writers across Africa",deadline:date(16).slice(0,10),url:"",active:true},
 {id:"exchange",kind:"Exchange",title:"Campus debate exchange",topic:"Game theory",funding:"Accommodation covered",eligibility:"Student debate clubs",deadline:date(24).slice(0,10),url:"",active:true}];
 learner.saved=["forum"];learner.applications.essay="Interested";
 return state;
}
