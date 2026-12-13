(() => {
  'use strict';

  const toggle=document.getElementById('winterToggle');
  const backdrop=document.getElementById('winterSnow');
  const overlay=document.getElementById('winterPowder');
  const context=backdrop.getContext('2d');
  const powderContext=overlay.getContext('2d');
  if(!context||!powderContext){toggle.hidden=true;return;}

  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width: 780px)');
  const storageKey='tsue-winter-mode';
  const targets=[
    '#paymentDetails .hero', '#paymentDetails .bento-card',
    '.form-chips button[aria-pressed="true"]', '.step[aria-current="step"]',
    '.timeline .is-next', '.timeline .is-target', '.mobile-summary:not([hidden])'
  ].join(',');
  const states=new Map();
  const snow=[];
  const powder=[];
  const depthLayers=[
    {radius:1.1,speed:12,wind:.50,opacity:.38,blur:.8},
    {radius:1.65,speed:22,wind:.84,opacity:.56,blur:.4},
    {radius:2.2,speed:31,wind:1.20,opacity:.68,blur:.65}
  ];
  let enabled=!motion.matches;
  let explicitPreference=false;
  try{
    const saved=localStorage.getItem(storageKey);
    if(saved!==null){enabled=saved==='on';explicitPreference=true;}
  }catch{}

  let width=0,height=0,pixelRatio=1,budget=0,frame=0,lastFrame=0,lastMeasure=0,previousBatches=[];
  let geometryDirty=true,targetsDirty=true,buffersDirty=true,overlayDrawn=false;
  let hoverTime=0,frameAverage=16.7,paintedFrames=0,quality=.95;
  const random=(min,max)=>min+Math.random()*(max-min);

  // Pre-render soft flakes once. The animation only blits these tiny sprites.
  for(const layer of depthLayers){
    layer.sprite=document.createElement('canvas');
    layer.sprite.width=layer.sprite.height=24;
    const sprite=layer.sprite.getContext('2d');
    const falloff=sprite.createRadialGradient(12,12,layer.blur*3,12,12,11);
    falloff.addColorStop(0,'rgba(250,254,255,1)');
    falloff.addColorStop(.40,'rgba(235,246,255,.83)');
    falloff.addColorStop(1,'rgba(200,226,255,0)');
    sprite.fillStyle=falloff;
    sprite.fillRect(0,0,24,24);
  }

  function flake(initial=false){
    const layer=depthLayers[Math.floor(Math.random()*depthLayers.length)];
    return {layer,x:random(0,width),y:initial?random(0,height):random(-32,-3),phase:random(0,6.28)};
  }

  function adjustBudget(){
    const max=compact.matches?50:105;
    budget=Math.round(Math.min(max,Math.max(24,width*height/12000))*quality);
    snow.length=Math.min(snow.length,budget);
    while(snow.length<budget) snow.push(flake(true));
  }

  function clearCanvases(){
    context.clearRect(0,0,width,height);
    powderContext.clearRect(0,0,width,height);
    overlayDrawn=false;
  }

  function resize(){
    width=document.documentElement.clientWidth;
    height=window.innerHeight;
    pixelRatio=Math.min(devicePixelRatio||1,compact.matches?1.0:1.35);
    for(const [canvas,ctx] of [[backdrop,context],[overlay,powderContext]]){
      canvas.width=Math.ceil(width*pixelRatio);
      canvas.height=Math.ceil(height*pixelRatio);
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    }
    overlayDrawn=false;
    adjustBudget();
    buffersDirty=false;
  }

  function setRidge(state,force=false){
    const pixels=Math.round(state.amount*2)/2;
    if(!force&&pixels===state.ridge)return;
    state.ridge=pixels;
    state.element.classList.toggle('snow-settled',pixels>=.5);
  }

  function release(state,strength=1){
    if(!state.rect||!state.visible||state.amount<.35||motion.matches)return;
    const now=performance.now();
    if(now-state.lastRelease<260)return;
    state.lastRelease=now;
    const {left,right,top}=state.rect;
    const count=Math.min(Math.ceil(state.amount*3*strength),compact.matches?11:18);
    const cap=compact.matches?42:76;
    for(let i=0;i<count&&powder.length<cap;i++){
      powder.push({
        x:random(left+3,Math.max(left+3,right-3)),y:top+random(-2,2),vx:random(-29,29),
        vy:random(-17,18),age:0,lifetime:random(.48,1.12),radius:random(1.0,2.55)
      });
    }
    state.amount*=.16;
    setRidge(state);
  }

  function refreshSurfaces(){
    const elements=new Set(document.querySelectorAll(targets));
    for(const [element,state] of states){
      if(elements.has(element))continue;
      release(state);
      element.classList.remove('snow-settled','winter-surface');
      element.style.removeProperty('--snow-depth');
      element.style.removeProperty('--snow-alpha');
      states.delete(element);
    }
    for(const element of elements){
      if(states.has(element))continue;
      const state={element,amount:motion.matches?.9:.55,ridge:0,lastRelease:-Infinity,visible:false,rect:null};
      element.classList.add('winter-surface');
      states.set(element,state);
      setRidge(state,true);
    }
    targetsDirty=false;
    geometryDirty=true;
  }

  function measure(now){
    const batches=[];
    const header=document.querySelector('.site-header');
    const edge=header?.getBoundingClientRect().bottom||0;
    for(const state of states.values()){
      const rect=state.element.getBoundingClientRect();
      state.rect=rect;
      state.visible=rect.width>26&&rect.bottom>edge&&rect.top>=edge-1&&rect.top<height&&rect.right>0&&rect.left<width;
      if(state.visible)batches.push(state);
    }
    previousBatches=batches.sort((a,b)=>a.rect.top-b.rect.top);
    geometryDirty=false;
    lastMeasure=now;
  }

  function drawFlake(flake,x,y,radius,opacity,ctx=context){
    ctx.globalAlpha=opacity;
    ctx.drawImage(flake.sprite,x-radius*2,y-radius*2,radius*4,radius*4);
  }

  function paint(now){
    frame=0;
    if(!enabled||document.hidden)return;
    if(buffersDirty)resize();
    if(targetsDirty)refreshSurfaces();
    if(motion.matches)return;
    if(geometryDirty&&now-lastMeasure>=160)measure(now);
    const elapsed=lastFrame?now-lastFrame:16.7;
    const dt=Math.min(elapsed,35)*.001;
    lastFrame=now;
    frameAverage=frameAverage*.94+elapsed*.06;
    if(++paintedFrames%120===0){
      const scaled=frameAverage>24?Math.max(.45,quality-.15):frameAverage<18?Math.min(1,quality+.05):quality;
      if(scaled!==quality){quality=scaled;adjustBudget();}
    }

    context.clearRect(0,0,width,height);
    const wind=Math.sin(now*.00022)*4;
    for(let i=0;i<snow.length;i++){
      const particle=snow[i];
      const {layer}=particle;
      const oldY=particle.y;
      particle.y+=layer.speed*dt;
      particle.x+=(wind+Math.sin(now*.00075+particle.phase)*6)*layer.wind*dt;
      if(particle.x<-5) particle.x=width+5;
      if(particle.x>width+5) particle.x=-5;
      let landed=false;
      for(const state of previousBatches){
        const {top,left,right}=state.rect;
        if(top>particle.y)break;
        if(top>=oldY && particle.x>left+5 && particle.x<right-5){
          if(Math.random()<.67){
            state.amount=Math.min(5,state.amount+.09*layer.wind);
            setRidge(state);
            snow[i]=flake();
            landed=true;
          }
          break;
        }
      }
      if(landed)continue;
      if(particle.y>height+10){snow[i]=flake();continue;}
      drawFlake(layer,particle.x,particle.y,layer.radius,layer.opacity);
    }
    context.globalAlpha=1;

    if(powder.length||overlayDrawn){
      powderContext.clearRect(0,0,width,height);
      overlayDrawn=powder.length>0;
      for(let i=powder.length-1;i>=0;i--){
        const particle=powder[i];
        particle.age+=dt;
        if(particle.age>=particle.lifetime||particle.y>height+5){powder.splice(i,1);continue;}
        particle.vy+=108*dt;
        particle.vx*=Math.pow(.43,dt);
        particle.x+=particle.vx*dt;
        particle.y+=particle.vy*dt;
        const alpha=.68*(1-particle.age/particle.lifetime);
        drawFlake(depthLayers[1],particle.x,particle.y,particle.radius,alpha,powderContext);
      }
      powderContext.globalAlpha=1;
    }
    schedule();
  }

  function schedule(){
    if(enabled&&!document.hidden&&!frame)frame=requestAnimationFrame(paint);
  }

  function resetAnimation(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    lastFrame=0;
    frameAverage=16.7;
    paintedFrames=0;
  }

  function updateMode(){
    toggle.setAttribute('aria-pressed',String(enabled));
    document.documentElement.dataset.winter=enabled?'on':'off';
    document.documentElement.dataset.winterMotion=motion.matches?'reduced':'full';
    resetAnimation();
    if(enabled){
      targetsDirty=geometryDirty=buffersDirty=true;
      schedule();
      return;
    }
    for(const state of states.values()){
      state.amount=0;
      setRidge(state,true);
      state.element.classList.remove('winter-surface');
    }
    states.clear();
    previousBatches=[];
    snow.length=powder.length=0;
    clearCanvases();
  }

  toggle.addEventListener('click',()=>{
    enabled=!enabled;
    explicitPreference=true;
    try{localStorage.setItem(storageKey,enabled?'on':'off');}catch{}
    updateMode();
  });
  motion.addEventListener('change',()=>{
    if(!explicitPreference)enabled=!motion.matches;
    if(motion.matches){
      snow.length=powder.length=0;
      clearCanvases();
    }
    updateMode();
  });
  compact.addEventListener('change',()=>{buffersDirty=true;schedule();});
  document.addEventListener('visibilitychange',()=>{
    resetAnimation();
    if(!document.hidden){geometryDirty=true;schedule();}
  });
  window.addEventListener('resize',()=>{buffersDirty=geometryDirty=true;schedule();},{passive:true});
  window.addEventListener('scroll',()=>{geometryDirty=true;},{passive:true,capture:true});
  new MutationObserver(()=>{if(enabled){targetsDirty=true;schedule();}}).observe(document.getElementById('calculator'),{
    childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden','open','class']
  });

  document.addEventListener('click',event=>{
    if(!enabled||motion.matches||!event.target.closest('button,summary,a'))return;
    const surface=event.target.closest('.winter-surface');
    if(surface)release(states.get(surface));
  },true);
  document.addEventListener('pointerover',event=>{
    if(!enabled||motion.matches||event.pointerType==='touch')return;
    const surface=event.target.closest('.winter-surface');
    if(!surface||surface.contains(event.relatedTarget))return;
    const now=performance.now();
    if(now-hoverTime<300)release(states.get(surface),.7);
    hoverTime=now;
  },{passive:true});

  updateMode();
})();
