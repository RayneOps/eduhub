import { useState } from "react";
import type { GameId } from "../core";
import c from "./style.module.css";

const samples = {
  "memory-matrix": ["Which symbol came second?", "Circle", "Square", 1, "The order was circle, square, triangle."],
  "logic-grid": ["Kemi arrived before Femi. Ada came last. Who arrived first?", "Kemi", "Femi", 0, "Ada was last, so Kemi had to be first."],
  "bias-detective": ["You only read stories that agree with you. Which bias is at work?", "Anchoring", "Confirmation bias", 1, "Confirmation bias makes supporting evidence feel more convincing."],
  "the-dilemma": ["You and a neighbour both need water. Which move invites cooperation?", "Agree on turns", "Take it all", 0, "A shared rule gives both sides a reason to cooperate next time."],
  "the-governor": ["Your budget is 100. You spend 65 on schools and 45 on roads. What remains?", "10 in reserve", "A gap of 10", 1, "The total is 110. You need to cut spending or find 10 more."],
} as const;

export function TryGame({game,name}:{game:GameId;name:string}) {
  const [step, setStep] = useState(-1);
  const [question,a,b,correct,why] = samples[game];
  const memory=game==="memory-matrix";
  return <details className={c.tryGame} onToggle={e=>{if(!e.currentTarget.open)setStep(-1)}}>
    <summary aria-label={"Try an example of "+name}>Try an example</summary>
    {memory && step===-1 ? <>
      <p>Remember the order</p>
      <p role="img" aria-label="Circle, square, triangle" style={{fontSize:28}}>●　■　▲</p>
      <button type="button" onClick={()=>setStep(0)}>Hide symbols</button>
    </> : <>
      <p>{question}</p>
      {[a,b].map((answer,i)=><button type="button" key={answer} aria-pressed={step===i+1} onClick={()=>setStep(i+1)}>{answer}</button>)}
      <div role="status">{step>0 && <p><b>{step===correct+1?"Correct. ":"Take another look. "}</b>{why}</p>}</div>
      {step>0 && <button type="button" onClick={()=>setStep(-1)}>Try again</button>}
    </>}
  </details>
}
