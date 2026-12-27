(()=>{'use strict';
const canvas=document.getElementById('c'),ctx=canvas.getContext('2d');
let W,H,DPR=1; function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const keys={},touch={mx:0,my:0,fx:0,fy:0,shoot:false};
addEventListener('keydown',e=>{keys[e.key.toLower?e.key.toLowerCase():e.key]=true;if(e.key===' '||e.key==='Enter')e.prevent();if(e.key==='r')restart()});
addEventListener('keyup',e=>keys[e.key.toLower?e.key.toLowerCase():e.key]=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function rand(a,b){return a+Math.random()*(b-a)}
let game,player,bullets,enemies,picks,particles,door,popups,roomTitle,shake=0;
function makeRoom(n){
  roomTitle=1.8; enemies=[]; bullets=[]; picks=[]; particles=[]; popups=[];
  door={x:0,y:-185,w:54,h:58,open:false};
  let count=5+n*2;
  if(n===5)count=1;
  for(let i=0;i<count;i++){
    let angle=Math.random()*Math.PI*2,r=rand(140,290); 
    if(n===5)enemies.push({x:0,y:-80,r:44,hp:42+n*3,max:42+n*3,speed:75,type:'boss',shot:0,hit:0,dir:1});
    else enemies.push({x:Math.cos(angle)*r,y:Math.sin(angle)*r,r:rand(18,24),hp:2+n*.7,max:2+n*.7,speed:rand(42,62)+n*4,type:Math.random()<.25?'spitter':'walker',shot:rand(.5,2),hit:0});
  }
}
function restart(){game='play';player={x:0,y:80,r:20,hp:6,max:6,speed:190,shot:0,inv:0,rate:.35,damage:1,coins:0,charge:0};makeRoom(1)}restart();
function addBullet(x,y,vx,vy,from,damage=1){bullets.push({x,y,vx,vy,r:from==='player'?7:6,life:3,from,damage})}
function hurt(e,d){e.hit=.12;e.hp-=d;if(e.hp<=0){for(let i=0;i<12;i++)particles.push({x:e.x,y:e.y,vx:rand(-120,120),vy:rand(-120,120),life:rand(.3,.8),color:e.type==='boss'?'#ee5577':'#8c2d42'});popups.push({x:e.x,y:e.y,text:'-'+d,life:.65})}}
function update(dt){
 if(game==='menu'||game==='over'||game==='win')return;
 const scale=Math.min(W,H)/720,world=scale;
 player.shot-=dt;player.inv-=dt;roomTitle-=dt;
 let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+touch.mx;
 let my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+touch.my;
 let ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 player.x+=mx*player.speed*dt;player.y+=my*player.speed*dt;
 let bx=0;let by=0;
 bx=(keys.arrowright?1:0)-(keys.arrowleft?1:0)+touch.fx;by=(keys.arrowdown?1:0)-(keys.arrowup?1:0)+touch.fy;
 if(touch.shoot){bx=touch.fx;by=touch.fy}
 let bl=Math.hypot(bx,by);if(bl>.2&&player.shot<=0){bx/=bl;by/=bl;addBullet(player.x,player.y,bx*330,by*330,'player',player.damage);player.shot=player.rate}
 let limX=Math.min(W,H)*.43/scale,limY=Math.min(W,H)*.36/scale;
 player.x=Math.max(-limX+25,Math.min(limX-25,player.x));player.y=Math.max(-limY+25,Math.min(limY-25,player.y));
 let closed=enemies.length>0;
 if(closed){door.open=false}else door.open=true;
 for(let i=bullets.length-1;i>=0;i--) {let b=bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0||Math.abs(b.x)>limX+30||Math.abs(b.y)>limY+30){bullets.splice(i,1);continue} if(b.from==='player'){for(let j=enemies.length-1;j>=0;j--){let e=enemies[j];if(Math.hypot(b.x-e.x,b.y-e.y)<b.r+e.r){hurt(e,b.damage);bullets.splice(i,1);if(e.hp<=0)enemies.splice(j,1);break}}}else if(player.inv<=0&&Math.hypot(b.x-player.x,b.y-player.y)<b.r+player.r){player.hp--;player.inv=1;shake=8;popups.push({x:player.x,y:player.y-20,text:'!',life:.6});bullets.splice(i,1)}}
 for(let i=enemies.length-1;i>=0;i--){let e=enemies[i];e.hit-=dt;e.shot-=dt;if(e.type==='walker'||e.type==='boss'){let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;if(d<e.r+player.r&&player.inv<=0){player.hp--;player.inv=1;shake=8}}else{let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;if(d>180){e.x+=dx/d*e.speed*.7*dt;e.y+=dy/d*e.speed*.7*dt}if(e.shot<=0){e.shot=rand(1.2,2);for(let k=-1;k<=1;k++){let a=Math.atan2(dy,dx)+k*.16;addBullet(e.x,e.y,Math.cos(a)*150,Math.sin(a)*150,'enemy')}}}
 if(e.type==='boss'){if(e.shot<=0){e.shot=1.5;for(let k=0;k<12;k++){let a=k*Math.PI*2/12;addBullet(e.x,e.y,Math.cos(a)*180,Math.sin(a)*180,'enemy',1)}}if(Math.random()<.012)e.dir*=-1}
 if(player.inv<=0&&Math.hypot(player.x-e.x,player.y-e.y)<player.r+e.r){player.hp--;player.inv=1;shake=8}}
 if(player.hp<=0){game='over'}
 if(!enemies.length){door.open=true;if(Math.abs(player.y-door.y)<58&&Math.abs(player.x-door.x)<55){if(roomTitle<=0){if(player.charge>=0){makeRoom(player.charge+1);player.charge++;if(player.charge===5){ // boss room reset handled
 }
 }}}}
 if(picks.length){} if(!enemies.length&&Math.random()<.003&&!picks.length)picks.push({x:rand(-180,180),y:rand(-130,130),kind:Math.random()<.7?'coin':'heart'});
 for(let i=picks.length-1;i>=0;i--){let p=picks[i];if(Math.hypot(player.x-p.x,player.y-p.y)<35){if(p.kind==='coin'){player.coins++;player.damage+=player.coins%3===0?.25:0}else if(player.hp<player.max)player.hp++;picks.splice(i,1)}}
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1)}for(let i=popups.length-1;i>=0;i--){let p=popups[i];p.y-=35*dt;p.life-=dt;if(p.life<=0)popups.splice(i,1)}
 if(shake>0)shake-=dt*30;
}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#09070d';ctx.fillRect(0,0,W,H);
 let s=Math.min(W,H)/720;ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.translate(rand(-shake,shake),rand(-shake,shake));
 // arena
 ctx.fillStyle='#24202a';ctx.beginPath();ctx.ellipse(0,0,355,285,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#514b58';ctx.lineWidth=18;ctx.stroke();
 ctx.fillStyle='#1a171e';ctx.beginPath();ctx.ellipse(0,0,328,258,0,0,Math.PI*2);ctx.fill();
 // floor texture
 ctx.globalAlpha=.12;ctx.fillStyle='#aaa0af';for(let i=-300;i<320;i+=44)for(let j=-230;j<250;j+=44){if(((i+j)/44)&1)ctx.fillRect(i,j,44,44)}ctx.globalAlpha=1;
 // blood stains
 ctx.fillStyle='#311722';for(let i=0;i<18;i++){let x=((i*137)%500)-250,y=((i*83)%380)-190;ctx.beginPath();ctx.ellipse(x,y,rand(5,13),rand(3,8),i,0,Math.PI*2);ctx.fill()}
 // door
 ctx.fillStyle='#08060a';roundRect(-38,-278,76,82,16);ctx.fill();ctx.strokeStyle=door.open?'#b49b70':'#302632';ctx.lineWidth=8;ctx.stroke();ctx.fillStyle=door.open?'#71604a':'#140f17';ctx.fillRect(-23,-270,46,56);
 // pickups
 picks.forEach(p=>{ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle=p.kind==='coin'?'#dcb84b':'#c72d55';ctx.beginPath();ctx.arc(0,0,p.kind==='coin'?9:12,0,Math.PI*2);ctx.fill();ctx.restore()});
 // enemies
 enemies.forEach(e=>{
   ctx.save();ctx.translate(e.x,e.y);
   ctx.scale(e.hit>0?1.12:1,e.hit>0?1.12:1);
   ctx.fillStyle=e.hit>0?'#fff':(e.type==='boss'?'#7a2637':e.type==='spitter'?'#8f9e62':'#8a3d4e');
   ctx.beginPath();ctx.ellipse(0,0,e.r,e.r*.85,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#d9c8be';ctx.beginPath();
   ctx.arc(-e.r*.35,-e.r*.15,e.r*.16,0,Math.PI*2);
   ctx.arc(e.r*.35,-e.r*.15,e.r*.16,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#111';ctx.beginPath();
   ctx.arc(-e.r*.35,-e.r*.15,e.r*.07,0,Math.PI*2);
   ctx.arc(e.r*.35,-e.r*.15,e.r*.07,0,Math.PI*2);ctx.fill();ctx.restore();
   if(e.hp<e.max){ctx.fillStyle='#111';ctx.fillRect(e.x-e.r,e.y-e.r-12,e.r*2,5);ctx.fillStyle='#d65b67';ctx.fillRect(e.x-e.r,e.y-e.r-12,e.r*2*(e.hp/e.max),5)}
 });
 // bullets
 bullets.forEach(b=>{ctx.fillStyle=b.from==='player'?'#b95f86':'#cc5650';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,220,210,.55)';ctx.beginPath();ctx.arc(b.x-b.r*.25,b.y-b.r*.25,b.r*.45,0,Math.PI*2);ctx.fill()});
 // player
 ctx.save();ctx.translate(player.x,player.y);if(player.inv>0&&Math.floor(player.inv*12)%2)ctx.globalAlpha=.35;ctx.fillStyle='#b9b3af';ctx.beginPath();ctx.ellipse(0,9,20,23,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d6cdc4';ctx.beginPath();ctx.arc(0,-10,20,0,Math.PI*2);ctx.fill();ctx.fillStyle='#4a1620';ctx.beginPath();ctx.ellipse(-8,-9,4,7,0,Math.PI*2);ctx.ellipse(8,-9,4,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f1a9a0';ctx.beginPath();ctx.ellipse(0,3,7,4,0,0,Math.PI*2);ctx.fill();ctx.restore();
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,5,5)});ctx.globalAlpha=1;
 popups.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle='#fff';ctx.font='bold 20px Georgia';ctx.textAlign='center';ctx.fillText(p.text,p.x,p.y)});ctx.globalAlpha=1;
 ctx.restore();
 // HUD
 ctx.fillStyle='rgba(8,7,12,.72)';ctx.fillRect(0,0,W,72);ctx.textAlign='left';ctx.font='22px Georgia';ctx.fillStyle='#c7bdb1';ctx.fillText('ROOM '+String(player.charge+1).padStart(2,'0'),24,43);ctx.fillStyle='#a9324d';for(let i=0;i<player.max;i++){ctx.beginPath();ctx.arc(W/2-48+i*24,36,8,0,Math.PI*2);ctx.fill();if(i>=player.hp)ctx.fillStyle='#3a3038'}ctx.fillStyle='#dcb84b';ctx.font='18px Georgia';ctx.textAlign='right';ctx.fillText('◉ '+player.coins,W-24,41);
 if(roomTitle>0&&game==='play'){ctx.textAlign='center';ctx.fillStyle='rgba(5,4,8,.8)';ctx.fillRect(0,H*.42,W,H*.16);ctx.fillStyle='#cfc3b4';ctx.font='bold 26px Georgia';ctx.fillText('КАТАКОМБЫ',W/2,H*.51);ctx.font='13px Georgia';ctx.fillStyle='#8f8791';ctx.fillText('ОСВОБОЖДЕНИЕ',W/2,H*.51+26)}
 if(game==='over'||game==='win'){ctx.fillStyle='rgba(8,6,10,.88)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#bfc1bd';ctx.font='bold 46px Georgia';ctx.fillText(game==='win'?'СПАСЁН':'ПОГИБ',W/2,H*.42);ctx.fillStyle='#8f8791';ctx.font='18px Georgia';ctx.fillText(game==='win'?'Мрак отступил':'Вас поглотили катакомбы',W/2,H*.42+36);ctx.fillStyle='#d7cdbf';ctx.fillRect(W/2-100,H*.58,200,52);ctx.fillStyle='#17131a';ctx.font='bold 16px Georgia';ctx.fillText('ИГРАТЬ СНОВА',W/2,H*.58+33)}
 drawTouch();
}
function drawTouch(){if(!('ontouchstart' in window)&&navigator.maxTouchPoints===0)return;let r=Math.min(70,W*.13),cy=H-r-42;ctx.save();ctx.globalAlpha=.28;ctx.fillStyle='#c9c0b7';ctx.beginPath();ctx.arc(r+30,cy,r,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(W-r-30,cy,r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#0d0b10';ctx.beginPath();ctx.arc(r+30+touch.mx*r*.45,cy+touch.my*r*.45,25,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(W-r-30+touch.fx*r*.45,cy+touch.fy*r*.45,25,0,Math.PI*2);ctx.fill();ctx.restore()}
function loop(t){let dt=Math.min(.033,(t-(loop.last||t))/1000);loop.last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
canvas.addEventListener('pointerdown',e=>{if(game==='over'||game==='win'){let x=e.clientX,y=e.clientY;if(y>H*.58&&y<H*.58+52&&x>W/2-100&&x<W/2+100)restart();return}touchPointer(e,true)});addEventListener('pointermove',touchPointer);addEventListener('pointerup',e=>touchPointer(e,false));
function touchPointer(e,down){let r=Math.min(70,W*.13),cy=H-r-42,cr=r+30;if(down&&game==='play'){if(e.clientX< W*.5){touch.mx=(e.clientX-cr)/r;touch.my=(e.clientY-cy)/r;let l=Math.hypot(touch.mx,touch.my);if(l>1){touch.mx/=l;touch.my/=l}}else{touch.fx=(e.clientX-(W-cr))/r;touch.fy=(e.clientY-cy)/r;let l=Math.hypot(touch.fx,touch.fy);if(l>.2)touch.shoot=true;if(l>1){touch.fx/=l;touch.fy/=l}}}else if(!down){touch.mx=0;touch.my=0;touch.fx=0;touch.fy=0;touch.shoot=false}}
})();
