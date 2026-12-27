import * as D from './data.js';
import * as A from './art.js';

const $ = id => document.getElementById(id);
const canvas = $('game-canvas');
const ctx = canvas.getContext('2d');
const titleCanvas = $('title-bg');
const titleCtx = titleCanvas?.getContext('2d');
const heroCanvas = $('title-hero-canvas');
const heroCtx = heroCanvas?.getContext('2d');

const run = {
  active:false, paused:false, modal:false, floor:1, room:null, rooms:new Map(),
  player:null, enemies:[], bullets:[], playerBullets:[], effects:[], texts:[],
  pickups:[], telegraphs:[], relicIds:['demonMark'], gifts:[], souls:0,
  xp:0, level:1, xpNeed:D.xpForLevel(1), parries:0, rage:0, rageTimer:0,
  stats:null, attackCd:0, dashCd:0, skillCd:0, kills:0, time:0, keys:{}, pointer:{x:D.CENTER.x,y:D.CENTER.y,down:false}
};

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [canvas,titleCanvas,heroCanvas]) if (c) { c.width = c.clientWidth*dpr; c.height = c.clientHeight*dpr; }
  ctx.setTransform(canvas.width/D.WORLD.w,0,0,canvas.height/D.WORLD.h,0,0);
  if(titleCtx){ titleCtx.setTransform(titleCanvas.width/D.WORLD.w,0,0,titleCanvas.height/D.WORLD.h,0,0); }
  if(heroCtx){ heroCtx.setTransform(heroCanvas.width/D.WORLD.w,0,0,heroCanvas.height/D.WORLD.h,0,0); }
}

function rand(a,b){ return a+(b-a)*Math.random(); }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function dist(a,b){ return Math.hypot(a.x-b.x,a.y-b.y); }
function angle(a,b){ return Math.atan2(b.y-a.y,b.x-a.x); }

function makeRoom(x=0,y=0,type='fight') {
  const neighbors={n:false,s:false,w:false,e:false};
  return {x,y,type,cleared:type==='safe',neighbors,objects:[],key:(rx,ry)=>`${rx},${ry}`};
}

function updateNeighbors() {
  for (const r of run.rooms.values()) {
    r.neighbors.n=run.rooms.has(r.key(r.x,r.y-1)); r.neighbors.s=run.rooms.has(r.key(r.x,r.y+1));
    r.neighbors.w=run.rooms.has(r.key(r.x-1,r.y)); r.neighbors.e=run.rooms.has(r.key(r.x+1,r.y));
  }
}

function generateFloor() {
  run.rooms.clear();
  const start=makeRoom(0,0,'fight'); run.rooms.set('0,0',start); run.room=start;
  const layout=[['1,0','chest'],['1,1','shop'],['2,1','fight'],['2,2','boss']];
  for (const [key,type] of layout) { const [x,y]=key.split(',').map(Number); run.rooms.set(key,makeRoom(x,y,type)); }
  updateNeighbors();
  run.room=start;
  spawnRoom();
}

function spawnRoom() {
  run.enemies=[]; run.bullets=[]; run.playerBullets=[]; run.pickups=[]; run.telegraphs=[];
  run.room.cleared=false;
  if(run.room.type==='boss') {
    const bossId=D.FLOORS[(run.floor-1)%5].boss; const def=D.BOSSES[bossId];
    run.enemies=[{...def,id:bossId,kind:'boss',boss:true,x:D.CENTER.x,y:D.CENTER.y,hp:def.hp*run.floor,r:def.r,maxHp:def.hp*run.floor,dmg:def.contact,speed:def.speed,phase:1,cd:1.2,color:def.color,angle:0,time:0}];
    $('boss-bar').classList.remove('hidden'); $('boss-name').textContent=def.name;
  } else if(run.room.type==='fight') {
    const theme=D.floorTheme(run.floor), count=4+run.floor;
    for(let i=0;i<count;i++){ const id=theme.enemyPool[i%theme.enemyPool.length]; const def=D.ENEMY_TYPES[id];
      const a=rand(0,D.TAU),rad=rand(180,360); run.enemies.push({...def,id,type:id,kind:'enemy',x:D.CENTER.x+Math.cos(a)*rad,y:D.CENTER.y+Math.sin(a)*rad,hp:def.hp*(1+(run.floor-1)*.12),maxHp:def.hp*(1+(run.floor-1)*.12),cd:rand(.5,2),time:rand(0,3),angle:0});
    }
  } else if(run.room.type==='chest') {
    run.room.objects=[{kind:'chest',x:D.CENTER.x,y:D.CENTER.y,opened:false}]; run.room.cleared=true;
  } else if(run.room.type==='shop') {
    run.room.objects=[{kind:'shopcat',x:D.CENTER.x,y:D.CENTER.y}]; run.room.cleared=true;
  }
}

