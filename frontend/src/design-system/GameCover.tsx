import { useId } from "react";
import type { GameId } from "@/arcade/core";

const series = (n: number) => Array.from({length:n}, (_,i)=>i);
const ink="#0b1020", blue="#2563eb", ice="#dce9ff", white="#fff";

// Scalable game boards shared by the home reel, Arcade and game intros.
export function GameCover({game}:{game:GameId}) {
  const pattern = useId();
  const dark = game==="memory-matrix" || game==="the-governor";
  return <span className="game-art" aria-hidden="true">
    <svg viewBox="0 0 400 208" width="400" height="208" fill="none">
      <defs><pattern id={pattern} width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r=".9" fill={dark?white:ink} opacity=".23"/>
      </pattern></defs>
      <rect width="400" height="208" fill={dark?ink:game==="the-dilemma"?blue:ice}/>
      <rect width="400" height="208" fill={`url(#${pattern})`}/>
      {game==="memory-matrix" && <g transform="translate(200 105) scale(1 .61) rotate(-45) translate(-108 -108)">
        {series(16).map(i=>{
          const on=[1,4,6,11,13].includes(i);
          return <g key={i} transform={`translate(${i%4*55} ${Math.floor(i/4)*55})`}>
            <rect x="-8" y="8" width="49" height="49" rx="7" fill={on?"#133eae":"#233453"}/>
            <rect width="49" height="49" rx="7" fill={on?blue:"#263858"} stroke={on?"#abceff":"#58729e"}/>
            {on&&<rect className="art-light" x="12" y="12" width="25" height="25" rx="4" fill={white}/>}
          </g>
        })}
      </g>}
      {game==="logic-grid" && <g transform="rotate(-12 200 104)">
        <rect x="116" y="24" width="180" height="180" rx="15" fill="#93b6fa"/>
        <rect x="110" y="14" width="180" height="180" rx="15" fill={white} stroke={ink} strokeWidth="3"/>
        {[1,2,3].map(i=><path key={i} d={`M110 ${14+i*45}h180 M${110+i*45} 14v180`} stroke="#abc1e7" strokeWidth="2"/>)}
        {series(16).map(i=><g key={i} transform={`translate(${132+i%4*45} ${36+Math.floor(i/4)*45})`}>
          {[2,4,11,13].includes(i)?<circle r="14" fill={blue} className="art-light"/>:
            [0,5,7,10,12,15].includes(i)&&<path d="M-8-8 8 8M-8 8 8-8" stroke={ink} strokeWidth="4" strokeLinecap="round"/>}
        </g>)}
      </g>}
      {game==="bias-detective" && <>
        <g transform="rotate(-10 196 100)">
          <rect x="104" y="18" width="165" height="200" rx="6" fill={white} stroke={ink} strokeWidth="2"/>
          <path d="M122 43h90" stroke={ink} strokeWidth="10"/>
          {series(9).map(i=><path key={i} d={`M122 ${65+16*i}h${i%3===1?84:130}`} stroke="#9aafcf" strokeWidth="5"/>)}
        </g>
        <g className="art-focus"><path d="m252 129 58 55" stroke={ink} strokeWidth="21" strokeLinecap="round"/>
        <circle cx="216" cy="92" r="58" fill={blue} stroke={ink} strokeWidth="9"/>
        <path d="M172 92Q216 40 260 92Q216 144 172 92" fill="white"/><circle cx="216" cy="92" r="21" fill={ink}/><circle cx="223" cy="85" r="6" fill="white"/></g>
      </>}
      {game==="the-dilemma" && <>
        {[false,true].map(right=><g key={String(right)} transform={right?"translate(400 208) rotate(180)":""}>
          <path d="M0 160H126Q151 160 170 137L233 67Q249 48 274 48H356" stroke={right?ink:white} strokeWidth="22"/>
          <path d="M330 14 377 48 330 82Z" fill={right?ink:white}/>
        </g>)}
        <circle cx="200" cy="104" r="35" fill={white} stroke={blue} strokeWidth="8"/>
        <path d="M200 85 219 104 200 123 181 104Z" fill={ink} className="art-light"/>
      </>}
      {game==="the-governor" && <>
        <circle cx="200" cy="145" r="122" fill={blue}/>
        {series(8).map(i=><circle key={i} cx="200" cy="145" r={132+i*10} stroke="#729aff" opacity=".28"/>)}
        <path d="M200 66V18h38l-8 10 8 10h-35" fill={white} stroke={white} strokeWidth="3"/>
        <path d="M134 110a66 58 0 0 1 132 0" fill={white}/>
        <path d="M179 106q1-50 21-54 21 4 21 54" stroke={blue} strokeWidth="4"/>
        <path d="M96 103h208v12H96zM104 123h192v60H104z" fill={ink}/>
        {series(7).map(i=><rect key={i} x={109+28*i} y="120" width="14" height="58" fill={white}/>)}
        <path d="M96 184h208M84 196h232" stroke={ice} strokeWidth="7"/>
      </>}
    </svg>
  </span>
}
