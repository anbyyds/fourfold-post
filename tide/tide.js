const letters = [
  ['14:20', '开往夏天的列车', '火车拐过最后一道弯，整片海突然闯进车窗。邻座的小孩指着海面说，有人把星星撒在了水里。', '我买了一张坐到终点的车票。售票员说右边的座位能看见海，特意替我换了一张。\n\n下车的时候，我发现半边胳膊都晒红了。那扇窗，我一路都没舍得关。', '海岸边的红色列车', '90%'],
  ['18:36', '日落收藏家', '最后一个冲浪的人抱着板走上沙滩。他在沙上留下一串脚印，潮水替他擦掉了一半。', '今天我试着记住日落的颜色。最初是橘子汽水，后来像冰箱里剖开的桃子，再一眨眼，天已经暗了。\n\n我写了几个词，又划掉了。下次还是一起看吧。', '粉色晚霞下走过沙滩的冲浪者', '85%'],
  ['19:48', '灯亮的时候', '海风把白天的喧闹一层层吹远。岬角的灯亮了，远处传来一声轮船的汽笛，像是回应。', '我站在码头数了很久。每隔几秒，灯光就会扫过我脚下的石阶。\n\n在一片漆黑里，知道有一束光会准时回来，原来是这样让人安心的事。晚安。', '夜色中发光的灯塔', '93%']
];
let current = 0;
function select(index) {
  current = (index + letters.length) % letters.length;
  const [time, title, lead, body, alt, pos] = letters[current];
  $('time').textContent = time;
  $('article h2').textContent = $('dialog h2').textContent = title;
  $('article p').textContent = lead;
  $('dialog p').textContent = '见字如面，\n\n' + lead + '\n\n' + body;
  const photo = new Image();
  photo.src = current + '.webp';
  photo.alt = alt;
  photo.style.setProperty('--pos',pos);
  $('figure').replaceChildren(photo);
  $$('nav button').forEach((button, i) => button.setAttribute('aria-pressed',i===current));
}
$$('nav button').forEach((button, i) => button.onclick = () => select(i));
$('#read').onclick = () => $('dialog').showModal();
document.addEventListener('keydown', e => {
  if (!$('dialog').open && ['ArrowLeft','ArrowRight'].includes(e.key)) select(current + (e.key==='ArrowLeft'?-1:1));
});
let start;
$('figure').ontouchstart = e => start=e.touches[0].clientX;
$('figure').ontouchend = e => {
  const delta = start-e.changedTouches[0].clientX;
  if (Math.abs(delta)>45) select(current+Math.sign(delta));
};
select(0);