function startRun() {
  run.active=true; run.paused=false; run.modal=false; run.floor=1; run.souls=0; run.xp=0; run.level=1;
  run.xpNeed=D.xpForLevel(1); run.relicIds=['demonMark']; run.gifts=[]; run.parries=0; run.rage=0; run.rageTimer=0; run.kills=0;
  run.stats=D.computeStats('kano',run.relicIds,[]);
  run.player={x:D.CENTER.x,y:D.CENTER.y,hp:run.stats.maxHp,maxHp:run.stats.maxHp,angle:0,inv:0,attack:0,swing:0};
  generateFloor();
  $('title-screen').classList.remove('is-active'); $('game-screen').classList.add('is-active'); closeModal();
  updateHUD();
}

function closeModal(){ $('modal').classList.add('hidden'); run.modal=false; }
function openModal(html){ $('modal-card').innerHTML=html; $('modal').classList.remove('hidden'); run.modal=true; run.paused=true; }

function showCharacterSelect(){
  const cards=D.CHARACTERS.map(c=>`<button class="choice-card ${c.available?'':'locked'}" data-char="${c.id}" ${c.available?'':'disabled'}><b>${c.kanji}</b><strong>${c.name}</strong><small>${c.title}</small></button>`).join('');
  openModal(`<div class="modal-title"><small>ВЫБОР ГЕРОЯ</small><h2>КАНО · ДЕМОН-КРЮК</h2></div><div class="choice-grid">${cards}</div>`);
  document.querySelectorAll('.choice-card[data-char="kano"]').forEach(b=>b.onclick=()=>{closeModal();run.paused=false;startRun();});
}

function showCodex(){
  const relics=D.RELICS.slice(0,12).map(r=>`<div class="codex-item"><b>${r.kanji}</b><div><strong>${r.name}</strong><small>${r.desc}</small></div></div>`).join('');
  openModal(`<div class="modal-title"><small>КОДЕКС БИЛДОВ</small><h2>56 реликвий · 28 синергий</h2></div><div class="codex-list">${relics}</div><button class="modal-close">НАЗАД</button>`); document.querySelector('.modal-close').onclick=closeModal;
}
function showHowTo(){ openModal(`<div class="modal-title"><small>УПРАВЛЕНИЕ</small><h2>Легенда Крюка</h2></div><div class="howto"><p><b>WASD / джойстик</b> — движение</p><p><b>Мышь / ЛКМ</b> — атака крюком</p><p><b>Space</b> — рывок</p><p><b>Q</b> — цепной крюк</p><p><b>Крюком бейте по снарядам</b> — это успешно парирует их во врагов. 4 парирования дают ярость.</p></div><button class="modal-close">ПОНЯТНО</button>`); document.querySelector('.modal-close').onclick=closeModal; }

function pauseGame(){ if(!run.active||run.modal)return; openModal(`<div class="modal-title"><small>ПАУЗА</small><h2>Бездна ждёт</h2></div><button class="modal-close" id="resume">ПРОДОЛЖИТЬ</button><button class="modal-close" id="quit">ВЫЙТИ В МЕНЮ</button>`); $('resume').onclick=closeModal; $('quit').onclick=()=>{closeModal();run.active=false;$('game-screen').classList.remove('is-active');$('title-screen').classList.add('is-active');}; }

$('btn-start')?.addEventListener('click',showCharacterSelect);
$('btn-codex')?.addEventListener('click',showCodex);
$('btn-howto')?.addEventListener('click',showHowTo);
$('btn-pause')?.addEventListener('click',pauseGame);
$('btn-build')?.addEventListener('click',()=>showBuild());
$('btn-dash')?.addEventListener('click',dash);
$('btn-skill')?.addEventListener('click',hookSkill);

function showBuild(){
  const relics=run.relicIds.map(id=>D.RELIC_BY_ID[id]).filter(Boolean).map(r=>`<div class="codex-item"><b>${r.kanji}</b><div><strong>${r.name}</strong><small>${r.desc}</small></div></div>`).join('');
  openModal(`<div class="modal-title"><small>ТЕКУЩИЙ БИЛД</small><h2>Уровень ${run.level} · Кано</h2></div><div class="codex-list">${relics}</div><button class="modal-close">НАЗАД</button>`); document.querySelector('.modal-close').onclick=closeModal;
}

