/**
 * Aman Dwivedi portfolio.
 * UI behavior is deliberately independent of WebGL, so the site remains usable
 * on devices without a compatible GPU. Three.js is loaded from a local vendor copy.
 */
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const email = 'amankrdwivedi11@gmail.com';
// Public submission URL only; never put a private API key in a browser file.
const CONTACT_FORM_ENDPOINT = 'https://formspree.io/f/mnqygnzz';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let sceneControllers = [];

// The trail is a short-lived screen-space ribbon. It never intercepts input,
// uses coalesced pointer samples when available, and sleeps when it fades out.
function installCursorTrail(){
  const canvas=$('#cursor-trail'), ctx=canvas.getContext('2d');
  if(!ctx)return;
  const fine=matchMedia('(pointer:fine)');
  let points=[],raf=0,width=0,height=0,dpr=1;
  function resize(){
    width=innerWidth;height=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);points=[];
  }
  function clear(){points=[];ctx.clearRect(0,0,width,height);if(raf)cancelAnimationFrame(raf);raf=0;}
  function paint(now){
    raf=0;ctx.clearRect(0,0,width,height);
    if(paused||!fine.matches||reduced.matches||document.hidden){points=[];return}
    points=points.filter(p=>now-p.t<480);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],age=Math.max(0,now-b.t),strength=Math.pow(1-age/480,1.7);
      if(b.t-a.t>130)continue;
      ctx.strokeStyle='rgba(197,255,113,'+(strength*.88)+')';
      ctx.lineWidth=.8+strength*2.5;
      ctx.shadowColor='rgba(197,255,113,.72)';ctx.shadowBlur=8*strength;
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    ctx.shadowBlur=0;
    if(points.length){
      const p=points[points.length-1],a=Math.max(0,1-(now-p.t)/190);
      if(a>0){ctx.fillStyle='rgba(218,255,152,'+(a*.9)+')';ctx.beginPath();ctx.arc(p.x,p.y,2.2*a,0,Math.PI*2);ctx.fill()}
      raf=requestAnimationFrame(paint)
    }
  }
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||paused||!fine.matches||reduced.matches)return;
    const now=performance.now(),samples=e.getCoalescedEvents?.()||[];
    for(const p of samples.length?samples:[e]){
      const last=points[points.length-1],distance=last?Math.hypot(p.clientX-last.x,p.clientY-last.y):0;
      if(last&&distance<1.4)continue;
      // Insert interpolated samples across fast movement for uniform taper.
      if(last&&now-last.t<100&&distance>12){
        const n=Math.min(14,Math.ceil(distance/12));
        for(let j=1;j<n;j++){const f=j/n;points.push({x:last.x+(p.clientX-last.x)*f,y:last.y+(p.clientY-last.y)*f,t:last.t+(now-last.t)*f})}
      }
      points.push({x:p.clientX,y:p.clientY,t:now});
    }
    if(points.length>130)points=points.slice(-130);
    if(!raf)raf=requestAnimationFrame(paint)
  },{passive:true});
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  reduced.addEventListener?.('change',clear);
  sceneControllers.push({setPaused:stop=>{if(stop)clear()}});
  resize();
}
installCursorTrail();


