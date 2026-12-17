const stations = [
  {bpm:84, freq:'88.4', color:'#d7b3ff', wave:'sine', bass:[45,41,48,43], melody:[0,7,12,15,14,7,10,3]},
  {bpm:116, freq:'96.2', color:'#ff9acb', wave:'triangle', bass:[38,41,36,43], melody:[0,12,7,10,15,12,7,3]},
  {bpm:60, freq:'107.9', color:'#81e9ff', wave:'sine', bass:[41,45,43,40], melody:[0,12,19,16,7,14,9,4]}
];
let audio, master, analyser, mix, tick, index=0, step=0, next, origin=0, playing=false;
function init() {
  audio = new AudioContext();
  master = audio.createGain();
  master.gain.value = $('input').value/100;
  analyser = audio.createAnalyser();
  analyser.fftSize = 1024;
  master.connect(analyser).connect(audio.destination);
}
function note(midi, at, length, volume, type) {
  const tone=audio.createOscillator(), gain=audio.createGain();
  tone.type=type;
  tone.frequency.value=440*2**((midi-69)/12);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+Math.min(.08,length/5));
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  tone.connect(gain).connect(mix);
  tone.start(at);
  tone.stop(at+length);
}
function schedule() {
  const s=stations[index], unit=30/s.bpm;
  while(next<audio.currentTime+.15) {
    const root=s.bass[Math.floor(step/8)%4];
    if(step%8===0) {
      note(root-12,next,unit*9,.36,'sine');
      for(const offset of [0,7,14]) note(root+offset,next,unit*10,.11,'sine');
    }
    if(index!==2 || step%2===0) {
      const pitch=root+12+s.melody[(step+Math.floor(step/16))%8];
      note(pitch,next,unit*3,.18,s.wave);
      note(pitch,next+unit*.75,unit*2,.055,'sine');
    }
    if(index===1 && step%2===0) note(33,next,.17,.38,'sine');
    next+=unit;
    step++;
  }
}
function tune(i) {
  index=i;
  const s=stations[i];
  document.body.style.setProperty('--accent',s.color);
  $('#frequency').textContent=s.freq+' MHz';
  $('#bpm').textContent=s.bpm+' BPM';
  $$('.channels button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  if(!audio) return;
  if(mix) mix.disconnect();
  mix=audio.createGain();
  mix.connect(master);
  origin=audio.currentTime;
  next=origin+.04;
  step=0;
  if(playing) schedule();
}
async function toggle() {
  if(!audio){init(); tune(index)}
  if(playing){
    clearInterval(tick);
    await audio.suspend();
  } else {
    await audio.resume();
    next=Math.max(next,audio.currentTime+.01);
    schedule();
    tick=setInterval(schedule,45);
  }
  playing = audio.state==='running';
  document.body.classList.toggle('playing',playing);
  $('#play path').setAttribute('d',playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3L21 12L6 21Z');
  $('#play').setAttribute('aria-label',playing?'暂停':'播放');
  $('#status').textContent=playing?'正在播送':'已暂停';
}
const ctx=$('canvas').getContext('2d'), levels=new Uint8Array(512);
function draw(){
  if(playing) analyser.getByteFrequencyData(levels);
  ctx.clearRect(0,0,480,96);
  ctx.fillStyle=stations[index].color;
  for(let i=0;i<60;i++){
    const height=playing?6+levels[1+Math.floor(i*.6)]*.35:6+19*Math.sin(i*.45)**2;
    ctx.fillRect(i*8,48-height/2,4,height);
  }
  const t=audio?Math.floor(audio.currentTime-origin):0;
  $('#elapsed').textContent=[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
  requestAnimationFrame(draw);
}
$('input').oninput=e=>{if(master) master.gain.setTargetAtTime(e.target.value/100,audio.currentTime,.03)};
$('#play').onclick=toggle;
$$('.channels button').forEach((b,i)=>b.onclick=()=>{tune(i);if(!playing)toggle()});
window.addEventListener('pagehide',()=>{if(playing)toggle()});
tune(0);
draw();