function damageEnemy(e, amount) {
  if (!e || e.hp <= 0) return;
  e.hp -= amount;
  e.flash = .14;
  run.texts.push({x:e.x,y:e.y-e.r,text:Math.round(amount),life:.7,color:'#fff1d6'});
  if (run.rageTimer>0 && run.stats.lifesteal) {
    run.player.hp=Math.min(run.player.maxHp,run.player.hp+amount*run.stats.lifesteal);
  }
  if (e.hp<=0) {
    run.kills++; run.souls += e.souls||D.randi(2,5); run.xp += e.xp||5;
    run.pickups.push({x:e.x,y:e.y,r:7,life:12});
    if(run.stats.burnExplode) run.effects.push({x:e.x,y:e.y,r:run.stats.explodeRadius,life:.35,max:.35});
    run.enemies=run.enemies.filter(v=>v!==e);
    gainXP();
  }
}

function gainXP() {
  while(run.xp>=run.xpNeed) {
    run.xp-=run.xpNeed; run.level++; run.xpNeed=D.xpForLevel(run.level); showRewards();
  }
}

function showRewards() {
  const gifts=[...D.GIFTS].sort(()=>Math.random-.5).slice(0,3);
  const cards=gifts.map(g=>`<button class="choice-card reward" data-gift="${g.id}"><b>${g.kanji||'✦'}</b><strong>${g.name}</strong><small>${g.desc}</small></button>`).join('');
  openModal(`<div class="modal-title"><small>НОВЫЙ УРОВЕНЬ · ${run.level}</small><h2>Выбери дар Бездны</h2></div><div class="choice-grid">${cards}</div>`);
  document.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{const id=b.dataset.gift;const old=run.gifts.find(g=>g.id===id);if(old)old.stacks++;else run.gifts.push({id,stacks:1});run.stats=D.computeStats('kano',run.relicIds,run.gifts);closeModal();run.paused=false;});
}

function attack() {
  if(!run.player||run.attackCd>0||run.paused||run.modal)return;
  const p=run.player, ang=p.angle;
  p.swing=.22; p.attack=.15;
  const rage=run.rageTimer>0;
  run.attackCd=(1/run.stats.rate)*(rage?.77:1);
  for(const b of [...run.enemies]) {
    const d=Math.abs(D.angDiff(ang,Math.atan2(b.y-p.y,b.x-p.x)));
    if(dist(p,b)<=run.stats.range+b.r && d<run.stats.arc*.5) damageEnemy(b,run.stats.damage*(rage?1.25:1)*(Math.random()<run.stats.crit?run.stats.critMult:1));
  }
}

function dash() {
  if(!run.active||run.paused||run.modal||run.dashCd>0)return;
  const p=run.player;
  let dx=(run.keys.d||run.keys.arrowright?1:0)-(run.keys.a||run.keys.arrowleft?1:0);
  let dy=(run.keys.s||run.keys.arrowdown?1:0)-(run.keys.w||run.keys.arrowup?1:0);
  if(!dx&&!dy){dx=Math.cos(p.angle);dy=Math.sin(p.angle);} 
  const l=Math.hypot(dx,dy)||1; dx/=l;dy/=l;
  p.x=clamp(p.x+dx*150,D.ARENA.x1,D.ARENA.x2);p.y=clamp(p.y+dy*150,D.ARENA.y1,D.ARENA.y2);
  run.dashCd=run.stats.dashCd; run.effects.push({x:p.x,y:p.y,r:80,life:.25,max:.25,color:'#78dcff'});
}

function hookSkill() {
  if(!run.active||run.paused||run.modal||run.skillCd>0)return;
  const p=run.player, target=[...run.enemies].sort((a,b)=>dist(p,a)-dist(p,b))[0];
  if(!target)return;
  run.skillCd=run.stats.activeCd;
  const a=angle(p,target); p.angle=a;
  p.x=clamp(target.x-Math.cos(a)*Math.max(50,target.r+20),D.ARENA.x1,D.ARENA.x2);
  p.y=clamp(target.y-Math.sin(a)*Math.max(50,target.r+20),D.ARENA.y1,D.ARENA.y2);
  damageEnemy(target,run.stats.damage*1.8);
  for(const b of [...run.bullets]) if(dist(target,b)<150) parryBullet(b);
  run.effects.push({x:p.x,y:p.y,r:110,life:.35,max:.35,color:'#ff4d6a'});
}

