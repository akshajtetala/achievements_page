/* Result boards orbiting the car */
(()=>{
const sec=document.getElementById('garage'),cards=[...sec.querySelectorAll('.spec-card')];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const span=()=>sec.offsetHeight-innerHeight||1;
sec.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>scrollTo({top:sec.getBoundingClientRect().top+scrollY+(i+.5)/4*span(),behavior:'smooth'}));
if(!document.documentElement.classList.contains('motion'))return;
sec.classList.add('spiral');
const target=()=>clamp(clamp(-sec.getBoundingClientRect().top/span(),0,1)*4-.5,0,3);
let cur=target(),last=0,running=false;
function layout(){
  const W=document.documentElement.clientWidth,H=innerHeight,small=W<800;
  cards.forEach((c,i)=>{const a=(i-cur)*Math.PI/2,z=Math.cos(a),n=(z+1)/2;
    const x=Math.sin(a)*(small?W*.5:Math.min(W*.35,480)),y=H*((small?.01:.05)+.26*z);
    c.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) perspective(1000px) rotateY(${Math.sin(a)*32}deg) scale(${(small?.5:.6)+(small?.5:.4)*n})`;
    c.style.opacity=Math.pow(n,4);c.style.visibility='';c.style.zIndex=z>.3?3:1});
}

function step(t){
  const goal=target(),dt=last?t-last:16;last=t;
  cur+=(goal-cur)*(1-Math.exp(-dt/110));
  if(Math.abs(goal-cur)<.001)cur=goal;
  layout();
  if(cur!==goal)requestAnimationFrame(step);else{running=false;last=0}
}
const kick=()=>{if(!running){running=true;requestAnimationFrame(step)}};
addEventListener('scroll',kick,{passive:true});
addEventListener('resize',()=>{layout();kick()});
layout();
})();
