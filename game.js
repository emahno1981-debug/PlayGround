(()=>{'use strict';
const canvas=document.getElementById('c'),ctx=canvas.getContext('2d');
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
const keys={},touch={mx:0,my:0,fx:0,fy:0,shoot:false},ptr={left:null,right:null};
const hasTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if([' ','enter'].includes(k)||k.startsWith('arrow'))e.preventDefault();if(k==='r')restart()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let state='play',room=1,player,bullets=[],enemies=[],picks=[],particles=[],popups=[],door,roomTitle=1.8,shake=0,wonTimer=0,rewardGiven=false;

function restart(){state='play';room=1;bullets=[];picks=[];particles=[];popups=[];roomTitle=1.8;shake=0;wonTimer=0;rewardGiven=false;player={x:0,y:90,r:18,hp:6,max:6,speed:190,shot:0,inv:0,rate:.34,damage:1,coins:0};makeRoom(1)}
function makeRoom(n){room=n;bullets=[];picks=[];rewardGiven=false;door={x:0,y:-185,w:54,h:58,open:false};enemies=[];
 const boss=n===5;
 if(boss){enemies.push({x:0,y:-80,r:43,hp:55,max:55,speed:68,type:'boss',shot:.8,hit:0})}
 else{const count=4+n*2;for(let i=0;i<count;i++){let x=0,y=0;for(let t=0;t<40;t++){const a=Math.random()*Math.PI*2,r=rand(70,225);x=Math.cos(a)*r;y=Math.sin(a)*r*.72;if(Math.hypot(x-player.x,y-player.y)>125)break}enemies.push({x,y,r:rand(17,23),hp:2+n*.7,max:2+n*.7,speed:rand(42,64)+n*4,type:Math.random()<.28?'spitter':'walker',shot:rand(.5,2),hit:0})}}
 roomTitle=1.8;
}
function addBullet(x,y,vx,vy,from,damage=1){bullets.push({x,y,vx,vy,r:from==='player'?7:6,life:3.2,from,damage})}
function hurt(e,d){e.hit=.12;e.hp-=d;if(e.hp<=0){for(let i=0;i<13;i++)particles.push({x:e.x,y:e.y,vx:rand(-130,130),vy:rand(-130,130),life:rand(.3,.75),color:e.type==='boss'?'#ef6685':'#8c2d42'});popups.push({x:e.x,y:e.y,text:'-'+d,life:.65})}}
function update(dt){if(!player||state!=='play')return;roomTitle-=dt;player.shot-=dt;player.inv-=dt;
 let mx=(keys.d?1:0)-(keys.a?1:0)+touch.mx,my=(keys.s?1:0)-(keys.w?1:0)+touch.my;
 let ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}player.x+=mx*player.speed*dt;player.y+=my*player.speed*dt;
 let bx=(keys.arrowright?1:0)-(keys.arrowleft?1:0)+touch.fx,by=(keys.arrowdown?1:0)-(keys.arrowup?1:0)+touch.fy;
 if(touch.shoot){bx=touch.fx;by=touch.fy}let bl=Math.hypot(bx,by);if(bl>.2&&player.shot<=0){bx/=bl;by/=bl;addBullet(player.x,player.y,bx*330,by*330,'player',player.damage);player.shot=player.rate}
 const sc=Math.min(W,H)/720,limX=Math.min(W,H)*.43/sc,limY=Math.min(W,H)*.36/sc;
 player.x=clamp(player.x,-limX+25,limX-25);player.y=clamp(player.y,-limY+25,limY-25);door.open=enemies.length===0;
 for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0||Math.abs(b.x)>limX+30||Math.abs(b.y)>limY+30){bullets.splice(i,1);continue}
  if(b.from==='player'){for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(Math.hypot(b.x-e.x,b.y-e.y)<b.r+e.r){hurt(e,b.damage);bullets.splice(i,1);if(e.hp<=0)enemies.splice(j,1);break}}}
  else if(player.inv<=0&&Math.hypot(b.x-player.x,b.y-player.y)<b.r+player.r){player.hp--;player.inv=1;shake=8;popups.push({x:player.x,y:player.y-20,text:'!',life:.6});bullets.splice(i,1)}}
 for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];e.hit-=dt;e.shot-=dt;let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;
  if(e.type==='walker'||e.type==='boss'){e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt}
  else{if(d>180){e.x+=dx/d*e.speed*.7*dt;e.y+=dy/d*e.speed*.7*dt}if(e.shot<=0){e.shot=rand(1.2,2);for(let k=-1;k<=1;k++){const a=Math.atan2(dy,dx)+k*.16;addBullet(e.x,e.y,Math.cos(a)*150,Math.sin(a)*150,'enemy')}}}
  if(e.type==='boss'&&e.shot<=0){e.shot=1.45;for(let k=0;k<12;k++){const a=k*Math.PI*2/12;addBullet(e.x,e.y,Math.cos(a)*175,Math.sin(a)*175,'enemy')}}
  e.x=clamp(e.x,-limX+e.r+4,limX-e.r-4);e.y=clamp(e.y,-limY+e.r+4,limY-e.r-4);
  if(d<e.r+player.r&&player.inv<=0){player.hp--;player.inv=1;shake=8}}
 if(player.hp<=0){state='over';return}
 if(enemies.length===0){
  if(!rewardGiven){rewardGiven=true;const heart=Math.random()<.28;picks.push({x:rand(-120,120),y:rand(-80,80),kind:heart?'heart':'coin'})}
  door.open=true;if(Math.abs(player.x-door.x)<48&&player.y<door.y+55&&player.y>door.y-150&&roomTitle<=0){if(room===5)state='win';else makeRoom(room+1)}
 }
 for(let i=picks.length-1;i>=0;i--){const p=picks[i];if(Math.hypot(player.x-p.x,player.y-p.y)<35){if(p.kind==='coin'){player.coins++;popups.push({x:p.x,y:p.y,text:'+1 ◉',life:.8});if(player.coins%3===0){player.damage+=.25;popups.push({x:p.x,y:p.y-22,text:'УРОН +',life:.9})}picks.splice(i,1)}else if(player.hp<player.max){player.hp++;popups.push({x:p.x,y:p.y,text:'+1 ♥',life:.8});picks.splice(i,1)}}}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1)}
 for(let i=popups.length-1;i>=0;i--){const p=popups[i];p.y-=35*dt;p.life-=dt;if(p.life<=0)popups.splice(i,1)}
 if(shake>0)shake-=dt*30;if(state==='win')wonTimer+=dt;
}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#09070d';ctx.fillRect(0,0,W,H);const s=Math.min(W,H)/720;
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.translate(rand(-shake,shake),rand(-shake,shake));
 ctx.fillStyle='#24202a';ctx.beginPath();ctx.ellipse(0,0,355,285,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#514b58';ctx.lineWidth=18;ctx.stroke();ctx.fillStyle='#1a171e';ctx.beginPath();ctx.ellipse(0,0,328,258,0,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.beginPath();ctx.ellipse(0,0,328,258,0,0,Math.PI*2);ctx.clip();
 ctx.globalAlpha=.12;ctx.fillStyle='#aaa0af';for(let i=-300;i<320;i+=44)for(let j=-230;j<250;j+=44)if(((i+j)/44)&1)ctx.fillRect(i,j,44,44);ctx.globalAlpha=1;
 ctx.fillStyle='#311722';for(let i=0;i<18;i++){const x=((i*137)%480)-240,y=((i*83)%370)-185;ctx.beginPath();ctx.ellipse(x,y,6+(i*7)%8,3+(i*5)%5,0,0,Math.PI*2);ctx.fill()}
 ctx.restore();
 ctx.fillStyle='#08060a';roundRect(-38,-278,76,82,16);ctx.fill();ctx.strokeStyle=door.open?'#b49b70':'#302632';ctx.lineWidth=8;ctx.stroke();ctx.fillStyle=door.open?'#71604a':'#140f17';ctx.fillRect(-23,-270,46,56);
 picks.forEach(p=>{ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle=p.kind==='coin'?'#dcb84b':'#c72d55';ctx.beginPath();ctx.arc(0,0,p.kind==='coin'?9:12,0,Math.PI*2);ctx.fill();ctx.restore()});
 enemies.forEach(e=>{ctx.save();ctx.translate(e.x,e.y);ctx.scale(e.hit>0?1.12:1,e.hit>0?1.12:1);ctx.fillStyle=e.hit>0?'#fff':(e.type==='boss'?'#7a2637':e.type==='spitter'?'#8f9e62':'#8a3d4e');ctx.beginPath();ctx.ellipse(0,0,e.r,e.r*.85,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9c8be';ctx.beginPath();ctx.arc(-e.r*.35,-e.r*.15,e.r*.16,0,Math.PI*2);ctx.arc(e.r*.35,-e.r*.15,e.r*.16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-e.r*.35,-e.r*.15,e.r*.07,0,Math.PI*2);ctx.arc(e.r*.35,-e.r*.15,e.r*.07,0,Math.PI*2);ctx.fill();ctx.restore();if(e.hp<e.max){ctx.fillStyle='#111';ctx.fillRect(e.x-e.r,e.y-e.r-12,e.r*2,5);ctx.fillStyle='#d65b67';ctx.fillRect(e.x-e.r,e.y-e.r-12,e.r*2*(e.hp/e.max),5)}});
 bullets.forEach(b=>{ctx.fillStyle=b.from==='player'?'#b95f86':'#cc5650';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,220,210,.55)';ctx.beginPath();ctx.arc(b.x-b.r*.25,b.y-b.r*.25,b.r*.45,0,Math.PI*2);ctx.fill()});
 ctx.save();ctx.translate(player.x,player.y);if(player.inv>0&&Math.floor(player.inv*12)%2)ctx.globalAlpha=.35;ctx.fillStyle='#b9b3af';ctx.beginPath();ctx.ellipse(0,9,20,23,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d6cdc4';ctx.beginPath();ctx.arc(0,-10,20,0,Math.PI*2);ctx.fill();ctx.fillStyle='#4a1620';ctx.beginPath();ctx.ellipse(-8,-9,4,7,0,0,Math.PI*2);ctx.ellipse(8,-9,4,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f1a9a0';ctx.beginPath();ctx.ellipse(0,3,7,4,0,0,Math.PI*2);ctx.fill();ctx.restore();
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,5,5)});ctx.globalAlpha=1;
 popups.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle='#fff';ctx.font='bold 20px Georgia';ctx.textAlign='center';ctx.fillText(p.text,p.x,p.y)});ctx.globalAlpha=1;ctx.restore();
 ctx.fillStyle='rgba(8,7,12,.72)';ctx.fillRect(0,0,W,72);ctx.textAlign='left';ctx.font='22px Georgia';ctx.fillStyle='#c7bdb1';ctx.fillText(room===5?'ФИНАЛ':'ROOM '+String(room).padStart(2,'0'),24,43);ctx.fillStyle='#a9324d';for(let i=0;i<player.max;i++){ctx.beginPath();ctx.arc(W/2-48+i*24,36,8,0,Math.PI*2);ctx.fill();if(i>=player.hp)ctx.fillStyle='#3a3038'}ctx.fillStyle='#dcb84b';ctx.font='18px Georgia';ctx.textAlign='right';ctx.fillText('◉ '+player.coins,W-24,41);
 if(roomTitle>0&&state==='play'){ctx.textAlign='center';ctx.fillStyle='rgba(5,4,8,.8)';ctx.fillRect(0,H*.42,W,H*.16);ctx.fillStyle='#cfc3b4';ctx.font='bold 26px Georgia';ctx.fillText(room===5?'СЕРДЦЕ БЕЗДНЫ':'КАТАКОМБЫ',W/2,H*.51);ctx.font='13px Georgia';ctx.fillStyle='#8f8791';ctx.fillText(room===5?'ПОСЛЕДНИЙ ПОКОЙ':'ОСВОБОЖДЕНИЕ',W/2,H*.51+26)}
 if(!hasTouch&&state==='play'){ctx.fillStyle='rgba(190,180,170,.55)';ctx.font='13px Georgia';ctx.textAlign='center';ctx.fillText('WASD — движение   ·   стрелки — огонь   ·   R — заново',W/2,H-22)}
 if(state==='over'||state==='win'){ctx.fillStyle='rgba(8,6,10,.88)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#bfc1bd';ctx.font='bold 46px Georgia';ctx.fillText(state==='win'?'СПАСЁН':'ПОГИБ',W/2,H*.42);ctx.fillStyle='#8f8791';ctx.font='18px Georgia';ctx.fillText(state==='win'?'Мрак отступил':'Вас поглотили катакомбы',W/2,H*.42+36);ctx.font='14px Georgia';ctx.fillText('Комната '+room+'   ·   Монеты: '+player.coins,W/2,H*.42+66);ctx.fillStyle='#d7cdbf';ctx.fillRect(W/2-100,H*.58,200,52);ctx.fillStyle='#17131a';ctx.font='bold 16px Georgia';ctx.fillText('ИГРАТЬ СНОВА',W/2,H*.58+33)}
 drawTouch();
}
function drawTouch(){if(!hasTouch)return;const r=Math.min(70,W*.13),cy=H-r-42,cr=r+30;ctx.save();ctx.globalAlpha=.28;ctx.fillStyle='#c9c0b7';ctx.beginPath();ctx.arc(cr,cy,r,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(W-cr,cy,r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#0d0b10';ctx.beginPath();ctx.arc(cr+touch.mx*r*.45,cy+touch.my*r*.45,25,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(W-cr+touch.fx*r*.45,cy+touch.fy*r*.45,25,0,Math.PI*2);ctx.fill();ctx.restore()}
function loop(t){const dt=Math.min(.033,(t-(loop.last||t))/1000);loop.last=t;update(dt);draw();requestAnimationFrame(loop)}restart();requestAnimationFrame(loop);
canvas.addEventListener('pointerdown',e=>{if(state==='over'||state==='win'){const x=e.clientX,y=e.clientY;if(y>H*.58&&y<H*.58+52&&x>W/2-100&&x<W/2+100)restart();return}if(state!=='play'||!e.isPrimary&&e.pointerType!=='touch')return;const side=e.clientX<W*.5?'left':'right';if(ptr[side]!==null)return;ptr[side]=e.pointerId;e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch(_){}updateStick(e,side)});
addEventListener('pointermove',e=>{if(e.pointerId===ptr.left)updateStick(e,'left');else if(e.pointerId===ptr.right)updateStick(e,'right')});
function releasePointer(e){if(e.pointerId===ptr.left){ptr.left=null;touch.mx=0;touch.my=0}if(e.pointerId===ptr.right){ptr.right=null;touch.fx=0;touch.fy=0;touch.shoot=false}}
addEventListener('pointerup',releasePointer);addEventListener('pointercancel',releasePointer);
function updateStick(e,side){const r=Math.min(70,W*.13),cy=H-r-42,cr=r+30,cx=side==='left'?cr:W-cr;let x=(e.clientX-cx)/r,y=(e.clientY-cy)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(side==='left'){touch.mx=x;touch.my=y}else{touch.fx=x;touch.fy=y;touch.shoot=l>.2}}
if(location.hash==='#debug')window.__cry={snap:()=>({state,room,player:{x:player.x,y:player.y,hp:player.hp,coins:player.coins,damage:player.damage},enemies:enemies.length,bullets:bullets.length,picks:picks.length,door:door.open}),clear:()=>{enemies.length=0},skip:()=>{roomTitle=0},go:(x,y)=>{player.x=x;player.y=y},damage:(n)=>{player.hp-=n},restart};
})();
