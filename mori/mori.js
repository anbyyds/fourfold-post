const minutes=[25,50,5], key='mori.timer';
let state={mode:0,remaining:1500000,deadline:0,day:'',total:0};
let context, wind;
const day=()=>new Date().toDateString();
function loadTimer(){
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved && minutes[saved.mode])state=saved;
  }catch{}
}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function audio(){
  if(!context)context=new AudioContext();
  context.resume();
  return context;
}
function chime(){
  if(!context)return;
  [523,659,784].forEach((hz,i)=>{
    const osc=context.createOscillator(),gain=context.createGain();
    const t=context.currentTime+i*.25;
    osc.frequency.value=hz;
    gain.gain.setValueAtTime(.15,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+1.8);
    osc.connect(gain).connect(context.destination);
    osc.start(t);osc.stop(t+1.8);
  });
}
function paint(){
  const seconds=Math.ceil(state.remaining/1000);
  const stamp=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  $('output').textContent=stamp;
  document.title=stamp+' · 山野时光';
  $('footer b').textContent=state.day===day()?state.total:0;
  $$('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===state.mode));
  $('#go').textContent=state.deadline?'暂停':!seconds?'再来一轮':state.remaining<minutes[state.mode]*60000?'继续':state.mode===2?'开始休息':'开始专注';
}
function update(){
  if(state.deadline){
    state.remaining=Math.max(0,state.deadline-Date.now());
    if(!state.remaining){
      const finished=new Date(state.deadline).toDateString();
      if(state.day!==finished){state.day=finished;state.total=0}
      if(state.mode!==2)state.total+=minutes[state.mode];
      state.deadline=0;
      save();
      $('p').textContent=state.mode===2?'休息结束，准备出发。':'专注完成，伸个懒腰吧。';
      chime();
    }
  }
  paint();
}
function reset(mode){
  state.mode=mode;
  state.deadline=0;
  state.remaining=minutes[mode]*60000;
  $('p').textContent='';
  save();paint();
}
$$('nav button').forEach((b,i)=>b.onclick=()=>{if(i!==state.mode)reset(i)});
$('#reset').onclick=()=>reset(state.mode);
$('#go').onclick=()=>{
  if(window.AudioContext)audio();
  if(state.deadline){
    update();
    state.deadline=0;
  }else{
    if(!state.remaining)reset(state.mode);
    state.deadline=Date.now()+state.remaining;
  }
  save();paint();
};
$('#sound').onclick=()=>{
  if(wind){wind.stop();wind=null}
  else{
    const ctx=audio();
    const buffer=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate);
    const data=buffer.getChannelData(0);
    for(let n=0;n<data.length;n++)data[n]=(Math.random()-.5)*(.27+.12*Math.sin(2*Math.PI*n/data.length));
    wind=ctx.createBufferSource();
    wind.buffer=buffer;wind.loop=true;
    const filter=ctx.createBiquadFilter();
    filter.type='lowpass';filter.frequency.value=640;
    wind.connect(filter).connect(ctx.destination);wind.start();
  }
  $('#sound').setAttribute('aria-pressed',!!wind);
  $('#sound').setAttribute('aria-label',wind?'关闭林间风声':'开启林间风声');
  $('p').textContent=wind?'林间风声已开启':'';
};
window.onstorage=e=>{if(e.key===key){loadTimer();update()}};
window.onpageshow=()=>{loadTimer();update()};
window.addEventListener('pagehide',()=>{if(wind)$('#sound').click()});
loadTimer();update();setInterval(update,500);
