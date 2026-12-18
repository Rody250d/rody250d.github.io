(() => {
  "use strict";
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const hero = document.querySelector(".hero");
  const portrait = document.querySelector(".portrait");
  const canvas = document.querySelector(".spatial-field");
  const vision = document.querySelector(".vision");
  const venture = document.querySelector(".venture");
  const timeline = document.querySelector(".spatial-timeline");
  const timelineItems = [...document.querySelectorAll(".spatial-timeline article")];
  const photoPanel = document.querySelector(".creative-photo");
  const photo = photoPanel?.querySelector("img");
  const progress = document.querySelector(".scroll-progress");
  const links = [...document.querySelectorAll(".site-header nav a[href^='#']")];
  const targets = links.map(a => ({a, el:document.getElementById(a.hash.slice(1))})).filter(x=>x.el);
  const clamp = (n,min=0,max=1) => Math.min(max,Math.max(min,n));
  const css = (el,key,val) => el?.style.setProperty(key,val);
  const px = v => v.toFixed(2)+"px";
  const deg = v => v.toFixed(2)+"deg";
  let scrollFrame = 0, canvasFrame = 0, lastCanvasTime = 0, heroInView = true, heroProgress = 0;
  let mouseX=0, mouseY=0, sceneX=0, sceneY=0;
  const ctx=canvas?.getContext("2d",{alpha:true});
  let cw=0,ch=0,dpr=1;
  if(photo){
    const fallback=()=>photoPanel.classList.add("image-unavailable");
    photo.addEventListener("error",fallback);
    if(photo.complete&&!photo.naturalWidth)fallback();
  }

  // Scroll progress and perspective use a single requestAnimationFrame.
  function readScene(){
    scrollFrame=0;
    const vh=innerHeight, max=root.scrollHeight-vh, y=scrollY;
    if(progress)progress.style.transform="scaleX("+clamp(max>0?y/max:0)+")";
    const marker=vh*.44;
    let active=null;
    for(const pair of targets)if(pair.el.getBoundingClientRect().top<=marker)active=pair;
    for(const pair of targets){
      const on=pair===active;
      pair.a.classList.toggle("active",on);
      if(on)pair.a.setAttribute("aria-current","location");else pair.a.removeAttribute("aria-current");
    }
    const hr=hero?.getBoundingClientRect(), vr=vision?.getBoundingClientRect(), br=venture?.getBoundingClientRect(), tr=timeline?.getBoundingClientRect(), pr=photoPanel?.getBoundingClientRect();
    heroInView=!!hr&&hr.bottom>0&&hr.top<vh;
    if(hr)heroProgress=clamp(-hr.top/hr.height);
    if(timeline&&tr){
      const fill=clamp((vh*.64-tr.top)/Math.max(1,tr.height));
      css(timeline,"--timeline-height",px(Math.max(0,tr.height-48)*fill));
      let current=-1;
      for(let i=0;i<timelineItems.length;i++){
        if(timelineItems[i].getBoundingClientRect().top<=vh*.64)current=i;
      }
      timelineItems.forEach((item,i)=>item.classList.toggle("timeline-active",i===current));
    }
    if(!motion.matches){
      const mobile=innerWidth<=800;
      css(hero,"--hero-copy-y",px((mobile?0:-27)*heroProgress));
      css(hero,"--portrait-y",px((mobile?11:35)*heroProgress));
      css(hero,"--halo-y",px(30*heroProgress));
      css(hero,"--halo-ry",deg(heroProgress*12));
      css(hero,"--location-y",px(-16*heroProgress));
      updatePortrait();
      if(vr&&vr.bottom>0&&vr.top<vh){
        const p=clamp((vh-vr.top)/(vh+vr.height));
        css(vision,"--vision-shift",px((p-.5)*95));
        css(vision,"--vision-glint",(p*100).toFixed(2)+"%");
      }
      if(br&&br.bottom>0&&br.top<vh){
        const p=clamp((vh-br.top)/(vh+br.height));
        css(venture,"--stack-y",px((.5-p)*(mobile?14:44)));
        css(venture,"--stack-ry",deg(mobile?0:(.5-p)*11));
        css(venture,"--scene-depth",px(Math.sin(p*Math.PI)*(mobile?0:26)));
      }
      if(pr&&pr.bottom>0&&pr.top<vh){
        const p=clamp((vh-pr.top)/(vh+pr.height));
        css(photoPanel,"--photo-y",px((p-.5)*Math.min(50,pr.height*.11)));
      }
      startCanvas();
    }
  }
  function queueScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(readScene)}
  addEventListener("scroll",queueScroll,{passive:true});
  addEventListener("resize",()=>{resizeCanvas();queueScroll()},{passive:true});

  // Fine pointer controls the portrait and glass cards; on touch they keep a calm stance.
  function updatePortrait(){
    if(!portrait||motion.matches)return;
    css(hero,"--portrait-rx",deg(-mouseY*5.4+heroProgress*2.7));
    css(hero,"--portrait-ry",deg(mouseX*7.2-heroProgress*2));
    css(hero,"--portrait-rz",deg(mouseX*.65));
    css(hero,"--portrait-x",((mouseX+1)*50).toFixed(1)+"%");
    css(hero,"--portrait-glare-y",((mouseY+1)*50).toFixed(1)+"%");
  }
  hero?.addEventListener("pointermove",e=>{
    if(!fine.matches||motion.matches)return;
    const r=hero.getBoundingClientRect();
    mouseX=clamp((e.clientX-r.left)/r.width*2-1,-1,1);
    mouseY=clamp((e.clientY-r.top)/r.height*2-1,-1,1);
    css(hero,"--x",((mouseX+1)*50)+"%");
    css(hero,"--y",((mouseY+1)*50)+"%");
    updatePortrait();
  },{passive:true});
  hero?.addEventListener("pointerleave",()=>{mouseX=mouseY=0;updatePortrait()});
  for(const el of document.querySelectorAll(".venture-item,.theme-list article")){
    el.classList.add("tilt-card");
    let raf=0,x=50,y=50;
    const reset=()=>{
      if(raf)cancelAnimationFrame(raf);raf=0;
      css(el,"--rx","0deg");css(el,"--ry","0deg");css(el,"--lift","0px");css(el,"--glare","0");
    };
    el.addEventListener("pointermove",e=>{
      if(!fine.matches||motion.matches)return;
      const r=el.getBoundingClientRect();
      x=clamp((e.clientX-r.left)/r.width)*100;
      y=clamp((e.clientY-r.top)/r.height)*100;
      if(!raf)raf=requestAnimationFrame(()=>{
        raf=0;
        css(el,"--rx",deg((50-y)/50*7));css(el,"--ry",deg((x-50)/50*8));css(el,"--lift","-4px");
        css(el,"--tx",x.toFixed(1)+"%");css(el,"--ty",y.toFixed(1)+"%");css(el,"--glare","1");
      });
    },{passive:true});
    el.addEventListener("pointerleave",reset);
    el.addEventListener("pointercancel",reset);
  }
  for(const el of document.querySelectorAll(".spotlight")){
    el.addEventListener("pointermove",e=>{
      if(!fine.matches||motion.matches)return;
      const r=el.getBoundingClientRect();
      css(el,"--x",((e.clientX-r.left)/r.width*100)+"%");
      css(el,"--y",((e.clientY-r.top)/r.height*100)+"%");
    },{passive:true});
  }

  // Real 3D coordinates projected on a small, resolution-capped canvas.
  const phi=Math.PI*(3-Math.sqrt(5)), cloud=[];
  for(let i=0;i<146;i++){
    const yy=1-2*(i+.5)/146, rr=Math.sqrt(1-yy*yy), theta=phi*i;
    const radius=.82+.17*Math.sin(i*12.9898);
    cloud.push({x:rr*Math.cos(theta)*radius,y:yy*radius,z:rr*Math.sin(theta)*radius,size:.7+(i%7)*.13});
  }
  const rings=[];
  for(let j=0;j<4;j++){
    const pts=[], tx=[.65,-.85,.22,1.15][j], tz=[.2,.9,1.55,-.7][j], r=[1.05,1.17,1.29,1.38][j];
    const cx=Math.cos(tx),sx=Math.sin(tx),cz=Math.cos(tz),sz=Math.sin(tz);
    for(let i=0;i<=96;i++){
      const a=i/96*Math.PI*2, x=Math.cos(a)*r, y=Math.sin(a)*r;
      const y1=y*cx,z=y*sx;
      pts.push({x:x*cz-y1*sz,y:x*sz+y1*cz,z});
    }
    rings.push(pts);
  }
  const stars=Array.from({length:42},(_,i)=>({x:((Math.sin(i*127.1+1)*43758.5453)%1+1)%1,y:((Math.sin(i*311.7+7)*24634.6345)%1+1)%1,s:.65+(i%5)*.24}));
  function resizeCanvas(){
    if(!canvas||!ctx)return;
    const r=canvas.getBoundingClientRect();
    if(r.width<1||r.height<1)return;
    const next=Math.min(devicePixelRatio||1,r.width<800?1.15:1.55);
    if(Math.round(r.width*next)!==canvas.width||Math.round(r.height*next)!==canvas.height){
      cw=r.width;ch=r.height;dpr=next;canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
  }
  function draw(now){
    canvasFrame=0;
    if(!ctx||motion.matches||!heroInView||document.hidden)return;
    if(!cw||!ch)resizeCanvas();
    if(!cw||!ch)return;
    const compact=cw<800, interval=compact?43:25;
    if(lastCanvasTime && now-lastCanvasTime<interval){startCanvas();return}
    lastCanvasTime=now;
    sceneX+=(mouseX-sceneX)*.065;sceneY+=(mouseY-sceneY)*.065;
    ctx.clearRect(0,0,cw,ch);
    const centerX=cw*(compact?.52:.76),centerY=ch*(compact?.72:.46);
    const radius=Math.min(cw*(compact?.44:.37),ch*(compact?.30:.47));
    const yaw=now*.00018+sceneX*.68+heroProgress*.7, pitch=.26+sceneY*.26+heroProgress*.26;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    function project(v){
      const x=v.x*cy+v.z*sy,z=-v.x*sy+v.z*cy;
      const y=v.y*cp-z*sp,zz=v.y*sp+z*cp;
      const perspective=3.6/(3.6-zz);
      return {x:centerX+x*radius*perspective,y:centerY+y*radius*perspective,z:zz,scale:perspective};
    }
    const glow=ctx.createRadialGradient(centerX,centerY,0,centerX,centerY,radius*1.7);
    glow.addColorStop(0,"rgba(103,242,196,.095)");glow.addColorStop(.58,"rgba(68,192,181,.045)");glow.addColorStop(1,"rgba(77,213,167,0)");
    ctx.fillStyle=glow;ctx.fillRect(0,0,cw,ch);
    for(let j=0;j<stars.length;j++){
      const s=stars[j], xx=(s.x*cw+sceneX*(7+j%5)+cw)%cw, yy=(s.y*ch+sceneY*6+ch)%ch;
      const a=.12+.09*Math.sin(now*.0012+j);
      ctx.globalAlpha=a;ctx.fillStyle="#c7ffe6";ctx.beginPath();ctx.arc(xx,yy,s.s*.65,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    for(let j=0;j<rings.length;j++){
      const points=rings[j].map(project);
      for(let pass=0;pass<2;pass++){
        ctx.beginPath();
        for(let i=1;i<points.length;i++){
          const a=points[i-1],b=points[i];
          if((a.z+b.z>=0)!==(pass===1))continue;
          ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        }
        ctx.strokeStyle=pass?["rgba(158,255,207,.53)","rgba(103,223,236,.36)","rgba(184,250,176,.38)","rgba(99,197,219,.21)"][j]:"rgba(159,237,224,.13)";
        ctx.lineWidth=pass===1?1.1:.7;ctx.stroke();
      }
      const idx=(Math.floor(now*.011+j*24)%96),p=points[idx];
      ctx.globalAlpha=.85;ctx.fillStyle=j%2?"#9df4e9":"#c8ffb4";ctx.beginPath();ctx.arc(p.x,p.y,2.4*p.scale,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=.14;ctx.beginPath();ctx.arc(p.x,p.y,7*p.scale,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    }
    for(const v of cloud){
      const p=project(v);
      ctx.globalAlpha=clamp(.17+(p.z+1)*.23,.12,.8);ctx.fillStyle=p.z>0?"#baffd2":"#80c6d8";
      ctx.beginPath();ctx.arc(p.x,p.y,v.size*p.scale,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;startCanvas();
  }
  function startCanvas(){
    if(canvasFrame||!ctx||!heroInView||motion.matches||document.hidden)return;
    canvasFrame=requestAnimationFrame(draw);
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&canvasFrame){cancelAnimationFrame(canvasFrame);canvasFrame=0}
    else{lastCanvasTime=0;queueScroll();startCanvas()}
  });
  if(canvas&&"ResizeObserver" in window){
    new ResizeObserver(()=>{resizeCanvas();startCanvas()}).observe(hero);
  }

  // Progressive reveal: content is never hidden without a functioning observer.
  let observer=null;
  const revealItems=[...document.querySelectorAll(".credentials,.section-heading,.vision-content,.venture,.theme-list article,.journey-list article,.media-row,.podcast-card,.creative-copy,.creative-photo,.contact-panel")];
  function setup(){
    if(observer){observer.disconnect();observer=null}
    root.classList.remove("motion-ready");
    revealItems.forEach(el=>el.classList.remove("reveal","is-visible"));
    if(motion.matches){
      if(canvasFrame){cancelAnimationFrame(canvasFrame);canvasFrame=0}
      if(ctx)ctx.clearRect(0,0,cw,ch);
      queueScroll();return;
    }
    try{
      if("IntersectionObserver" in window){
        observer=new IntersectionObserver(entries=>{
          for(const entry of entries)if(entry.isIntersecting){
            entry.target.classList.add("is-visible");observer?.unobserve(entry.target);
          }
        },{rootMargin:"0px 0px -2% 0px",threshold:.025});
        for(const el of revealItems){
          if(el.getBoundingClientRect().top<innerHeight)continue;
          el.classList.add("reveal");observer.observe(el);
        }
      }
      root.classList.add("motion-ready");
    }catch{root.classList.remove("motion-ready")}
    resizeCanvas();queueScroll();startCanvas();
  }
  motion.addEventListener?.("change",setup);
  setup();
})();