function parryBullet(b) {
  if(!b||b.parried)return;
  b.parried=true; b.kind='reflected'; b.vx=-b.vx*run.stats.parryReflectMult; b.vy=-b.vy*run.stats.parryReflectMult;
  run.parries++; if(run.parries>=4){run.parries=0;run.rageTimer=run.stats.rageDuration;run.texts.push({x:run.player.x,y:run.player.y-50,text:'ДЕМОНИЧЕСКАЯ ЯРОСТЬ',life:1.4,color:'#ff4d6a'});} 
}

function addEnemyBullet(e, count=1, spread=0) {
  for(let i=0;i<count;i++){
    const a=angle(e,run.player)+(i-(count-1)/2)*spread;
    run.bullets.push({x:e.x,y:e.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:8,life:5,color:e.color||'#ff4d7a'});
  }
}

function update(dt) {
  if(!run.active||run.paused||run.modal)return;
  run.time+=dt; run.attackCd=Math.max(0,run.attackCd-dt); run.dashCd=Math.max(0,run.dashCd-dt); run.skillCd=Math.max(0,run.skillCd-dt); run.rageTimer=Math.max(0,run.rageTimer-dt);
  const p=run.player; p.inv=Math.max(0,p.inv-dt);p.attack=Math.max(0,p.attack-dt);p.swing=Math.max(0,p.swing-dt);
  let dx=(run.keys.d||run.keys.arrowright?1:0)-(run.keys.a||run.keys.arrowleft?1:0);
  let dy=(run.keys.s||run.keys.arrowdown?1:0)-(run.keys.w||run.keys.arrowup?1:0);
  if(Math.hypot(dx,dy)>0){const l=Math.hypot(dx,dy);dx/=l;dy/=l;p.x=clamp(p.x+dx*run.stats.speed*dt,D.ARENA.x1,D.ARENA.x2);p.y=clamp(p.y+dy*run.stats.speed*dt,D.ARENA.y1,D.ARENA.y2);}
  p.angle=Math.atan2(run.pointer.y-p.y,run.pointer.x-p.x);
  if(run.pointer.down&&!run.modal)attack();

  for(const e of [...run.enemies]){
    e.time=(e.time||0)+dt;e.flash=Math.max(0,(e.flash||0)-dt);e.cd=(e.cd||1)-dt;
    const a=angle(e,p); e.angle=a;
    if(e.boss){
      if(e.cd<=0){e.cd=1.5+Math.random();const pattern=D.BOSSES[e.id].pattern[Math.floor(run.time/2)%D.BOSSES[e.id].pattern.length];if(pattern==='rings'||pattern==='spiral'||pattern==='souls')addEnemyBullet(e,10,.38);else if(pattern==='fan'||pattern==='feathers'||pattern==='cross')addEnemyBullet(e,5,.22);else addEnemyBullet(e,3,.18);}
      if(dist(e,p)>170)e.x+=Math.cos(a)*e.speed*dt;e.y+=Math.sin(a)*e.speed*dt;
    }else{
      const behavior=e.behavior||'chase';
      if(behavior==='shooter'||behavior==='radial'||behavior==='weaver'){
        if(dist(e,p)>250)e.x+=Math.cos(a)*e.speed*dt;e.y+=Math.sin(a)*e.speed*dt;
        if(dist(e,p)<220&&e.cd<=0){e.cd=behavior==='radial'?2.2:1.5;addEnemyBullet(e,behavior==='radial'?6:1,behavior==='radial'?.38:0);} 
      }else{e.x+=Math.cos(a)*e.speed*dt;e.y+=Math.sin(a)*e.speed*dt;}
      if(behavior==='dive'&&dist(e,p)<140&&e.cd<=0)e.cd=2;
      if(behavior==='charger'&&dist(e,p)<280&&e.cd<=0){e.cd=2.5;e.x+=Math.cos(a)*180;e.y+=Math.sin(a)*180;}
    }
    if(dist(e,p)<e.r+p.r*.7&&p.inv<=0){hurtPlayer(e.dmg||e.contact||2);}
  }

  for(const b of [...run.bullets]){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    if(b.kind==='reflected')for(const e of run.enemies)if(dist(e,b)<e.r+b.r){damageEnemy(e,run.stats.damage*.9);b.life=0;break;}
    else if(dist(p,b)<p.r*0.7+b.r){hurtPlayer(1);b.life=0;}
    if(b.life<=0||b.x<D.PLAY.x||b.x>D.PLAY.x+D.PLAY.w||b.y<D.PLAY.y||b.y>D.PLAY.y+D.PLAY.h)run.bullets=run.bullets.filter(v=>v!==b);
  }
  for(const x of [...run.pickups]){x.life-=dt;if(dist(p,x)<run.stats.pickupRadius){run.souls+=1;run.pickups=run.pickups.filter(v=>v!==x);}else if(x.life<=0)run.pickups=run.pickups.filter(v=>v!==x);}
  for(const f of [...run.effects]){f.life-=dt;if(f.life<=0)run.effects=run.effects.filter(v=>v!==f);} 
  for(const t of [...run.texts]){t.life-=dt;t.y-=20*dt;if(t.life<=0)run.texts=run.texts.filter(v=>v!==t);} 

  if(run.room.type==='fight'&&run.enemies.length===0&&!run.room.cleared){run.room.cleared=true;$('room-status').textContent='Очищено';spawnRoomReward();}
  if(run.room.type==='boss'&&run.enemies.length===0&&!run.room.cleared){run.room.cleared=true;$('boss-bar').classList.add('hidden');advanceFloor();}
  updateHUD();
}