const projects = {
  azure: {
    type: 'CLOUD ENGINEERING / GENERATIVE AI',
    title: 'Azure Intelligent Resource Insights Platform',
    summary: 'A cloud analytics platform designed to make Azure infrastructure telemetry easier to understand and act on.',
    sections: [
      ['The problem','Resource-monitoring data is valuable, but investigating utilization, performance trends and operational issues can require navigating a lot of raw telemetry.'],
      ['The approach','A React interface communicates with .NET REST services. KQL queries retrieve and analyze telemetry from Azure Monitor and Log Analytics. The platform integrates Azure OpenAI to generate natural-language infrastructure insights and highlight potential anomalies.'],
      ['What it enables','Explore resource utilization, investigate trends, visualize infrastructure telemetry and identify possible optimization opportunities.']
    ],
    tags:['.NET','React.js','Azure','KQL','REST APIs','Azure OpenAI']
  },
  scrapify: {
    type: 'RAG / WEB DATA EXTRACTION',
    title: 'Scrapify',
    summary: 'A retrieval-augmented generation application that turns dynamic web content into useful, structured information.',
    sections:[
      ['The problem','Dynamic web pages can be difficult to search or process using simple requests and static extraction rules.'],
      ['The approach','Selenium extracts dynamic web content. LangChain and an LLM API power retrieval and context-aware natural-language queries. A Streamlit interface lets users ask questions and explore the extracted information.'],
      ['What it enables','Query collected content through a conversational interface and retrieve targeted, context-aware answers rather than manually sifting through pages.']
    ],
    tags:['Python','LangChain','RAG','Selenium','Streamlit']
  },
  heal: {
    type: 'FULL-STACK / MACHINE LEARNING',
    title:'HealConnect Hub',
    summary:'A full-stack healthcare web application featuring role-based access, medical report analysis and diabetes risk prediction.',
    sections:[
      ['The problem','Healthcare information can be scattered across reports and interfaces, creating friction for users who want to review information efficiently.'],
      ['The approach','Next.js and TypeScript connect the user interface to a PostgreSQL database through Supabase, with Python-based ML services for report analysis and risk prediction.'],
      ['What it enables','Role-based workflows, AI-assisted information access and exploratory risk prediction. The risk outputs are not a medical diagnosis.']
    ],
    tags:['Next.js','React.js','TypeScript','Supabase','PostgreSQL','Python'],
    url:'https://healconnect-hub.vercel.app/'
  }
};

const dialog = $('#project-dialog');
let lastFocus;
function openProject(key, trigger) {
  const p = projects[key];
  if (!p) return;
  lastFocus = trigger;
  $('#dialog-type').textContent=p.type;
  $('#dialog-title').textContent=p.title;
  $('#dialog-summary').textContent=p.summary;
  const content=$('#dialog-content'),tags=$('#dialog-tags'),link=$('#dialog-link');
  content.replaceChildren();
  for(const [title,body] of p.sections){
    const h=document.createElement('h3'),t=document.createElement('p');
    h.textContent=title;t.textContent=body;content.append(h,t);
  }
  tags.replaceChildren(...p.tags.map(tag=>{const s=document.createElement('span');s.textContent=tag;return s;}));
  link.hidden=!p.url;
  if(p.url)link.href=p.url;else link.removeAttribute('href');
  dialog.showModal();
  document.body.style.overflow='hidden';
  $('.dialog-close', dialog).focus();
}
$$('[data-project]').forEach(btn=>btn.addEventListener('click',()=>openProject(btn.dataset.project,btn)));
$('.dialog-close', dialog).addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus()});
$$('.filter').forEach(btn=>btn.addEventListener('click',()=>{
  $$('.filter').forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
  $$('.project-card').forEach(card=>{card.hidden=btn.dataset.filter!=='all'&&!card.dataset.categories.split(' ').includes(btn.dataset.filter)});
}));
const menuToggle=$('.menu-toggle'),nav=$('.main-nav');
menuToggle.addEventListener('click',()=>{
  const open=menuToggle.getAttribute('aria-expanded')!=='true';
  menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open);
});
$$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open navigation')}));
const sections = $$('main section[id]');
const navObserver = new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    $$('.main-nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));
  }
},{rootMargin:'-15% 0px -65% 0px'});
sections.forEach(s=>navObserver.observe(s));
$('#copy-email').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(email);$('#copy-status').textContent='Email copied.';}
  catch{$('#copy-status').textContent=email;}
  setTimeout(()=>$('#copy-status').textContent='',4000);
});
// Contact form: direct email delivery through a configured public form endpoint.
// No private mail credentials, visitor tracking, or message data are saved here.
const contactDialog = $('#contact-dialog');
const contactForm = $('#contact-form');
const contactStatus = $('#contact-form-status');
const contactSubmit = $('#send-contact');
const contactOpen = $('#open-contact');
let contactSending = false;
function showContactStatus(message, type='info'){
  contactStatus.textContent=message;
  contactStatus.dataset.type=type;
}
contactOpen.addEventListener('click',()=>{
  contactDialog.showModal();
  document.body.style.overflow='hidden';
  if(!contactSending)showContactStatus('');
  $('#contact-name').focus();
});
$('.contact-close',contactDialog).addEventListener('click',()=>contactDialog.close());
contactDialog.addEventListener('click',e=>{if(e.target===contactDialog)contactDialog.close()});
contactDialog.addEventListener('close',()=>{document.body.style.overflow='';contactOpen.focus({preventScroll:true})});
function getContactFields(){
  if(!contactForm.reportValidity())return null;
  const values=Object.fromEntries(new FormData(contactForm));
  for(const key of ['name','email','subject','message'])values[key]=String(values[key]||'').trim();
  for(const key of ['name','subject','message']){
    if(!values[key]){
      showContactStatus('Please complete all fields before sending.','error');
      contactForm.elements[key].focus();
      return null;
    }
  }
  return values;
}
function buildContactMailto(fields){
  const subject=encodeURIComponent(fields.subject.replace(/[\r\n]+/g,' '));
  const body=encodeURIComponent('Hello Aman,\n\n'+fields.message+'\n\nFrom: '+fields.name+'\nReply email: '+fields.email);
  return 'mailto:'+email+'?subject='+subject+'&body='+body;
}
$('#contact-email-fallback').addEventListener('click',()=>{
  const fields=getContactFields();if(!fields)return;
  showContactStatus('Your email app should open. Please send the prepared draft to complete your message.','info');
  window.location.href=buildContactMailto(fields);
});
contactForm.addEventListener('submit',async e=>{
  e.preventDefault();
  if(contactSending)return;
  const fields=getContactFields();if(!fields)return;
  if(!CONTACT_FORM_ENDPOINT){
    showContactStatus('Direct delivery is not configured yet. Please use “Open email draft instead.”','error');
    return;
  }
  contactSending=true;
  contactSubmit.disabled=true;
  contactSubmit.textContent='Sending…';
  contactForm.setAttribute('aria-busy','true');
  showContactStatus('Sending your message…');
  try {
    const data=new FormData();
    for(const [key,value] of Object.entries(fields))data.append(key,value);
    const response=await fetch(CONTACT_FORM_ENDPOINT,{
      method:'POST',body:data,headers:{Accept:'application/json'}
    });
    if(!response.ok)throw new Error('Message service rejected the request.');
    const result=await response.json().catch(()=>null);
    if(result?.ok===false||result?.success===false||result?.errors?.length)throw new Error('Message service reported an error.');
    contactForm.reset();
    showContactStatus('Thank you! Your message was accepted for delivery.','success');
  } catch(error) {
    showContactStatus('Could not send your message. Please try again or open an email draft.','error');
  } finally {
    contactSending=false;
    contactSubmit.disabled=false;
    contactSubmit.textContent='Send message';
    contactForm.removeAttribute('aria-busy');
  }
});

