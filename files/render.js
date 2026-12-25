/* Builds every section from content/content.js */
(()=>{
const S=window.SITE,$=q=>document.querySelector(q),o=(v,f)=>v?f(v):'';
window.FILES={"804": "804.png", "first": "first.png", "henrico": "henrico.png", "tsa": "tsa.png", "veritas": "veritas.png", "vjas": "vjas.png"}; /* logo short name -> file; new logos can use the full filename */
$('#name').innerHTML=S.name.split(' ').map(w=>`<span aria-hidden="true">${[...w].map(c=>`<i>${c}</i>`).join('')}</span>`).join(' ');
$('#name').setAttribute('aria-label',S.name);
$('#intro').textContent=S.intro;$('#gh').href=S.github;
$('#stats').innerHTML=[[S.results.length,'results'],[S.projects.length,'projects'],[new Set(S.results.map(r=>r.cat)).size,'fields']].map(([n,l])=>`<div><dt>${l}</dt><dd data-n="${n}">${n}</dd></div>`).join('');
$('.panels').innerHTML=S.top.map(t=>`<div class="spec-card"><small>${t.cat}</small><b class="pos">${t.pos}</b><h3>${t.head}</h3><p>${t.text}</p></div>`).join('');
$('.tabs').innerHTML=S.top.map(t=>`<li><button type="button">${t.cat}</button></li>`).join('');
$('#pj').innerHTML=S.projects.map((p,i)=>`<button class="pj tilt rise" data-i="${i}"><span class="shot">${p.image?`<img src="assets/projects/${p.image}" alt="">`:`<em>${p.name}</em>`}</span><small>${p.tag}</small><h3>${p.name}</h3><span>${p.summary}</span><u>Open details</u></button>`).join('');
const cats=['All',...new Set(S.results.map(r=>r.cat))];
$('#filters').innerHTML=cats.map((c,i)=>`<button class="btn" aria-pressed="${!i}">${c}</button>`).join('');
$('#cards').innerHTML=S.results.map((r,i)=>`<article class="card tilt rise" data-c="${r.cat}" style="view-transition-name:c${i}"><img src="assets/logos/${window.FILES[r.logo]||r.logo}" alt=""><strong>${r.place}</strong><h3>${r.title}</h3><small>Grade ${r.grade}${o(r.when,v=>' · '+v)}</small>${o(r.detail,v=>`<p>${v}</p>`)}${o(r.team,v=>`<p class="team">Team: ${v}</p>`)}${o(r.link,v=>`<a href="${v}" target="_blank" rel="noopener">View code</a>`)}</article>`).join('');
$('#filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;const run=()=>{document.querySelectorAll('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('.card').forEach(c=>{c.hidden=b.textContent!=='All'&&c.dataset.c!==b.textContent;c.classList.add('in')})};document.startViewTransition?document.startViewTransition(run):run()};
$('#pj').onclick=e=>{const b=e.target.closest('.pj');if(!b)return;const p=S.projects[b.dataset.i];$('#dlg div').innerHTML=`<small>${p.tag}</small><h2>${p.name}</h2><p>${p.summary}</p>${[['My role',p.role],['What I built',p.built],['What I learned',p.learned],['Team',p.team]].map(([h,v])=>o(v,()=>`<h3>${h}</h3><p>${v}</p>`)).join('')}${o(p.link,v=>`<p><a class="btn pri" href="${v}" target="_blank" rel="noopener">View project</a></p>`)}`;$('#dlg').showModal()};
$('#edu').innerHTML=S.education.map(e=>`<li class="rise"><h3>${e.school}</h3><small>${e.dates}</small>${o(e.note,v=>`<p>${v}</p>`)}</li>`).join('');
$('#skills').innerHTML=Object.entries(S.skills).map(([k,v])=>`<div class="rise"><h3>${k}</h3>${v.map((s,i)=>`<span style="--i:${i}">${s}</span>`).join('')}</div>`).join('');
})();