function hurtPlayer(dmg){const p=run.player;if(p.inv>0)return;p.inv=.7;const actual=Math.max(1,dmg*(1-run.stats.armor));p.hp-=actual;$('hurt-vignette').classList.add('flash');setTimeout(()=>$('hurt-vignette').classList.remove('flash'),120);if(p.hp<=0){p.hp=0;gameOver();}}

function gameOver(){run.active=false;openModal(`<div class="modal-title"><small>ПОБЕГ НЕ УДАЛСЯ</small><h2>Кано поглощён Бездной</h2></div><p>Круг ${run.floor} · Уровень ${run.level} · ${run.kills} врагов</p><button class="modal-close" id="retry">ПОВТОРИТЬ ЗАБЕГ</button>`);$('retry').onclick=()=>{closeModal();run.active=false;startRun();};}

function spawnRoomReward(){run.souls+=10;run.room.objects=[{kind:'chest',x:D.CENTER.x,y:D.CENTER.y,opened:false}];}
function advanceFloor(){run.floor++;if(run.floor>5){run.floor=6;victory();return;}generateFloor();}
function victory(){run.active=false;openModal(`<div class="modal-title"><small>ПУТЬ ЗАКОНЧЕН</small><h2>Идзанами побеждена</h2></div><p>Кано прорвал трон Бездны.</p><button class="modal-close" id="retry-win">НОВЫЙ ЗАБЕГ</button>`);$('retry-win').onclick=()=>{closeModal();startRun();};}

function updateHUD(){
  const p=run.player;if(!p)return;
  $('hp-text').textContent=`${Math.ceil(p.hp)} / ${p.maxHp}`;
  $('hearts').innerHTML=Array.from({length:Math.max(1,Math.ceil(p.maxHp/2))},(_,i)=>`<i class="${i*2<p.hp?'full':''}">◆</i>`).join('');
  $('level-label').textContent=`Ур. ${run.level}`;$('xp-fill').style.width=`${100*run.xp/run.xpNeed}%`;$('xp-text').textContent=`${run.xp} / ${run.xpNeed}`;
  $('souls-count').textContent=run.souls;$('floor-roman').textContent=`КРУГ ${D.ROMAN[run.floor]||run.floor}`;$('floor-name').textContent=D.floorTheme(run.floor).name;$('room-status').textContent=run.room?.cleared?'Очищено':'Бой';
  $('parry-count').textContent=`${run.parries} / 4`;document.querySelectorAll('#parry-pips i').forEach((x,i)=>x.classList.toggle('full',i<run.parries));
  $('rage-fill').style.width=`${run.rageTimer?100*run.rageTimer/run.stats.rageDuration:0}%`;$('rage-track').classList.toggle('active',run.rageTimer>0);$('rage-vignette').classList.toggle('active',run.rageTimer>0);
  $('dash-cd').textContent=run.dashCd>0?run.dashCd.toFixed(1):'';$('skill-cd').textContent=run.skillCd>0?run.skillCd.toFixed(1):'';
  const boss=run.enemies.find(e=>e.boss);if(boss){$('boss-fill').style.width=`${100*boss.hp/boss.maxHp}%`;}
  drawMinimap();
}