function updateMotion(){
  sceneControllers.forEach(controller=>controller.setPaused(paused));
}
reduced.addEventListener?.('change',e=>{paused=e.matches;updateMotion()});
updateMotion();

async function startThree(){
  const T = await import('./vendor/three.module.js');
  const clamp=T.MathUtils.clamp;
  const mobile=matchMedia('(max-width:760px)').matches;
  // A small generated HDR-like studio reflection texture. No remote resources.
  const envCanvas=document.createElement('canvas');envCanvas.width=512;envCanvas.height=256;
  const ctx=envCanvas.getContext('2d');
  const envGrad=ctx.createLinearGradient(0,0,0,256);
  envGrad.addColorStop(0,'#b3bdcf');envGrad.addColorStop(.23,'#323644');envGrad.addColorStop(.48,'#080b10');envGrad.addColorStop(.7,'#38363c');envGrad.addColorStop(1,'#131418');
  ctx.fillStyle=envGrad;ctx.fillRect(0,0,512,256);
  function lightBand(x,y,w,h,color){
    const grad=ctx.createRadialGradient(x,y,0,x,y,Math.max(w,h));grad.addColorStop(0,color);grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(x-w,y-h,w*2,h*2);
  }
  lightBand(90,60,180,72,'#ffffff');lightBand(330,120,110,130,'#ff7850');lightBand(460,45,100,80,'#d5e7ff');
  ctx.fillStyle='#c8cedc';ctx.fillRect(201,12,13,160);ctx.fillStyle='#ffd2be';ctx.fillRect(375,38,9,145);
  const envTexture=new T.CanvasTexture(envCanvas);envTexture.mapping=T.EquirectangularReflectionMapping;envTexture.colorSpace=T.SRGBColorSpace;
  const rand=(seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296})(2026);
  function mount(canvas,create){
    let renderer;
    try{
      renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.6:2));
      renderer.outputColorSpace=T.SRGBColorSpace;
      renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
      renderer.setClearColor(0x000000,0);
    }catch(err){console.warn('WebGL unavailable:',err);return null}
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(37,1,.1,120);
    const behavior=create(scene,camera,renderer);
    let isPaused=paused,visible=false,last=0,elapsed=0,raf=0,disposed=false;
    function draw(time=performance.now()){
      if(disposed)return;
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      const delta=last?Math.min((time-last)*.001,.05):0;last=time;
      if(!isPaused)elapsed+=delta;
      behavior.update(elapsed,delta,isPaused);
      renderer.render(scene,camera);
    }
    function loop(time){raf=0;draw(time);if(visible&&!isPaused&&!document.hidden)raf=requestAnimationFrame(loop)}
    function sync(){
      if(disposed)return;
      if(visible&&!isPaused&&!document.hidden){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
      else if(raf){cancelAnimationFrame(raf);raf=0}
    }
    const resize=()=>{
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();behavior.resize?.(width,height);draw();
    };
    const ro=new ResizeObserver(resize);ro.observe(canvas);
    const io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible)resize();sync()},{rootMargin:'80px'});
    io.observe(canvas);
    document.addEventListener('visibilitychange',sync);
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();disposed=true;if(raf)cancelAnimationFrame(raf);canvas.parentElement.classList.remove('art-ready');$('#hero-visual')?.classList.remove('scene-ready');});
    resize();
    return {setPaused(value){isPaused=value;draw();sync()},redraw(){draw()}};
  }
  function lineCircle(radius,color,opacity,segments=140){
    const points=[];
    for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2;points.push(new T.Vector3(Math.cos(a)*radius,Math.sin(a)*radius,0))}
    return new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,transparent:true,opacity}));
  }
  function pointLight(scene,color,intensity,x,y,z){
    const l=new T.PointLight(color,intensity,0,2);l.position.set(x,y,z);scene.add(l);return l;
  }
  // The hero is a shared 3D topographic model, not a decorative rotating object.
  // Both the WebGL and CPU paths render the same field using Three.js math.
  const NX=100,NZ=47,fieldW=15.8,fieldD=10.6;
  const mouse={x:0,y:0,active:false,heat:0,targetX:0,targetY:0};
  let heroController;
  const hero=$('.hero');
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=$('#hero-canvas').getBoundingClientRect();
    mouse.targetX=clamp((e.clientX-r.left)/r.width*2-1,-1,1);
    mouse.targetY=clamp((e.clientY-r.top)/r.height*2-1,-1,1);
    mouse.active=true;
    if(paused)heroController?.redraw();
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{mouse.active=false;mouse.targetX=0;mouse.targetY=0;if(paused)heroController?.redraw()});
  function surface(x,z,t){
    const peak=Math.exp(-(.19*(x+.1)**2+.29*(z+1.4)**2))*2.65;
    const shoulder=Math.exp(-(.42*(x-4.15)**2+.23*(z-1.25)**2))*1.95;
    const hollow=Math.exp(-(.44*(x-1.7)**2+.4*(z-1.35)**2))*1.6;
    const wave=.38*Math.sin(x*.78+z*.34-t*.58)+.16*Math.sin(x*1.46-z*.48+t*.4);
    const mx=mouse.x*6.5,mz=mouse.y*4.8;
    const d=Math.hypot((x-mx)*.8,z-mz);
    return peak*1.28+shoulder*1.16-hollow+wave-.3 + mouse.heat*.68*Math.exp(-d*.4)*Math.sin(d*2.55-t*2.3);
  }
  function refreshMouse(dt,still){
    const k=still?1:clamp(dt*5,0,1);
    mouse.x=T.MathUtils.lerp(mouse.x,mouse.targetX,k);
    mouse.y=T.MathUtils.lerp(mouse.y,mouse.targetY,k);
    mouse.heat=T.MathUtils.lerp(mouse.heat,mouse.active?1:0,k);
  }
  function setupCamera(camera,w,h){
    camera.aspect=w/h;camera.fov=44;
    camera.position.set(2.0+mouse.x*.6,5.7+mouse.y*.35,12.9);
    if(w/h<1.05){camera.position.z=15.2;camera.fov=49}
    camera.lookAt(0,-.03,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function shade(x,z,y,zIndex){
    const peak=clamp((y+.75)/3.4,0,1);
    const depth=.59+.40*zIndex/(NZ-1);
    const left=clamp((x+7.9)/15.8,0,1);
    return {r:Math.round((43+194*peak+18*left)*depth),g:Math.round((130+108*peak)*depth),b:Math.round((150-69*peak+19*left)*depth),a:.30+peak*.47+depth*.21};
  }
  function fieldPoints(t){
    const points=[];
    for(let j=0;j<NZ;j++){
      const z=(j/(NZ-1)-.5)*fieldD;
      const row=[];
      for(let i=0;i<NX;i++){
        const x=(i/(NX-1)-.5)*fieldW;
        row.push({x,y:surface(x,z,t),z});
      }
      points.push(row);
    }
    return points;
  }
  function createHero(scene,camera){
    const edges=[];
    for(let j=0;j<NZ;j++)for(let i=0;i<NX-1;i++)edges.push([j,i,j,i+1,1]);
    for(let j=0;j<NZ-1;j++)for(let i=0;i<NX;i+=5)edges.push([j,i,j+1,i,.38]);
    const position=new Float32Array(edges.length*6),color=new Float32Array(edges.length*6);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
    geometry.setAttribute('color',new T.BufferAttribute(color,3).setUsage(T.DynamicDrawUsage));
    const mesh=new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.87,depthWrite:false}));
    mesh.frustumCulled=false;scene.add(mesh);
    const dotPos=new Float32Array(NZ*20*3),dotGeo=new T.BufferGeometry();
    dotGeo.setAttribute('position',new T.BufferAttribute(dotPos,3).setUsage(T.DynamicDrawUsage));
    const dots=new T.Points(dotGeo,new T.PointsMaterial({color:0xc7fb69,size:.031,transparent:true,opacity:.72,depthWrite:false}));
    dots.frustumCulled=false;scene.add(dots);
    let w=1000,h=700;
    function update(t,dt,still){
      refreshMouse(dt,still);setupCamera(camera,w,h);
      const p=fieldPoints(t);
      edges.forEach(([j,i,j2,i2,opacity],idx)=>{
        const a=p[j][i],b=p[j2][i2],off=idx*6;
        position.set([a.x,a.y,a.z,b.x,b.y,b.z],off);
        const c1=shade(a.x,a.z,a.y,j),c2=shade(b.x,b.z,b.y,j2);
        const cA=new T.Color(c1.r/255,c1.g/255,c1.b/255),cB=new T.Color(c2.r/255,c2.g/255,c2.b/255);
        const k=opacity===1?1:.48;
        color.set([cA.r*k,cA.g*k,cA.b*k,cB.r*k,cB.g*k,cB.b*k],off)
      });
      let d=0;
      for(let j=0;j<NZ;j++)for(let i=0;i<NX;i+=5){const a=p[j][i];dotPos.set([a.x,a.y,a.z],d);d+=3}
      geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;dotGeo.attributes.position.needsUpdate=true;
    }
    return {resize(width,height){w=width;h=height;setupCamera(camera,w,h)},update}
  }
  function mountSoftwareHero(previous){
    const canvas=previous.cloneNode(false);previous.replaceWith(canvas);
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    const camera=new T.PerspectiveCamera(44,1,.1,120),v=new T.Vector3();
    let w=0,h=0,t=0,last=0,raf=0,visible=false,still=paused;
    const project=p=>{v.set(p.x,p.y,p.z).project(camera);return {x:(v.x+1)*w*.5,y:(1-v.y)*h*.5}};
    function draw(now=performance.now()){
      if(!w||!h)return;
      const dt=last?Math.min((now-last)/1000,.06):0;last=now;if(!still)t+=dt;refreshMouse(dt,still);setupCamera(camera,w,h);
      ctx.clearRect(0,0,w,h);
      const field=fieldPoints(t),points=field.map(row=>row.map(project));
      const glow=ctx.createRadialGradient(w*.64,h*.43,0,w*.64,h*.43,w*.43);
      glow.addColorStop(0,'rgba(120,220,135,.085)');glow.addColorStop(1,'rgba(120,220,135,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      // Grid lines in depth order; cross-field guides are deliberately subdued.
      ctx.lineWidth=.65;
      for(let i=0;i<NX;i+=5){ctx.beginPath();for(let j=0;j<NZ;j++){const a=points[j][i];j===0?ctx.moveTo(a.x,a.y):ctx.lineTo(a.x,a.y)}ctx.strokeStyle='rgba(94,152,120,.17)';ctx.stroke()}
      for(let j=0;j<NZ;j++){
        // Segment shading gives each ridge the same topographic depth as WebGL.
        for(let i=1;i<NX;i++){
          const a=points[j][i-1],b=points[j][i],p=field[j][i],s=shade(p.x,p.z,p.y,j);
          ctx.lineWidth=j%5===0?1.28:.86;
          ctx.strokeStyle='rgba('+s.r+','+s.g+','+s.b+','+Math.min(.95,s.a)+')';
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
        }
        if(j%3===0)for(let i=0;i<NX;i+=5){
          const a=points[j][i],p=field[j][i];const s=shade(p.x,p.z,p.y,j);
          ctx.fillStyle='rgba('+s.r+','+s.g+','+s.b+','+Math.min(.85,s.a)+')';
          ctx.fillRect(a.x-.8,a.y-.8,1.6,1.6)
        }
      }
    }
    function resize(){w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
    function tick(now){raf=0;if(now-last>=33)draw(now);if(visible&&!still&&!document.hidden)raf=requestAnimationFrame(tick)}
    function sync(){if(visible&&!still&&!document.hidden){if(!raf){last=0;raf=requestAnimationFrame(tick)}}else if(raf){cancelAnimationFrame(raf);raf=0}}
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);sync()}).observe(canvas);
    document.addEventListener('visibilitychange',sync);
    resize();
    return {setPaused(value){still=value;draw();sync()},redraw(){draw()}};
  }
  heroController=mount($('#hero-canvas'),createHero);
  const gpuAvailable=Boolean(heroController);
  if(!heroController){heroController=mountSoftwareHero($('#hero-canvas'));}
  if(heroController){sceneControllers.push(heroController);$('#hero-visual').classList.add('scene-ready')}
  function createProject(type){
    return (scene,camera)=>{
      camera.position.set(4.4,3,7);camera.lookAt(0,0,0);
      scene.add(new T.AmbientLight(0xffffff,1.7));pointLight(scene,0xffffff,70,3,5,4);
      const root=new T.Group();scene.add(root);
      const palette={cloud:0xb9f6b1,rag:0x9ad9ec,health:0xc7ef99},color=palette[type];
      const lit=new T.MeshStandardMaterial({color,roughness:.3,metalness:.22,emissive:color,emissiveIntensity:.07});
      const wire=new T.LineBasicMaterial({color,transparent:true,opacity:.76});
      let animated=[];
      function cube(side,pos,opacity=.18){
        const geom=new T.BoxGeometry(side,side,side);
        const mesh=new T.Mesh(geom,new T.MeshPhysicalMaterial({color,transparent:true,opacity,roughness:.28,metalness:.22,depthWrite:false}));
        mesh.position.copy(pos);root.add(mesh);const line=new T.LineSegments(new T.EdgesGeometry(geom),wire);line.position.copy(pos);root.add(line);return {mesh,line};
      }
      function line(a,b,alpha=.8){const mat=new T.LineBasicMaterial({color,transparent:true,opacity:alpha});root.add(new T.Line(new T.BufferGeometry().setFromPoints([a,b]),mat))}
      if(type==='cloud'){
        const c=[new T.Vector3(-.8,-.55,-.5),new T.Vector3(.8,-.55,-.5),new T.Vector3(0,.93,-.03),new T.Vector3(0,-.55,1)];
        c.forEach((p,i)=>{cube(i===2?1.02:.92,p,.25);const core=new T.Mesh(new T.BoxGeometry(.23,.23,.23),lit);core.position.copy(p);root.add(core);animated.push(core)});
        for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)line(c[i],c[j],.44);
        cube(3.15,new T.Vector3(),.035);
      }else if(type==='rag'){
        const nodes=[];for(let i=0;i<16;i++){const g=i/16*Math.PI*2;const ring=i%2===0?1.45:1.05;const v=new T.Vector3(Math.cos(g)*ring,(i%3-1)*.75,Math.sin(g)*ring);nodes.push(v);const n=new T.Mesh(new T.IcosahedronGeometry(i%4===0?.23:.11,1),lit);n.position.copy(v);root.add(n);animated.push(n)}
        const nucleus=new T.Mesh(new T.IcosahedronGeometry(.55,0),new T.MeshStandardMaterial({color,wireframe:true,emissive:color,emissiveIntensity:.45}));root.add(nucleus);animated.push(nucleus);
        for(let i=0;i<nodes.length;i++){line(nodes[i],new T.Vector3(),.35);line(nodes[i],nodes[(i+1)%nodes.length],.52)}
      }else{
        const p1=[],p2=[];for(let i=0;i<74;i++){const t=i/73;const angle=t*Math.PI*4.8;p1.push(new T.Vector3(Math.cos(angle)*.66,(t-.5)*3.15,Math.sin(angle)*.66));p2.push(new T.Vector3(-Math.cos(angle)*.66,(t-.5)*3.15,-Math.sin(angle)*.66))}
        for(const points of [p1,p2]){const curve=new T.CatmullRomCurve3(points);root.add(new T.Mesh(new T.TubeGeometry(curve,110,.055,8,false),lit))}
        for(let i=0;i<p1.length;i+=6){line(p1[i],p2[i],.6);for(const p of [p1[i],p2[i]]){const n=new T.Mesh(new T.SphereGeometry(.09,12,8),lit);n.position.copy(p);root.add(n);animated.push(n)}}
        root.rotation.z=-.4;
      }
      const ring=lineCircle(1.95,color,.3);ring.rotation.x=Math.PI/2;ring.position.y=-1.55;scene.add(ring);
      return {resize(w,h){camera.position.set(4.4,3,w/h<1?8:7);camera.lookAt(0,0,0)},update(t){root.rotation.y=.3+t*.26;root.rotation.x=.06*Math.sin(t*.6);animated.forEach((o,i)=>{o.rotation.y=t*.5+i;})}};
    };
  }
  function mountSoftwareProject(previous,type){
    const canvas=previous.cloneNode(false);previous.replaceWith(canvas);
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    const camera=new T.PerspectiveCamera(38,1,.1,100),rotation=new T.Matrix4(),euler=new T.Euler();
    const color={cloud:'174,240,178',rag:'157,219,244',health:'203,242,163'}[type];
    let w=0,h=0,t=0,last=0,raf=0,visible=false,still=paused;
    const nodes=[],edges=[],solids=[];
    const V=(x,y,z)=>new T.Vector3(x,y,z);
    const edge=(a,b,op=.7)=>edges.push({a,b,op});
    const node=(p,r=.07)=>nodes.push({p,r});
    const box=(center,size,opacity=.24)=>{
      const s=size/2,points=[V(-s,-s,-s),V(s,-s,-s),V(s,s,-s),V(-s,s,-s),V(-s,-s,s),V(s,-s,s),V(s,s,s),V(-s,s,s)].map(v=>v.add(center));
      [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>edge(points[i],points[j],.64));
      [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]].forEach(ids=>solids.push({points:ids.map(i=>points[i]),opacity}));
    };
    if(type==='cloud'){
      const center=[V(-1.1,-.65,-.65),V(1.1,-.65,-.65),V(0,1.0,0),V(0,-.65,1.15)];
      center.forEach((p,i)=>{box(p,i===2?.92:.75);box(p,.23,.32);node(p,.07)});
      center.forEach((p,i)=>center.slice(i+1).forEach(q=>edge(p,q,.47)));
      box(V(0,0,.12),3.2,.015);
      // An underlying floating telemetry lattice.
      for(let i=-3;i<=3;i++){edge(V(i*.45,-1.8,-1.55),V(i*.45,-1.8,1.55),.19);edge(V(-1.55,-1.8,i*.45),V(1.55,-1.8,i*.45),.19)}
    }else if(type==='rag'){
      const mid=[], left=[],right=[];
      for(let i=0;i<7;i++){const angle=i/7*Math.PI*2;left.push(V(-1.5,Math.cos(angle)*1.1,Math.sin(angle)*1.1));mid.push(V(0,Math.cos(angle+.3)*.72,Math.sin(angle+.3)*.72));right.push(V(1.55,Math.cos(angle)*.44,Math.sin(angle)*.44))}
      [left,mid,right].forEach((layer,k)=>layer.forEach((p,i)=>{node(p,k===1?.10:.075);edge(p,layer[(i+1)%layer.length],.42)}));
      for(let i=0;i<7;i++){edge(left[i],mid[i],.57);edge(left[i],mid[(i+1)%7],.26);edge(mid[i],right[i],.65);edge(mid[i],right[(i+2)%7],.34)}
      const output=V(2.1,0,0);right.forEach(p=>edge(p,output,.56));node(output,.16);box(V(0,0,0),1.7,.015)
    }else{
      let last1,last2;const helix=[];
      for(let i=0;i<=96;i++){const f=i/96,a=f*Math.PI*5,y=(f-.5)*3.5,p=V(Math.cos(a)*.63,y,Math.sin(a)*.63),q=V(-Math.cos(a)*.63,y,-Math.sin(a)*.63);if(last1){edge(last1,p,.92);edge(last2,q,.92)}if(i%8===0){edge(p,q,.52);node(p,.06);node(q,.06)}last1=p;last2=q;helix.push(p)}
      // Subtle surrounding vertical box and cross-sectional guides.
      box(V(0,0,0),3.1,.014);
      for(let i=0;i<3;i++){const y=-1.35+i*1.35;for(let n=0;n<48;n++){const a=n/48*Math.PI*2,b=(n+1)/48*Math.PI*2;edge(V(Math.cos(a)*1.28,y,Math.sin(a)*1.28),V(Math.cos(b)*1.28,y,Math.sin(b)*1.28),.19)}}
    }
    function draw(now=performance.now()){
      if(!w||!h)return;const d=last?Math.min((now-last)*.001,.05):0;last=now;if(!still)t+=d;
      camera.aspect=w/h;camera.position.set(type==='rag'?2.6:4.3,3.0,7.4);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      rotation.makeRotationFromEuler(euler.set(.045*Math.sin(t*.5),.22+Math.sin(t*.34)*.33,type==='health'?-.2:0));
      const project=v=>{const p=v.clone().applyMatrix4(rotation).project(camera);return {x:(p.x+1)*w*.5,y:(1-p.y)*h*.5,z:p.z}};
      ctx.clearRect(0,0,w,h);
      const shade=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.47);
      shade.addColorStop(0,'rgba('+color+',.095)');shade.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
      const faces=solids.map(s=>({points:s.points.map(project),opacity:s.opacity})).sort((a,b)=>b.points.reduce((sum,p)=>sum+p.z,0)-a.points.reduce((sum,p)=>sum+p.z,0));
      for(const f of faces){ctx.fillStyle='rgba('+color+','+f.opacity*.28+')';ctx.beginPath();f.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill()}
      for(const {a,b,op} of edges){const x=project(a),y=project(b);ctx.strokeStyle='rgba('+color+','+op+')';ctx.lineWidth=op>.8?1.55:.95;ctx.beginPath();ctx.moveTo(x.x,x.y);ctx.lineTo(y.x,y.y);ctx.stroke()}
      for(const {p,r} of nodes){const a=project(p),radius=r*Math.min(w,h)*.055+1.5;ctx.fillStyle='rgba('+color+',.94)';ctx.shadowColor='rgba('+color+',.65)';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(a.x,a.y,radius,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
      // Flow indicators animate along a few actual connection segments.
      for(let i=0;i<edges.length;i+=Math.max(1,Math.floor(edges.length/8))){
        const e=edges[i],a=project(e.a),b=project(e.b),f=(t*.32+i*.13)%1;
        ctx.fillStyle='rgba('+color+',.65)';ctx.beginPath();ctx.arc(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,2,0,Math.PI*2);ctx.fill()
      }
    }
    function resize(){w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
    function tick(now){raf=0;if(now-last>=33)draw(now);if(visible&&!still&&!document.hidden)raf=requestAnimationFrame(tick)}
    function sync(){if(visible&&!still&&!document.hidden){if(!raf){last=0;raf=requestAnimationFrame(tick)}}else if(raf){cancelAnimationFrame(raf);raf=0}}
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);sync()},{rootMargin:'50px'}).observe(canvas);
    document.addEventListener('visibilitychange',sync);
    resize();return {setPaused(value){still=value;draw();sync()},redraw(){draw()}};
  }
  const projectIO=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      const canvas=entry.target,parent=canvas.parentElement,type=canvas.dataset.scene;
      const controller=(gpuAvailable?mount(canvas,createProject(type)):null)||mountSoftwareProject(canvas,type);
      if(controller){parent.classList.add('art-ready');sceneControllers.push(controller)}
      projectIO.unobserve(canvas)
    }
  },{rootMargin:'180px'});
  $$('.project-canvas').forEach(c=>projectIO.observe(c));
}
startThree().catch(err=>{
  console.warn('3D rendering could not start:',err);
});
