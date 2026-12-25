(()=>{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>Math.max(0,Math.min(1,v)),root=document.documentElement;
if(!calm)root.classList.add('motion');
/* start lights */
const pre=$('#pre');let gone=false;const go=()=>{if(gone)return;gone=true;window.entered=true;pre.classList.add('go');root.classList.add('went');setTimeout(()=>pre.remove(),700)};
calm?go():(setTimeout(go,1500),pre.onclick=go);
/* reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.rise,h2').forEach((e,i)=>{e.style.setProperty('--d',(i%4)*70+'ms');io.observe(e)});
/* counters */
if(!calm)$$('#stats dd').forEach(d=>{let t0;const f=t=>{t0??=t+1500;const p=clamp((t-t0)/900);d.textContent=Math.round(d.dataset.n*(1-(1-p)**3));p<1&&requestAnimationFrame(f)};requestAnimationFrame(f)});
/* pointer tilt + spotlight */
if(!calm&&matchMedia('(hover:hover)').matches)$$('.tilt').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');c.style.transform=`perspective(900px) rotateX(${(.5-y)*5}deg) rotateY(${(x-.5)*5}deg)`};c.onpointerleave=()=>c.style.transform=''});
/* hero: perspective road */
const cv=$('#road'),g=cv.getContext('2d');let w,h,mx=0,z=0,seen=true,raf=0;
const size=()=>{w=cv.width=cv.clientWidth;h=cv.height=cv.clientHeight;road()};
function road(){g.clearRect(0,0,w,h);const hy=h*.56,cx=w/2+mx*60;g.lineWidth=1;
 for(let i=-9;i<=9;i++){g.strokeStyle='#ffffff14';g.beginPath();g.moveTo(cx,hy);g.lineTo(cx+i*w*.2,h);g.stroke()}
 for(let i=0;i<14;i++){const d=((i+z)%14)/14,y=hy+(h-hy)*d*d;g.strokeStyle=`rgba(232,185,62,${d*.5})`;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}}
const loop=()=>{z+=.02+Math.min(.2,Math.abs(scrollY-(loop.y||0))*.004);loop.y=scrollY;road();raf=seen?requestAnimationFrame(loop):0};
addEventListener('resize',size);size();
if(!calm){new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(loop)}).observe(cv);addEventListener('pointermove',e=>mx=e.clientX/innerWidth-.5)}
/* season lap: arrow follows scroll, oldest result first */
const line=$('#line'),done=$('#done'),arrow=$('#arrow'),len=line.getTotalLength(),laps=[...window.SITE.results].reverse(),n=laps.length,at=i=>line.getPointAtLength((i+.5)/n*len);
done.setAttribute('d',line.getAttribute('d'));done.style.strokeDasharray=len;
$('#dots').innerHTML=laps.map((r,i)=>{const p=at(i);return`<circle cx="${p.x}" cy="${p.y}" r="7"/>`}).join('');
$('#lap').style.height=100+n*35+'vh';let cur=-1;
function scroll(){const s=$('#lap').getBoundingClientRect(),p=clamp(-s.top/(s.height-innerHeight)),l=p*(len-1),a=line.getPointAtLength(l),b=line.getPointAtLength(l+1);
 arrow.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`);done.style.strokeDashoffset=len-l;
 const i=Math.min(n-1,Math.floor(p*n));if(i!==cur){cur=i;const r=laps[i];$('#now').innerHTML=`<small>${i+1} of ${n}${r.when?' · '+r.when:''}</small><strong>${r.place}</strong><p>${r.title}</p>`;$$('#dots circle').forEach((c,k)=>c.classList.toggle('on',k<=i))}
 $('#bar').style.scale=clamp(scrollY/(root.scrollHeight-innerHeight))+' 1'}
addEventListener('scroll',scroll,{passive:true});scroll();
})();