function drawMinimap(){
  const c=$('minimap');if(!c)return;const m=c.getContext('2d');m.clearRect(0,0,c.width,c.height);const ox=c.width/2,oy=c.height/2;
  for(const r of run.rooms.values()){const x=ox+r.x*32,y=oy+r.y*32;m.fillStyle=r===run.room?'#ff5573':'rgba(180,200,220,.28)';m.fillRect(x-9,y-9,18,18);}
}

function render(t=0){
  if(!run.active)return;
  ctx.clearRect(0,0,D.WORLD.w,D.WORLD.h);
  const theme=D.floorTheme(run.floor);A.drawRoom(ctx,theme,run.room,run,t);
  A.drawObjects(ctx,run,t);A.drawPickups(ctx,run,t);
  for(const e of run.enemies){if(e.boss)A.drawBoss(ctx,e,t,run.player);else A.drawEnemy(ctx,e,t,run.player);}
  A.drawEnemyBullets(ctx,run,t);A.drawPlayerProjectiles(ctx,run,t);
  const p=run.player, moving=!!(run.keys.w||run.keys.a||run.keys.s||run.keys.d||run.keys.arrowup||run.keys.arrowleft||run.keys.arrowdown||run.keys.arrowright);
  A.drawKanoChibi(ctx,p.x,p.y,t,{aim:p.angle,moving,rage:run.rageTimer>0,hurt:p.hurt||0,invuln:p.inv,dash:p.dashT>0,swing:p.attack>0});
  for(const f of run.effects){ctx.save();ctx.globalAlpha=f.life/f.max;ctx.strokeStyle=f.color||'#ff6b84';ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1-f.life/f.max),0,D.TAU);ctx.stroke();ctx.restore();}
  ctx.textAlign='center';ctx.font='700 18px sans-serif';for(const x of run.texts){ctx.globalAlpha=Math.min(1,x.life*2);ctx.fillStyle=x.color;ctx.fillText(x.text,x.x,x.y);}ctx.globalAlpha=1;
}

let last=performance.now();function loop(now){const dt=Math.min(.033,(now-last)/1000||0);last=now;update(dt);if(run.active)render(now/1000);requestAnimationFrame(loop);} 

window.addEventListener('resize',resize);resize();
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();run.keys[k]=true;if(k==='escape')pauseGame();if(k==='b')showBuild();if(k===' '){e.preventDefault();dash();}if(k==='q')hookSkill();});
window.addEventListener('keyup',e=>{run.keys[e.key.toLowerCase()]=false;});
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();run.pointer.x=(e.clientX-r.left)/r.width*D.WORLD.w;run.pointer.y=(e.clientY-r.top)/r.height*D.WORLD.h;});
canvas.addEventListener('mousedown',()=>run.pointer.down=true);window.addEventListener('mouseup',()=>run.pointer.down=false);
canvas.addEventListener('touchstart',e=>{e.preventDefault();const t=e.touches[0],r=canvas.getBoundingClientRect();run.pointer.x=(t.clientX-r.left)/r.width*D.WORLD.w;run.pointer.y=(t.clientY-r.top)/r.height*D.WORLD.h;run.pointer.down=true;},{passive:false});
canvas.addEventListener('touchmove',e=>{const t=e.touches[0],r=canvas.getBoundingClientRect();run.pointer.x=(t.clientX-r.left)/r.width*D.WORLD.w;run.pointer.y=(t.clientY-r.top)/r.height*D.WORLD.h;},{passive:true});
canvas.addEventListener('touchend',()=>run.pointer.down=false);
const knob=$('joystick-knob'),joy=$('joystick');let joyCenter=null;
joy?.addEventListener('touchstart',e=>{const r=joy.getBoundingClientRect();joyCenter={x:r.left+r.width/2,y:r.top+r.height/2};},{passive:true});
joy?.addEventListener('touchmove',e=>{if(!joyCenter)return;const t=e.touches[0],dx=t.clientX-joyCenter.x,dy=t.clientY-joyCenter.y,l=Math.hypot(dx,dy)||1,max=38,sc=Math.min(max,l)/l;if(knob)knob.style.transform=`translate(${dx*sc}px,${dy*sc}px)`;run.keys.a=dx/l<-.35;run.keys.d=dx/l>.35;run.keys.w=dy/l<-.35;run.keys.s=dy/l>.35;},{passive:true});
joy?.addEventListener('touchend',()=>{if(knob)knob.style.transform='';run.keys.a=run.keys.d=run.keys.w=run.keys.s=false;joyCenter=null;});

requestAnimationFrame(loop);
