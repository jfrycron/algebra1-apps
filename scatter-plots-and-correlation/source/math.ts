export type Point = [number, number];
export type Fit = {m:number;b:number;r:number;sse:number};
export function regression(points:Point[]):Fit|null {
  if(points.length<2)return null;
  const n=points.length, mx=points.reduce((s,p)=>s+p[0],0)/n, my=points.reduce((s,p)=>s+p[1],0)/n;
  let xx=0, yy=0, xy=0;
  for(const [x,y] of points){xx+=(x-mx)**2;yy+=(y-my)**2;xy+=(x-mx)*(y-my);}
  if(xx<1e-10)return null;
  const m=xy/xx,b=my-m*mx;
  return {m,b,r:yy<1e-10?NaN:Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))),sse:points.reduce((s,[x,y])=>s+(y-m*x-b)**2,0)};
}
export const num=(n:number,d=2)=> Number(n.toFixed(d)).toString().replace("-","−");
export const rText=(r:number)=> Number.isFinite(r)?(Math.abs(r)<.0005?0:r).toFixed(2).replace("-","−"):"undefined";
export const equation=(fit:Pick<Fit,"m"|"b">)=>`y = ${Math.abs(fit.m)<.0005?"0":Math.abs(fit.m-1)<.0005?"x":Math.abs(fit.m+1)<.0005?"−x":num(fit.m,3)+"x"}${Math.abs(fit.b)<.0005?"":fit.b<0?" − "+num(-fit.b,3):" + "+num(fit.b,3)}`;
const points=(ys:number[]):Point[]=>ys.map((y,i)=>[i+1.5,y]);
const reflect=(p:Point[]):Point[]=>p.map(([x,y])=>[x,12-y]);
const linePoints=(slope:number,b:number):Point[]=>Array.from({length:10},(_,i)=>[i+1.5,slope*(i+1.5)+b]);
const strong=points([2.2,2.8,3.9,4.3,5.8,6.2,6.9,8.4,8.6,10.0]);
const medium=points([2.8,4.2,2.1,5.7,4.6,8.5,5.1,9.8,7.3,10.3]);
const weak=points([6,2.3,8.5,4.1,9.7,2.6,8.3,5,10.4,4.9]);
const shallow=strong.map(([x,y]):Point=>[x,4+y*.33]);
const curve=points([10,6,3.5,2,1.3,1.3,2,3.5,6,10]);
const exact=linePoints(.8,1);
const almost=points([2.5,2.2,4.8,4.1,6.7,6.0,8.2,7.6,9.4,9.0]);
export const towns:Point[][]=[
  [4,6,8,10,12,14].map((y,i)=>[i*2,y]),
  [4,6.7,7.6,10.7,11.5,14.4].map((y,i)=>[i*2,y]),
  [4,9.1,7.8,12.9,11.1,13.3].map((y,i)=>[i*2,y])
];
export type Pair={a:Point[];b:Point[];reason:string};
export const pairs:Pair[]=[
  {a:strong,b:weak,reason:"Graph A's points follow its line more closely."},
  {a:reflect(weak),b:reflect(strong),reason:"A negative relationship can be strong or weak."},
  {a:medium,b:reflect(strong),reason:"Direction does not determine strength."},
  {a:shallow,b:medium,reason:"A shallower line can fit its data better."},
  {a:strong,b:reflect(strong),reason:"The points are equally close to their lines relative to their spread."},
  {a:exact,b:almost,reason:"Every point in A lies on its line."},
  {a:curve,b:medium,reason:"A clear curved pattern is not a strong linear relationship."},
  {a:reflect(weak),b:weak,reason:"Opposite directions can have the same linear correlation strength."}
];
export function bestPair(pair:Pair):number{
 const a=Math.abs(regression(pair.a)!.r), b=Math.abs(regression(pair.b)!.r);
 return Math.abs(a-b)<1e-8?2:a>b?0:1;
}
export const challenges=[
 {title:"Create a strong positive correlation.",detail:"Target: 0.90 ≤ r ≤ 1",test:(r:number)=>r>=.9&&r<=1},
 {title:"Create a strong negative correlation.",detail:"Target: −1 ≤ r ≤ −0.90",test:(r:number)=>r<=-.9&&r>=-1},
 {title:"Create a weak positive correlation.",detail:"Target: 0.10 ≤ r ≤ 0.40",test:(r:number)=>r>=.1&&r<=.4},
 {title:"Create a weak negative correlation.",detail:"Target: −0.40 ≤ r ≤ −0.10",test:(r:number)=>r>=-.4&&r<=-.1},
 {title:"Create almost no linear correlation.",detail:"Target: −0.10 ≤ r ≤ 0.10",test:(r:number)=>Math.abs(r)<=.1},
 {title:"Create a perfect positive correlation.",detail:"Target: r = 1",test:(r:number)=>r>1-1e-9},
 {title:"Create a perfect negative correlation.",detail:"Target: r = −1",test:(r:number)=>r< -1+1e-9}
];
export const moves=[
 {points:strong,title:"Move just one point to weaken the correlation.",detail:"Target: |r| ≤ 0.80",test:(r:number)=>Math.abs(r)<=.8,one:true},
 {points:weak,title:"Move the points to strengthen the correlation.",detail:"Target: r ≥ 0.95",test:(r:number)=>r>=.95,one:false},
 {points:medium,title:"Make the correlation strongly negative.",detail:"Target: r ≤ −0.90",test:(r:number)=>r<=-.9,one:false}
];
export const fitting=[strong,reflect(medium),weak];
export const scoreLine=(points:Point[],m:number,b:number)=>points.reduce((s,[x,y])=>s+(y-m*x-b)**2,0)/points.length;
export const predictionData=[
 {title:"The Wave",context:"Students time how long it takes to complete a wave. The graph shows simulated measurements.",points:[[2,2.1],[4,3.4],[6,3.6],[8,4.3],[10,5.8],[12,6.4]] as Point[],x:7,actual:4.7,xLabel:"Number of people",yLabel:"Time (seconds)"},
 {title:"Plant Growth",context:"A student models the height of a plant using simulated measurements.",points:medium,x:11,actual:9.8,xLabel:"Days",yLabel:"Height (cm)"}
];
export const reasoning=[
 {prompt:"Which statement is correct?",a:"Jordan: A correlation of −0.96 is weaker than a correlation of 0.61.",b:"Mia: A correlation of −0.96 is stronger because it is farther from zero.",correct:1,reason:"Strength is the magnitude of r, not its sign."},
 {prompt:"Which statement is correct?",a:"Jordan: A line of best fit does not need to pass through any data point.",b:"Mia: The line must connect two of the data points.",correct:0,reason:"The regression line minimizes the total squared vertical errors."},
 {prompt:"Which statement is correct?",a:"Jordan: If r = 1, every future prediction must be exactly correct.",b:"Mia: A perfect fit to observed data does not guarantee the trend continues.",correct:1,reason:"Extrapolation assumes the relationship continues beyond the observed data."},
 {prompt:"Which prediction would you trust more, assuming the same model and conditions?",a:"A prediction for x = 6, using data collected from x = 1 to 10.",b:"A prediction for x = 100, using data collected from x = 1 to 10.",correct:0,reason:"Predictions within the observed range usually require fewer assumptions."},
 {prompt:"Which statement is correct?",a:"Jordan: A strong correlation proves one variable causes the other.",b:"Mia: A strong correlation shows an association, not necessarily causation.",correct:1,reason:"Other factors could explain the relationship."}
];
