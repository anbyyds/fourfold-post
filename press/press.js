const canvas=$('canvas'), ctx=canvas.getContext('2d');
const palettes=[
  ['辣椒红','#ff4822','#ff99cf',0],
  ['苏打蓝','#2272ff','#e1ff48',214],
  ['青柠绿','#94dc42','#fff7da',80],
  ['泡泡粉','#ff70be','#a0e8ff',310],
  ['黑白','#494744','#fff6e3',null]
];
const ideas=[
  ['拒绝内耗','GOOD MOOD ONLY!'],['今天早退','OUT OF OFFICE'],['有猫撑腰','FEAR LESS, PURR MORE'],
  ['灵感出逃','GONE FISHING'],['不想早起','FIVE MORE MINUTES'],['尽管去玩','STAY CURIOUS!']
];
let palette=0, idea=0;
const cat=new Image();
function fill(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function text(value,x,y,size,color,maxWidth,weight=900) {
  ctx.fillStyle=color;
  ctx.font=weight+' '+size+'px Arial, "Noto Sans CJK SC", sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='alphabetic';
  const bounds=ctx.measureText(value);
  y+=(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2;
  ctx.fillText(value,x,y,maxWidth);
}
function print(){
  if(!cat.naturalWidth)return;
  const [,ink,paper,hue]=palettes[palette];
  const headline=$('#headline').value, line=$('#line').value;
  canvas.setAttribute('aria-label',headline+' '+line);
  fill('#161313',0,0,1200,1500);
  fill(paper,14,14,1172,1472);
  text('CAT   ✷   PRESS',207,76,43,'#151310',330);
  text('FREE SPIRIT CLUB',938,76,40,'#151310',450);
  fill('#161313',14,130,1172,13);
  ctx.save();
  ctx.filter=hue===null?'grayscale(1)':'hue-rotate('+hue+'deg)';
  ctx.drawImage(cat,0,140,cat.width,635,14,143,1172,895);
  ctx.restore();
  fill('#161313',14,1038,1172,13);
  const size=Math.min(214,1090/Math.max(1,Array.from(headline).length));
  text(headline,600,1185,size,'#131111',1100,1000);
  fill('#161313',14,1323,1172,163);
  text(line,600,1409,80,paper,940);
  text('✸',81,1409,80,ink,90);
  text('✸',1119,1409,80,ink,90);
}
function choose(i) {
  palette=i;
  $$('#palette button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  print();
}
palettes.forEach(([name,ink,paper],i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',name);
  b.style.background='linear-gradient(135deg,'+ink+' 50%,'+paper+' 50%)';
  b.onclick=()=>choose(i);
  $('#palette').append(b);
});
$$('input').forEach(input=>input.oninput=print);
$('#roll').onclick=()=>{
  idea=(idea+1+Math.floor(Math.random()*(ideas.length-1)))%ideas.length;
  [$('#headline').value,$('#line').value]=ideas[idea];
  choose((palette+1+Math.floor(Math.random()*(palettes.length-1)))%palettes.length);
};
$('#save').onclick=()=>{
  const link=document.createElement('a');
  link.download='CAT-PRESS.png';
  link.href=canvas.toDataURL('image/png');
  link.click();
};
cat.onload=()=>{print();$('#save').disabled=false};
$('#save').disabled=true;
cat.src=catArtwork;
choose(0);
