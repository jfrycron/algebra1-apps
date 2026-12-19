"use client";
import {useState,useRef,useEffect,useId,type PointerEvent as ReactPointerEvent} from "react";
import {regression, num, rText,equation,towns,pairs,bestPair,challenges,moves,fitting,scoreLine,predictionData,reasoning,type Point,type Pair,type Fit} from "./math";
import {penguins} from "./penguins";

type Line=Pick<Fit,"m"|"b">;
type Page={type:"town"|"pair"|"revisit"|"numbers"|"create"|"move"|"fit"|"predict"|"authentic"|"reason"|"practice";i:number};
const pages:Page[]=[
 ...towns.map((_,i)=>({type:"town" as const,i})),
 ...pairs.map((_,i)=>({type:"pair" as const,i})),
 ...[0,2,4,6].map(i=>({type:"revisit" as const,i})),
 {type:"numbers",i:0},{type:"numbers",i:1},
 ...challenges.map((_,i)=>({type:"create" as const,i})),
 ...moves.map((_,i)=>({type:"move" as const,i})),
 ...fitting.map((_,i)=>({type:"fit" as const,i})),
 ...predictionData.map((_,i)=>({type:"predict" as const,i})),
 {type:"authentic",i:0},
 ...[0,3].map(i=>({type:"reason" as const,i})),{type:"practice",i:0}
];
type State={revealed?:boolean;completed?:boolean;wrong?:number;choice?:number;points?:Point[];moved?:number;lineY?:[number,number];showErrors?:boolean;value?:string;result?:boolean;attempted?:boolean};
type Action=(s:State)=>void;
const SIZE=600,PAD=54,PLOT=SIZE-2*PAD;
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
const grid=(max:number,step:number)=>Array.from({length:Math.floor(max/step)+1},(_,i)=>i*step);
const arrow=(direction:"left"|"right")=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={direction==="left"?"M15 6l-6 6 6 6":"M9 6l6 6-6 6"} /></svg>;
function Graph({points,max=12,showLine=false,line,animate=false,town=false,xLabel,yLabel,editable=false,canAdd=false,onEdit,onAdd,dragOnly,handles,onHandle,errors=false,prediction,actual,xDomain,yDomain,xTicks,yTicks,dotRadius}:{
 points:Point[];max?:number;showLine?:boolean;line?:Line|null;animate?:boolean;town?:boolean;xLabel?:string;yLabel?:string;editable?:boolean;canAdd?:boolean;onEdit?:(i:number,p:Point)=>void;onAdd?:(p:Point)=>void;dragOnly?:number;handles?:[number,number];onHandle?:(i:number,y:number)=>void;errors?:boolean;prediction?:Point;actual?:Point;xDomain?:[number,number];yDomain?:[number,number];xTicks?:number[];yTicks?:number[];dotRadius?:number;
}){
 const id=useId().replace(/:/g,"");const svg=useRef<SVGSVGElement>(null);const drag=useRef<{i:number;kind:"point"|"handle"}|null>(null);
 const [xmin,xmax]=xDomain??[0,town?20:max], [ymin,ymax]=yDomain??[0,max];
 const X=(x:number)=>PAD+(x-xmin)/(xmax-xmin)*PLOT,Y=(y:number)=>SIZE-PAD-(y-ymin)/(ymax-ymin)*PLOT;
 const xtick=xTicks??grid(xmax,2),ytick=yTicks??grid(ymax,2);const fit=line===undefined?regression(points):line;
 const get=(e:ReactPointerEvent<SVGSVGElement>,snap=.5):Point=>{
  const matrix=svg.current?.getScreenCTM();if(!matrix)return [0,0];
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
  return [clamp(Math.round(((p.x-PAD)*max/PLOT)/snap)*snap,0,max),clamp(Math.round(((SIZE-PAD-p.y)*max/PLOT)/snap)*snap,0,max)];
 };
 const down=(e:ReactPointerEvent<SVGSVGElement>)=>{
  if(!editable&&!canAdd&&!handles)return;
  const el=e.target as SVGElement;
  const handle=el.getAttribute("data-handle"),idx=el.getAttribute("data-point");
  if(handle!==null&&onHandle){drag.current={i:Number(handle),kind:"handle"};svg.current?.setPointerCapture(e.pointerId);e.preventDefault();return;}
  if(idx!==null&&editable&&onEdit&&(dragOnly===undefined||Number(idx)===dragOnly)){drag.current={i:Number(idx),kind:"point"};svg.current?.setPointerCapture(e.pointerId);e.preventDefault();return;}
  if(canAdd&&idx===null&&handle===null&&el.getAttribute("data-plot")==="true"){onAdd?.(get(e));e.preventDefault();}
 };
 const move=(e:ReactPointerEvent<SVGSVGElement>)=>{if(!drag.current)return;const d=drag.current;if(d.kind==="handle")onHandle?.(d.i,get(e,.1)[1]);else onEdit?.(d.i,get(e));};
 return <svg ref={svg} className={`scatter-graph ${editable||canAdd||handles?"interactive-graph":""}`} viewBox="0 0 600 600" role={editable||canAdd||handles?"application":"img"} aria-label={town?"Water level versus hours since 8 a.m.":"Scatter plot on a coordinate plane"} onPointerDown={down} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
 <defs><clipPath id={`plot-${id}`}><rect x={PAD} y={PAD} width={PLOT} height={PLOT}/></clipPath><clipPath id={`reveal-${id}`}><rect className={animate?"reveal-clip":""} x={PAD} y={PAD} width={PLOT} height={PLOT}/></clipPath></defs>
 <rect data-plot="true" x={PAD} y={PAD} width={PLOT} height={PLOT} fill="white"/>
 {xtick.map(t=><g key={t} pointerEvents="none"><path d={`M${X(t)} ${PAD}V${SIZE-PAD}`} className="grid-line"/><text x={X(t)} y={SIZE-PAD+22} className="tick-label" textAnchor="middle">{t}</text></g>)}{ytick.map(t=><g key={t} pointerEvents="none"><path d={`M${PAD} ${Y(t)}H${SIZE-PAD}`} className="grid-line"/>{t!==0&&<text x={PAD-10} y={Y(t)+5} className="tick-label" textAnchor="end">{t}</text>}</g>)}
 <path d={`M${PAD} ${PAD-10} V${SIZE-PAD} H${SIZE-PAD+10} M${PAD-6} ${PAD} L${PAD} ${PAD-10} L${PAD+6} ${PAD} M${SIZE-PAD} ${SIZE-PAD-6} L${SIZE-PAD+10} ${SIZE-PAD} L${SIZE-PAD} ${SIZE-PAD+6}`} className="axis-line" pointerEvents="none"/>
 {town&&<g pointerEvents="none"><line x1={X(xmin)} x2={X(xmax)} y1={Y(20)} y2={Y(20)} stroke="#566070" strokeWidth="2" strokeDasharray="9 6"/><text x={X(xmax)-4} y={Y(20)-9} textAnchor="end" className="tick-label">Top of levee</text></g>}
 <g clipPath={`url(#plot-${id})`} pointerEvents="none">
 {errors&&fit&&points.map(([x,y],i)=><line key={i} x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(fit.m*x+fit.b)} stroke="#d69b36" strokeWidth="3" strokeDasharray="5 3"/>)}
 {showLine&&fit&&<g clipPath={`url(#reveal-${id})`}><line x1={X(xmin)} x2={X(xmax)} y1={Y(fit.m*xmin+fit.b)} y2={Y(fit.m*xmax+fit.b)} className="regression-line"/></g>}
 {prediction&&<g><path d={`M${X(prediction[0])} ${Y(ymin)}V${Y(prediction[1])}H${X(xmin)}`} stroke="#168a69" strokeWidth="2.8" fill="none" strokeDasharray="7 5"/><circle cx={X(prediction[0])} cy={Y(prediction[1])} r="7" fill="#168a69"/></g>}
 {actual&&<circle cx={X(actual[0])} cy={Y(actual[1])} r="8" fill="#fff" stroke="#b96508" strokeWidth="3"/>}
 </g>
 {points.map(([x,y],i)=><circle key={i} data-point={i} cx={X(x)} cy={Y(y)} r={dotRadius??(editable?7.8:6.2)} className={editable?"data-dot editable-dot":"data-dot"} style={{opacity:dotRadius === 3.6 ? .6 : 1,cursor:editable&&(dragOnly===undefined||dragOnly===i)?"grab":"default"}}/>)}
 {handles?.map((y,i)=><g key={i}><circle data-handle={i} cx={X(i===0?2:10)} cy={Y(y)} r="12" className="line-handle"/><circle pointerEvents="none" cx={X(i===0?2:10)} cy={Y(y)} r="4" fill="#2474e5"/></g>)}
 {(town||xLabel)&&<text x="300" y="594" className="axis-label" textAnchor="middle">{town?"Hours since 8 a.m.":xLabel}</text>}
 {(town||yLabel)&&<text transform={`translate(${xDomain?-12:17} 300) rotate(-90)`} className="axis-label" textAnchor="middle">{town?"Water level (ft)":yLabel}</text>}
 </svg>
}
function ActionButton({children,onClick,success=false,disabled=false}:{children:React.ReactNode;onClick:()=>void;success?:boolean;disabled?:boolean}){return <button className={success?"next":"primary"} onClick={onClick} disabled={disabled}>{success&&<span className="small-check">✓</span>}{children}</button>}
function Choices({labels,state,choose}:{labels:string[];state:State;choose:(i:number)=>void}){return <div className="choices">{labels.map((label,i)=><button key={i} className={`choice ${state.completed&&state.choice===i?"choice-correct":state.wrong===i?"choice-incorrect":""}`} disabled={state.completed} onClick={()=>choose(i)}>{state.completed&&state.choice===i?"✓  ":""}{label}</button>)}</div>}
const numbers=[{a:.63,b:-.94,correct:1,reason:"−0.94 is closer to −1 than 0.63 is to 1."},{a:-.85,b:.85,correct:2,reason:"Both have the same absolute value: 0.85."}];
function Content({page,state,set,go,wrong,practice}:{page:Page;state:State;set:Action;go:()=>void;wrong:()=>void;practice?:{pair?:Pair;reason?:number;numeric?:{a:number;b:number};predict?:{x:number;m:number;b:number}}}){
 const mark=(choice:number,correct:number)=>{if(state.completed)return;set({...state,choice,attempted:true,completed:choice===correct,wrong:choice===correct?undefined:choice});if(choice!==correct)wrong();};
 const finish=(valid:boolean)=>{set({...state,attempted:true,completed:valid,wrong:valid?undefined:0});if(!valid)wrong();};
 const next=<ActionButton onClick={go} success>Correct — Next Problem</ActionButton>;
 const status=(message:string)=><div className="feedback-row" aria-live="polite">{state.completed?<span className="good">{message}</span>:state.wrong!==undefined?<span className="muted">Try again.</span>:null}</div>;
 if(page.type==="town"){
  const fit=regression(towns[page.i])!, time=(20-fit.b)/fit.m;
  return <div className="two-panel town-layout"><div className="graph-pane"><h2>Town {String.fromCharCode(65+page.i)}</h2><Graph points={towns[page.i]} max={22} town showLine={state.revealed} animate prediction={state.revealed?[time,20]:undefined}/></div><div className="question-card town-card">
   <h2>Rising Floodwater</h2><p>Compare the computer’s equation with the one you wrote on paper.</p>
   <div className="result-box">{state.revealed?<><div className="result-label">{page.i===0?"Line of exact fit":"Line of best fit"}</div><div className="equation">{equation(fit)}</div><div className="result-label">Predicted time to reach 20 feet</div><div className="equation">{num(time,1)} hours after 8 a.m.</div></>:<p className="muted">How close was your line?</p>}</div>
   {state.revealed?<ActionButton onClick={go}>Next Problem</ActionButton>:<ActionButton onClick={()=>set({...state,revealed:true})}>Reveal {page.i===0?"Line of Exact Fit":"Line of Best Fit"}</ActionButton>}
   <p className="muted footnote">Simulated data. Not an evacuation forecast.</p>
  </div></div>;
 }
 if(page.type==="pair"||page.type==="revisit"||practice?.pair){
  const pair=practice?.pair??pairs[page.i],showR=page.type==="revisit",correct=bestPair(pair);
  return <div className="comparison-page"><h2>Which one is more trustworthy for linear predictions?</h2><div className="pair-layout">{[pair.a,pair.b].map((ps,i)=><div className="compare-panel" key={i}><h3>Graph {i===0?"A":"B"}</h3><Graph points={ps} showLine/>{showR&&<div className="correlation">r = {rText(regression(ps)!.r)}</div>}</div>)}</div>
   <Choices labels={["Graph A","Graph B","Equally Trustworthy"]} state={state} choose={i=>mark(i,correct)}/>
   <div className="answer-footer">{status(pair.reason)}{state.completed&&next}</div></div>;
 }
 if(page.type==="numbers"||practice?.numeric){
  const data=practice?.numeric??numbers[page.i],correct=Math.abs(Math.abs(data.a)-Math.abs(data.b))<1e-9?2:Math.abs(data.a)>Math.abs(data.b)?0:1;
  return <div className="simple-page"><h2>Which correlation gives the stronger linear relationship?</h2><div className="number-pair"><div><h3>A</h3><div>r = {rText(data.a)}</div></div><div><h3>B</h3><div>r = {rText(data.b)}</div></div></div><Choices labels={["A","B","Equally Strong"]} state={state} choose={i=>mark(i,correct)}/><div className="answer-footer">{status("Compare the distance from zero, not the sign.")}{state.completed&&next}</div></div>;
 }
 if(page.type==="create"||page.type==="move"){
  const isCreate=page.type==="create", challenge=isCreate?challenges[page.i]:moves[page.i], m=isCreate?null:moves[page.i],pts=state.points??m?.points??[],fit=regression(pts),r=fit?.r??NaN, valid=Number.isFinite(r)&&challenge.test(isCreate&&page.i>=5?r:Number(r.toFixed(2)))&&(!isCreate||pts.length===8);
  const change=(points:Point[])=>set({...state,points,wrong:undefined});
  return <div className="two-panel graph-challenge"><div className="graph-pane"><Graph points={pts} showLine={!isCreate||state.completed} animate={isCreate&&state.completed} editable={!state.completed} canAdd={isCreate&&pts.length<8&&!state.completed} dragOnly={m?.one?state.moved:undefined}
   onAdd={p=>{if(!pts.some(q=>q[0]===p[0]&&q[1]===p[1]))change([...pts,p]);}}
   onEdit={(i,p)=>{if(pts.some((q,j)=>i!==j&&q[0]===p[0]&&q[1]===p[1]))return;set({...state,points:pts.map((q,j)=>i===j?p:q),moved:m?.one?i:undefined,wrong:undefined});}}/></div>
   <div className="question-card"><h2>{challenge.title}</h2><p className="target">{challenge.detail}</p><div className={`stat-box ${state.wrong!==undefined?"choice-incorrect":""}`}><span>Correlation coefficient</span><strong>r = {pts.length<3?"—":(isCreate&&page.i>=5&&Math.abs(r)<1-1e-9&&Math.abs(r)>.995?(r<0?"−":"")+"0.99…":rText(r))}</strong>{isCreate&&<span>{pts.length} of 8 points</span>}</div>
   <p className="muted">{isCreate?"Click to add points. Drag to adjust them.":m?.one?"Drag only one point.":"Drag the points to change the correlation."}</p>
   <div className="small-actions">{isCreate&&<button className="secondary" disabled={state.completed||!pts.length} onClick={()=>change(pts.slice(0,-1))}>Undo</button>}<button className="secondary" disabled={state.completed} onClick={()=>set({points:m?.points??[]})}>Reset</button></div>
   {state.completed?next:<ActionButton disabled={isCreate&&pts.length<8} onClick={()=>finish(valid)}>Check</ActionButton>}{status("Nice! Look at how the line fits your points.")}</div></div>;
 }
 if(page.type==="fit"){
  const pts=fitting[page.i], best=regression(pts)!, yy=state.lineY??[4,8.5], lm=(yy[1]-yy[0])/8,lb=yy[0]-lm*2, line={m:lm,b:lb},error=scoreLine(pts,lm,lb),min=best.sse/pts.length;
  return <div className="two-panel graph-challenge"><div className="graph-pane"><Graph points={pts} showLine line={state.revealed?best:line} errors={state.showErrors} handles={state.revealed||state.completed?undefined:yy} onHandle={(i,y)=>set({...state,lineY:i===0?[y,yy[1]]:[yy[0],y],wrong:undefined})}/></div><div className="question-card"><h2>Make the line fit the data.</h2><p>Drag the two blue handles to minimize the error.</p><div className="stat-box"><span>{state.revealed?"Computer’s error score":"Your error score"}</span><strong>{num(state.revealed?min:error,2)}</strong><span>Lower is better.</span></div><label className="check-label"><input type="checkbox" checked={!!state.showErrors} onChange={e=>set({...state,showErrors:e.target.checked})}/> Show vertical errors</label>
   {state.revealed?<><div className="equation">{equation(best)}</div><ActionButton onClick={go}>Next Problem</ActionButton></>:state.completed?next:<ActionButton onClick={()=>finish(error<=min+Math.max(.12,min*.12))}>Check Fit</ActionButton>}
   <button className="secondary" onClick={()=>set({...state,revealed:!state.revealed,wrong:undefined})}>{state.revealed?"Show My Line":"Reveal Computer’s Line"}</button>{status("Your line is very close to the best fit.")}</div></div>;
 }
 if(page.type==="authentic"){
  const fit=regression(penguins)!,x=210,expected=(fit.m*x+fit.b),rounded=Math.round(expected);
  return <div className="two-panel graph-challenge"><div className="graph-pane"><Graph points={penguins} showLine xDomain={[170,240]} yDomain={[2500,6500]} xTicks={[170,180,190,200,210,220,230,240]} yTicks={[2500,3500,4500,5500,6500]} dotRadius={3.6} xLabel="Flipper length (mm)" yLabel="Body mass (g)" prediction={state.completed?[x,expected]:undefined}/></div><div className="question-card"><h2>Penguins of Antarctica</h2><p>Researchers measured the flipper length and body mass of {penguins.length} penguins.</p><div className="equation">{equation(fit)}</div><div className="correlation">r = {rText(fit.r)}</div><p>Predict the body mass of a penguin with a 210 mm flipper. Round to the nearest gram.</p><input className={`answer-input ${state.wrong!==undefined?"choice-incorrect":""} ${state.completed?"input-correct":""}`} aria-label="Predicted body mass in grams" value={state.value??""} onChange={e=>set({...state,value:e.target.value,wrong:undefined})} disabled={state.completed} inputMode="decimal"/>
  {state.completed?next:<ActionButton onClick={()=>finish(!!state.value?.trim()&&Math.abs(Number(state.value)-rounded)<=1)}>Check Prediction</ActionButton>}{status("A good model gives an estimate, not an exact body mass.")}<a className="source-link" href="https://github.com/allisonhorst/palmerpenguins" target="_blank" rel="noreferrer">Source: Palmer Penguins dataset</a></div></div>;
 }
 if(page.type==="predict"||practice?.predict){
  const d=predictionData[page.i%predictionData.length],p=practice?.predict, fit=p?{m:p.m,b:p.b}:regression(d.points)!,x=p?.x??d.x,pred=fit.m*x+fit.b;
  const displayedM=Number(fit.m.toFixed(3)),displayedB=Number(fit.b.toFixed(3)),expected=displayedM*x+displayedB;
  return <div className="two-panel graph-challenge"><div className="graph-pane">{!p?<Graph points={d.points} showLine xLabel={d.xLabel} yLabel={d.yLabel} prediction={state.completed?[x,pred]:undefined} actual={state.completed&&state.revealed?[x,d.actual]:undefined}/>:<div className="number-pair single"><div><h3>Linear regression</h3><span className="equation">{equation(fit)}</span></div></div>}</div><div className="question-card"><h2>{p?"Make a prediction":d.title}</h2>{!p&&<p>{d.context}</p>}<div className="equation">{equation(fit)}</div><p>Predict y when x = {x}. Round to the nearest tenth.</p><input className={`answer-input ${state.wrong!==undefined?"choice-incorrect":""} ${state.completed?"input-correct":""}`} aria-label="Predicted value" value={state.value??""} onChange={e=>set({...state,value:e.target.value,wrong:undefined})} disabled={state.completed} inputMode="decimal"/>
   {state.completed?next:<ActionButton onClick={()=>finish(!!state.value?.trim()&&Number.isFinite(Number(state.value))&&Math.abs(Number(state.value)-Math.round(expected*10)/10)<.051)}>Check Prediction</ActionButton>}
   {state.completed&&!p&&<button className="secondary" onClick={()=>set({...state,revealed:!state.revealed})}>{state.revealed?`Actual value: ${d.actual} (illustrative)`:"Reveal Actual Value"}</button>}{status(`Prediction: ${num(expected,1)}`)}</div></div>;
 }
 const q=reasoning[practice?.reason??page.i];
 return <div className="simple-page"><h2>{q.prompt}</h2><div className="statement-pair">{[q.a,q.b].map((v,i)=><button key={i} className={`statement ${state.completed&&state.choice===i?"choice-correct":state.wrong===i?"choice-incorrect":""}`} disabled={state.completed} onClick={()=>mark(i,q.correct)}>{v}</button>)}</div><div className="answer-footer">{status(q.reason)}{state.completed&&next}</div></div>;
}
function practiceProblem(n:number){
 switch(n%4){
  case 0:return {pair:pairs[Math.floor(Math.random()*pairs.length)]};
  case 1:{const a=(Math.floor(Math.random()*91)+7)/100*(Math.random()<.5?-1:1),b=(Math.floor(Math.random()*91)+7)/100*(Math.random()<.5?-1:1);return {numeric:{a,b}};}
  case 2:return {predict:{x:Math.floor(Math.random()*9)+3,m:[.5,1.2,1.5,-.4,-.8][Math.floor(Math.random()*5)],b:Math.floor(Math.random()*8)+3}};
  default:return {reason:Math.floor(Math.random()*reasoning.length)};
 }
}
export default function Home(){
 const [index,setIndex]=useState(0),[states,setStates]=useState<Record<number,State>>({}),[practiceCount,setPracticeCount]=useState(0),[accuracy,setAccuracy]=useState({correct:0,total:0}),[problem,setProblem]=useState<ReturnType<typeof practiceProblem>>({pair:pairs[0]}),[celebrate,setCelebrate]=useState(false);
 const workspace=useRef<HTMLElement>(null),page=pages[index],state=states[index]??{};
 const set=(s:State)=>{if(page.type==="practice"&&!state.attempted&&s.attempted)setAccuracy(a=>({total:a.total+1,correct:a.correct+(s.completed?1:0)}));setStates(old=>({...old,[index]:s}));};
 const nav=(n:number)=>{setIndex(i=>clamp(i+n,0,pages.length-1));setCelebrate(false);};
 const go=()=>{if(page.type==="practice"){setPracticeCount(n=>n+1);setProblem(practiceProblem(practiceCount+1));setStates(old=>({...old,[index]:{}}));if(practiceCount===9)setCelebrate(true);}else nav(1);};
 const wrong=()=>{const el=workspace.current;if(el){el.classList.remove("workspace-incorrect");void el.offsetWidth;el.classList.add("workspace-incorrect");}};
 useEffect(()=>{const win=state.completed&&!celebrate;document.body.classList.toggle("win",!!win);return()=>document.body.classList.remove("win");},[state.completed,celebrate]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key!=="Enter"||e.repeat||e.target instanceof HTMLButtonElement||celebrate)return;e.preventDefault();const b=workspace.current?.querySelector<HTMLButtonElement>("button.next:not(:disabled),button.primary:not(:disabled)");b?.click();};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[index,celebrate]);
 const subtitle=page.type==="town"?"Rising Floodwater":page.type==="pair"?"Which One Is More Trustworthy?":page.type==="revisit"||page.type==="numbers"?"Correlation Coefficient — Strength and Direction":page.type==="create"?"Create the Scatter Plot":page.type==="move"?"Change the Correlation":page.type==="fit"?"Line of Best Fit":page.type==="predict"?"Make Predictions":page.type==="authentic"?"Real Data":page.type==="reason"?"Reasoning":"Check Your Understanding";
 if(celebrate)return <div className="celebration"><div className="celebration-card"><div className="checkmark">✓</div><h1>Nice work!</h1><p className="celebration-copy">You completed 10 practice problems. Keep strengthening your correlation sense.</p><div className="celebration-actions"><ActionButton onClick={()=>setCelebrate(false)}>Keep Practicing</ActionButton><button className="secondary" onClick={()=>{setCelebrate(false);setIndex(0);}}>Review Lesson</button></div></div></div>;
 return <main className="app-shell"><header className="app-header"><div className="title-group"><h1>Scatter Plots and Correlation</h1><p>{subtitle}</p></div>{page.type==="practice"&&<div className="practice-counter" aria-label="First-attempt accuracy">{accuracy.correct}/{accuracy.total} · {accuracy.total?Math.round(100*accuracy.correct/accuracy.total):0}%</div>}<nav className="nav-pill" aria-label="Screen navigation"><button id="prev" onClick={()=>nav(-1)} disabled={index===0} aria-label="Previous screen">{arrow("left")}</button><span id="counter">{index+1} of {pages.length}</span><button id="next" onClick={()=>nav(1)} disabled={index===pages.length-1} aria-label="Next screen">Next {arrow("right")}</button></nav></header>
 <section ref={workspace} className="workspace" key={index} aria-label={subtitle}><Content page={page} state={state} set={set} go={go} wrong={wrong} practice={page.type==="practice"?problem:undefined}/></section></main>;
}
