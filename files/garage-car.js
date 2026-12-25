/* 3D car and headlight reveal (carried over from your site) */
(()=>{
const sec=document.getElementById('garage'),note=sec.querySelector('.bay-load'),cv=document.getElementById('car');
const cards=[...sec.querySelectorAll('.spec-card')],tabs=[...sec.querySelectorAll('.tabs li')],word=sec.querySelector('.bay-word');
const names=['Robotics','Hackathons','TSA','Research'],still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-Math.pow(1-clamp(v),3);
const progress=()=>clamp(-sec.getBoundingClientRect().top/(sec.offsetHeight-innerHeight||1));
let shown=-1;
function captions(){const i=Math.min(3,Math.floor(progress()*4));if(i===shown)return;const first=shown<0;shown=i;word.textContent=names[i];
  if(!still&&!first){word.animate([{opacity:0,transform:'translateX(8%)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(.23,1,.32,1)'});}
  cards.forEach((c,n)=>c.classList.toggle('on',n===i));tabs.forEach((c,n)=>c.classList.toggle('on',n===i))}
addEventListener('scroll',captions,{passive:true});captions();
async function start(){
  const THREE=await import('three');
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const {DRACOLoader}=await import('three/addons/loaders/DRACOLoader.js');
  const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  let dpr=Math.min(devicePixelRatio,innerWidth<800?1.25:1.4);r.setPixelRatio(dpr);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.6;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,60),V=THREE.Vector3;
  const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(r),.04).texture;pm.dispose();
  const key=new THREE.DirectionalLight(0xf2f2f2,1.8);key.position.set(-4,5,-3);scene.add(key);
  const draco=new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
  const bytes=Uint8Array.from(atob(window.CAR_GLB),c=>c.charCodeAt(0)).buffer;
  const model=(await new GLTFLoader().setDRACOLoader(draco).parseAsync(bytes,'')).scene;
  const car=new THREE.Group(),turn=new THREE.Group();turn.add(model);car.add(turn);
  model.updateMatrixWorld(true);
  const extra=[];model.traverse(o=>{if(o.isMesh&&new THREE.Box3().setFromObject(o).getCenter(new V).x>1.2)extra.push(o)});extra.forEach(o=>o.removeFromParent());
  const meshes=[];model.traverse(o=>{if(o.isMesh)meshes.push(o)});
  const named=re=>meshes.filter(m=>re.test(m.material.name)),boxOf=o=>new THREE.Box3().setFromObject(o),mid=o=>boxOf(o).getCenter(new V);
  let size=boxOf(car).getSize(new V);
  if(size.x>size.z){turn.rotation.y=Math.PI/2;size=boxOf(car).getSize(new V)}
  const nose=named(/Emissive_Light_Front/)[0];
  if(nose&&mid(nose).z>mid(car).z)turn.rotation.y+=Math.PI;
  turn.rotation.y+=Math.PI;turn.scale.setScalar(4.5/size.z);
  const box=boxOf(car),c=box.getCenter(new V),dim=box.getSize(new V),half=dim.x/2;turn.position.set(-c.x,-box.min.y,-c.z);
  const paint=new THREE.MeshPhysicalMaterial({color:0x0a5cd8,emissive:0x03163a,metalness:.35,roughness:.3,clearcoat:1,clearcoatRoughness:.04});
  
  // headlights
  const lamp=new THREE.Box3();named(/Emissive_Light_Front/).forEach(m=>{lamp.expandByObject(m);m.material=new THREE.MeshBasicMaterial({color:0xfff4dc,toneMapped:false})});
  const hx=(lamp.max.x-lamp.min.x)*.41,hy=(lamp.min.y+lamp.max.y)/2,hz=lamp.min.z-.02;
  const tex=stops=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(k)};
  const glow=new THREE.SpriteMaterial({map:tex([[0,'rgba(249,249,249,1)'],[.25,'rgba(251,206,94,.6)'],[1,'rgba(250,198,65,0)']]),depthWrite:false});
  const cone=new THREE.ConeGeometry(1.7,4.2,48,1,true);cone.translate(0,-2.1,0);cone.rotateX(Math.PI/2);
  const beam=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying float a;varying vec3 n,v;void main(){a=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float a;varying vec3 n,v;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(1.,.92,.74,a*a*e*.42);}'});
  const lights=[],time={value:0},N=420,dp=new Float32Array(N*3);
  for(let i=0;i<N;i++){const d=Math.random(),r=Math.sqrt(Math.random())*(.1+d*1.3),a=Math.random()*6.283;dp.set([(i%2?hx:-hx)+Math.cos(a)*r,hy+Math.sin(a)*r,d],i*3)}
  const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(dp,3)),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:time,z0:{value:hz}},
    vertexShader:'uniform float t,z0;varying float a;void main(){float d=fract(position.z+t*.03);vec4 p=modelViewMatrix*vec4(position.x,position.y-d*.3,z0-d*3.8,1.);a=(1.-d)*smoothstep(0.,.08,d);gl_PointSize=34./-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float a;void main(){float f=1.-smoothstep(.1,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.9,.7,f*a*.8);}'}));
  dust.frustumCulled=false;car.add(dust);
  const flare=new THREE.SpriteMaterial({map:glow.map,color:0xfff4dc,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  [-hx,hx].forEach(x=>{const sp=new THREE.Sprite(glow);sp.position.set(x,hy,hz-.05);sp.scale.setScalar(.6);const b=new THREE.Mesh(cone,beam);b.position.set(x,hy,hz);b.rotation.x=-.08;const f=new THREE.Sprite(flare);f.position.copy(sp.position);f.scale.set(2.6,.05,1);car.add(sp,b,f);lights.push(sp,b,f)});lights.push(dust);
  const TH=-1.36,AX=new V(1,0,0),LIFT=2.6,TOP=12,pivot=new THREE.Group(),load=new THREE.Group(),rot=new THREE.Group();
  car.position.y=-dim.y/2;rot.add(car);rot.rotation.x=TH;load.add(rot);
  const wire=new THREE.MeshBasicMaterial({color:0x686868});
  [-1,1].forEach(x=>{const a0=new V(x*half*.86,.35-dim.y/2,1.45).applyAxisAngle(AX,TH),len=10;
    const o=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,len,6),wire);o.position.set(a0.x,a0.y+len/2,a0.z);load.add(o)});
  const uInv={value:new THREE.Matrix4()};
  paint.onBeforeCompile=sh=>{sh.uniforms.uInv=uInv;
    sh.vertexShader='uniform mat4 uInv;varying vec3 vC;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvC=(uInv*modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vC;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(abs(abs(vC.x)-.27)<.14)diffuseColor.rgb=vec3(.9,.92,.96);')};
  glow.toneMapped=false;
  [-1,1].forEach(x=>{const l=new THREE.DirectionalLight(0xfbd26a,5);l.position.set(x*6,2,2.5);scene.add(l)});
  load.position.y=LIFT-TOP;pivot.position.y=TOP;pivot.add(load);scene.add(pivot);
  const views=[[-.32,.04,13],[.3,-.05,12.4],[-.16,.1,12.8],[.12,0,13.2]];
  let cur=progress(),w=0,h=0,t0=null,last=0,slow=0,raf=0,seen=false,lit=false;
  const resize=()=>{w=cv.clientWidth;h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  function draw(ms){
    raf=seen&&!still?requestAnimationFrame(draw):0;
    const dt=last?Math.min(100,ms-last):16;last=ms;
    if(cv.clientWidth!==w||cv.clientHeight!==h)resize();
    if(dpr>.9&&dt>26&&++slow>40){dpr=Math.max(.9,dpr-.25);slow=0;r.setPixelRatio(dpr);resize()}
    if(t0===null&&(window.entered||still)&&sec.getBoundingClientRect().top<innerHeight*.85){t0=ms;sec.classList.add('lit');}
    const age=still?1e5:t0===null?0:ms-t0,drop=1-ease(age/2200);
    cur+=(progress()-cur)*(still?1:1-Math.exp(-dt/160));
    const on=age>250;time.value=still?0:ms/1000;
    if(age>250&&!lit){lit=true;sec.classList.add('strike')}
    lights.forEach(o=>o.visible=on);
    load.position.y=LIFT-TOP+drop*4.5;
    pivot.rotation.z=still?0:Math.sin(ms/1100)*(.008+.035*Math.exp(-Math.max(0,age-1800)/2500));
    rot.rotation.y=still?0:Math.sin(ms/2300)*.09;car.updateWorldMatrix(true,false);uInv.value.copy(car.matrixWorld).invert();
    const f=Math.max(0,Math.min(3,cur*4-.5)),i=Math.min(2,Math.floor(f)),e=f-i,k=e*e*(3-2*e);
    const [a,el,d]=views[i].map((v,n)=>v+(views[i+1][n]-v)*k);
    const R=d*Math.max(1,.7/cam.aspect)*(1+.35*(1-ease(age/3500))),az=a+(still?0:Math.sin(ms/3400)*.07);
    cam.position.set(Math.sin(az)*Math.cos(el)*R,Math.sin(el)*R+LIFT,-Math.cos(az)*Math.cos(el)*R);
    const pk=ease((age-300)/1100);
    if(pk<1){pivot.updateMatrixWorld(true);const a0=lights[0].getWorldPosition(new V),look=a0.add(lights[3].getWorldPosition(new V)).multiplyScalar(.5);
      cam.position.lerpVectors(look.clone().add(new V(.5,-.2,-3.6*Math.max(1,.7/cam.aspect))),cam.position.clone(),pk);cam.lookAt(look.lerp(new V(0,LIFT-1.2,0),pk))}
    else cam.lookAt(0,LIFT-1.2,0);
    sec.classList.toggle('beam',on&&age>900);
    pivot.updateMatrixWorld(true);cam.updateMatrixWorld();
    [lights[0],lights[3]].forEach((o,i)=>{const q=o.getWorldPosition(new V).project(cam);
      sec.style.setProperty('--x'+i,((q.x+1)/2*w).toFixed(0)+'px');sec.style.setProperty('--y'+i,((1-q.y)/2*h-6).toFixed(0)+'px')});
    r.render(scene,cam);
  }
  await r.compileAsync(scene,cam);
  note.remove();
  new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen&&!raf){last=0;raf=requestAnimationFrame(draw)}else if(!seen){t0=null;lit=false;sec.classList.remove('lit','strike')}}).observe(sec);
  if(still)addEventListener('scroll',()=>requestAnimationFrame(draw),{passive:true});
}
const noCar=()=>{sec.classList.add('nocar');note.textContent='';cv.style.display='none'};
cv.addEventListener('webglcontextlost',noCar);
start().catch(err=>{console.error(err);noCar()}).finally(()=>dispatchEvent(new Event('garage-ready')));
})();
