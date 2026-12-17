const cards = [...document.querySelectorAll('.rack a')];
const note = document.querySelector('#note');
const detail = document.querySelector('#detail');
const key = 'fourfold.visits';
let visits = new Set();
function update() {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    for (const card of cards) if (ids.includes(card.dataset.site)) visits.add(card.dataset.site);
  } catch {}
  document.querySelector('#count').textContent = visits.size + ' / 4';
}
window.addEventListener('pageshow', update);
window.addEventListener('storage', update);
for (const card of cards) card.addEventListener('click', () => {
  visits.add(card.dataset.site);
  try { localStorage.setItem(key, JSON.stringify([...visits])); } catch {}
  update();
});
document.querySelector('#random').onclick = () => {
  const fresh = cards.filter(card => !visits.has(card.dataset.site));
  const options = fresh.length ? fresh : cards;
  options[Math.floor(Math.random()*options.length)].click();
};
function show(title, html) {
  note.querySelector('h2').textContent = title;
  detail.innerHTML = html;
  note.showModal();
}
document.querySelector('#about').onclick = () => show('关于四方邮局',
  '这里有四枚邮票，通往四个小网站。去海边读信，在太空里听歌，到森林里专注片刻，或给自己印一张海报。<p>每次到访都会在这台设备上留下一枚邮戳。「随机出发」会优先带你去没到过的地方。</p>祝旅途愉快！');
document.querySelector('#album').onclick = () => {
  show('我的集邮册', cards.map(card => {
    const done = visits.has(card.dataset.site);
    return '<a href="'+card.href+'" class="'+(done?'':'missing')+'"><img alt="" src="'+card.querySelector('img').src+'">'+card.getAttribute('aria-label').replace('，',' · ')+'<span>'+(done?'已收集':'未到访')+'</span></a>';
  }).join('') + (visits.size === 4 ? `<form id="souvenir">
    <label>四站集齐！为纪念票署个名<input aria-label="纪念票署名" maxlength="14" placeholder="无名旅人"></label>
    <button>下载纪念票</button></form>` : ''));
  if (visits.size === 4) document.querySelector('#souvenir').onsubmit = saveTicket;
  detail.querySelectorAll('a').forEach((link,i) => link.onclick = e => {e.preventDefault();note.close();cards[i].click()});
};
note.addEventListener('click', e => { if (e.target === note && !note.matches(':hover')) note.close() });

function saveTicket(event) {
  event.preventDefault();
  const name = event.target.querySelector('input').value.trim() || '无名旅人';
  const ticket = document.createElement('canvas');
  ticket.width = 1600;
  ticket.height = 800;
  const pen = ticket.getContext('2d');
  const ink = '#1e2a3b', red = '#ca4132', blue = '#355782';
  pen.fillStyle = '#f9f5e9';
  pen.fillRect(0,0,1600,800);
  for (let x=-60; x<1620; x+=64) {
    pen.fillStyle = x%128===4 ? red : blue;
    for (const y of [0,776]) {
      pen.beginPath();
      pen.moveTo(x,y);pen.lineTo(x+44,y);pen.lineTo(x+26,y+24);pen.lineTo(x-18,y+24);
      pen.fill();
    }
  }
  const label=(value,x,y,font,color=ink,max=1020)=>{
    pen.font=font;
    pen.fillStyle=color;
    pen.fillText(value,x,y,max);
  };
  label('Fourfold Post',80,130,'italic bold 61px Georgia',red);
  label('四 方 邮 局   /   全 程 纪 念 票',80,211,'bold 37px serif');
  label(name,80,430,'bold 130px serif');
  label('潮汐来信    ·    星际电台    ·    山野时光    ·    怪猫印社',80,562,'34px serif');
  pen.strokeStyle=ink;
  pen.lineWidth=2;
  pen.setLineDash([12,12]);
  pen.beginPath();pen.moveTo(1150,24);pen.lineTo(1150,776);
  pen.moveTo(80,625);pen.lineTo(1080,625);pen.stroke();
  label('FIRST CLASS    /    4 OF 4',80,711,'32px monospace');
  label(new Date().toLocaleDateString('zh-CN'),835,711,'32px monospace');
  pen.translate(1375,400);
  pen.rotate(-.17);
  pen.setLineDash([]);
  pen.lineWidth=6;
  pen.strokeStyle=red;
  for (const radius of [160,175]) {
    pen.beginPath();pen.arc(0,0,radius,0,Math.PI*2);pen.stroke();
  }
  pen.textAlign='center';
  label('AIR MAIL',0,-76,'bold 31px monospace',red);
  label('✈',0,55,'144px sans-serif',red);
  label('四 方 留 念',0,111,'bold 25px serif',red);
  const link=document.createElement('a');
  link.href=ticket.toDataURL('image/png');
  link.download='Fourfold-Post.png';
  link.click();
}
