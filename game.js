const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,dpr=1,last=0,running=false,time=300,scoreBlue=0,scoreRed=0,shake=0;
const keys={},mouse={x:0,y:0,down:false};
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const world={w:2200,h:1300};
class Unit{constructor(x,y,team,type='hero'){this.x=x;this.y=y;this.team=team;this.type=type;this.r=type==='hero'?22:type==='dragon'?38:15;this.hp=this.max=(type==='dragon'?1600:type==='hero'?720:110);this.speed=type==='hero'?175:70;this.angle=0;this.attackCd=0;this.dead=0;this.level=1;this.gold=0;this.effect=0}}
const heroes=[new Unit(290,980,'blue','hero'),new Unit(180,1080,'red','hero')];
const player=heroes[0],enemy=heroes[1];
let units=[...heroes],projectiles=[],particles=[],texts=[],minions=[];
const towers=[{x:520,y:900,team:'blue',hp:1000,max:1000},{x:960,y:620,team:'blue',hp:1000,max:1000},{x:1660,y:400,team:'red',hp:1000,max:1000},{x:1250,y:700,team:'red',hp:1000,max:1000}];
function announce(t){const e=document.getElementById('announcement');e.textContent=t;e.style.opacity=1;clearTimeout(announce.t);announce.t=setTimeout(()=>e.style.opacity=0,1800)}
function spawnMinions(){for(let i=0;i<3;i++){minions.push(new Unit(260+i*25,820-i*35,'blue','minion'));minions.push(new Unit(1880-i*25,480+i*35,'red','minion'))}}
spawnMinions();setInterval(()=>{if(running)spawnMinions()},18000);
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLower===undefined)return;if(['q','w','e','r','j',' '].includes(e.key.toLowerCase()))ability(e.key.toLowerCase(),true)});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});canvas.addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);
canvas.addEventListener('touchmove',e=>{e.preventDefault();const t=e.touches[0];mouse.x=t.clientX;mouse.y=t.clientY},{passive:false});canvas.addEventListener('touchstart',e=>{e.prevent;const t=e.touches[0];mouse.x=t.clientX;mouse.y=t.clientY;mouse.down=true},{passive:false});canvas.addEventListener('touchend',()=>mouse.down=false);
const cooldown={q:0,w:0,e:0,r:0,j:0};
function ability(k,fromKey=false){if(!running||cooldown[k]>0)return;let a=mouse;const cam=camera();const worldX=a.x+cam.x,worldY=a.y+cam.y;
 if(k==='q'||k==='j'){projectiles.push({x:player.x,y:player.y,vx:Math.cos(player.angle)*620,vy:Math.sin(player.angle)*620,team:'blue',damage:k==='q'?78:42,r:5,life:1.1});cooldown[k]=k==='q'?1.1:.35;burst(player.x,player.y,'#bfe4f4',8)}
 if(k==='w'){player.effect=2;player.hp=Math.min(player.max,player.hp+35);cooldown.w=8;announce('AEGIS RAISED');burst(player.x,player.y,'#79c8ef',20)}
 if(k==='e'){player.x+=(Math.cos(player.angle)*170);player.y+=(Math.sin(player.angle)*170);cooldown.e=5;burst(player.x,player.y,'#dbc283',15)}
 if(k==='r'){for(let i=0;i<32;i++)particles.push({x:player.x+(Math.random()-0.5)*120,y:player.y+(Math.random()-0.5)*120,vx:(Math.random()-0.5)*180,vy:(Math.random()-0.5)*180,life:1,color:'#edcf82',r:2+Math.random()*4});for(const u of [...units,...minions])if(u.team==='red'&&dist(player,u)<180)damage(u,190);cooldown.r=16;shake=12;announce('ROYAL WRATH')}
 updateAbilityUI(k)}
function updateAbilityUI(k){const el=document.getElementById(k);if(el){el.classList.toggle('cooldown',cooldown[k]>0);el.classList.toggle('ready',cooldown[k]<=0)}}
['q','w','e','r'].forEach(k=>document.getElementById(k).addEventListener('click',()=>ability(k)));
function damage(u,n){u.hp-=n;if(u.hp<=0){u.dead=1;if(u.team==='red')scoreBlue++;else if(u.team==='blue')scoreRed++;burst(u.x,u.y,u.team==='red'?'#d86657':'#66b8dc',18);texts.push({x:u.x,y:u.y,t:n>150?'CRITICAL':'KILL',life:1})}}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function burst(x,y,c,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-0.5)*130,vy:(Math.random()-0.5)*130,life:.5+Math.random(),color:c,r:2+Math.random()*3})}
let camera={x:0,y:0};camera=function(){let x=player.x-W*.5,y=player.y-H*.5;x=Math.max(0,Math.min(world.w-W,x));y=Math.max(0,Math.min(world.h-H,y));return{x,y}};
function screen(x,y){const c=camera();return{x:x-c.x,y:y-c.y}}
function update(dt){if(!running)return;time-=dt;if(time<=0){time=300;announce(scoreBlue>=scoreRed?'BLUE TEAM VICTORY':'RED TEAM VICTORY');running=false}
 const old=camera();let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),ln=Math.hypot(dx,dy)||1;player.x+=dx/ln*player.speed*dt;player.y+=dy/ln*player.speed*dt;
 player.x=Math.max(20,Math.min(world.w-20,player.x));player.y=Math.max(20,Math.min(world.h-20,player.y));
 let sx=mouse.x-W/2,sy=mouse.y-H/2;if(mouse.down){player.angle=Math.atan2(sy,sx)}else if(Math.hypot(dx,dy))player.angle=Math.atan2(dy,dx);
 if(mouse.down)ability('j');
 for(const k in cooldown){cooldown[k]=Math.max(0,cooldown[k]-dt);updateAbilityUI(k)}
 enemy.angle=Math.atan2(player.y-enemy.y,player.x-enemy.x);if(dist(enemy,player)>220){enemy.x+=Math.cos(enemy.angle)*65*dt;enemy.y+=Math.sin(enemy.angle)*65*dt}else if(!enemy.attackCd){projectiles.push({x:enemy.x,y:enemy.y,vx:Math.cos(enemy.angle)*380,vy:Math.sin(enemy.angle)*380,team:'red',damage:24,r:4,life:1.8});enemy.attackCd=.9}enemy.attackCd=Math.max(0,(enemy.attackCd||0)-dt);
 for(const m of minions){if(m.dead||m.hp<=0)continue;const foes=m.team==='blue'?enemy:player;let target=foes;if(dist(m,target)>180){const dir=m.team==='blue'?1:-1;m.x+=dir*50*dt;m.y+=dir*(-5)*dt}else if(!m.attackCd){projectiles.push({x:m.x,y:m.y,vx:Math.cos(Math.atan2(target.y-m.y,target.x-m.x))*300,vy:Math.sin(Math.atan2(target.y-m.y,target.x-m.x))*300,team:m.team,damage:12,r:3,life:1});m.attackCd=1}}
 minions.forEach(m=>m.attackCd=Math.max(0,(m.attackCd||0)-dt));
 for(const p of projectiles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;for(const u of [player,enemy,...minions])if(!u.dead&&u.team!==p.team&&dist(p,u)<u.r+p.r){damage(u,p.damage);p.life=0;burst(p.x,p.y,p.team==='blue'?'#9bdcf4':'#dc7668',5)}}projectiles=projectiles.filter(p=>p.life>0);
 for(const t of towers){for(const u of [player,enemy])if(dist(t,u)<260&&u.team!==t.team&&!u.dead&&t.hp>0){t.attack=t.attack||1;t.attack-=dt;if(t.attack<=0){damage(u,18);t.attack=1}}}
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt});particles=particles.filter(p=>p.life>0);texts.forEach(t=>t.life-=dt);texts=texts.filter(t=>t.life>0);
 if(enemy.dead){enemy.dead=.1;enemy.dead+=dt;if(enemy.dead>4){enemy.x=180;enemy.y=1080;enemy.hp=enemy.max;enemy.dead=0}}
 if(player.dead){player.dead=0;player.x=290;player.y=980;player.hp=player.max}
 const sec=Math.ceil(time);document.getElementById('timer').textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;document.getElementById('blueScore').textContent=scoreBlue;document.getElementById('redScore').textContent=scoreRed;
 document.getElementById('hpText').textContent=`${Math.max(0,Math.round(player.hp))} / ${player.max}`;document.getElementById('hpFill').style.width=(player.hp/player.max*100)+'%';document.getElementById('mpText').textContent='300 / 300';document.getElementById('mpFill').style.width='100%';document.getElementById('gold').textContent=(1240+scoreBlue*175).toLocaleString();shake=Math.max(0,shake-dt*30)}
function drawGround(c){c.fillStyle='#263b2e';c.fillRect(0,0,W,H);const cam=camera();c.save();c.translate(-cam.x,-cam.y);
 // river and roads
 c.fillStyle='#1d514b';c.beginPath();c.moveTo(-100,400);c.bezierCurveTo(500,520,650,300,1100,650);c.bezierCurveTo(1500,1000,1850,700,2300,850);c.lineTo(2300,1000);c.bezierCurveTo(1800,850,1450,1150,1000,790);c.bezierCurveTo(500,430,300,650,-100,540);c.closePath();c.fill();
 c.strokeStyle='#718052';c.lineWidth=90;c.beginPath();c.moveTo(150,1100);c.quadraticCurveTo(700,790,1100,650);c.quadraticCurveTo(1500,480,2050,180);c.stroke();c.strokeStyle='#9e9565';c.lineWidth=74;c.stroke();
 c.strokeStyle='#756945';c.lineWidth=44;c.beginPath();c.moveTo(280,980);c.quadraticCurveTo(700,650,1080,650);c.quadraticCurveTo(1450,650,1920,260);c.stroke();
 // terrain texture
 for(let x=40;x<world.w;x+=90)for(let y=40;y<world.h;y+=90){let n=(x*17+y*31)%9;c.fillStyle=n<3?'#314938':'#293c30';c.beginPath();c.arc(x+(n*7%30),y+(n*11%30),3+n%5,0,7);c.fill()}
 // trees
 for(let i=0;i<160;i++){let x=(i*137)%2200,y=(i*i*53+80)%1300;if((x>700&&x<1500&&y>520&&y<820)||Math.hypot(x-1100,y-650)<180)continue;drawTree(c,x,y)}
 // rocks and flowers
 for(let i=0;i<100;i++){let x=(i*199)%2200,y=(i*i*37+130)%1300;c.fillStyle=i%3?'#6f7658':'#6a4f69';c.beginPath();c.arc(x,y,3+i%5,0,7);c.fill()}
 c.restore()}
function drawTree(c,x,y){c.fillStyle='#17261e';c.beginPath();c.arc(x,y,28,0,7);c.fill();c.fillStyle='#31543a';c.beginPath();c.arc(x-10,y-8,18,0,7);c.arc(x+12,y-5,16,0,7);c.arc(x,y+10,18,0,7);c.fill();c.fillStyle='#5b7548';c.beginPath();c.arc(x-8,y-15,9,0,7);c.fill()}
function drawTower(c,t){const s=screen(t.x,t.y);if(s.x<-100||s.x>W+100||s.y<-100||s.y>H+100)return;c.save();c.translate(s.x,s.y);c.fillStyle='#1a1a17';c.beginPath();c.arc(0,0,46,0,7);c.fill();c.fillStyle=t.team==='blue'?'#4f7891':'#80504a';c.fillRect(-23,-35,46,70);c.fillStyle='#9f956f';c.beginPath();c.moveTo(-30,-34);c.lineTo(30,-34);c.lineTo(24,-56);c.lineTo(-24,-56);c.closePath();c.fill();c.fillStyle='#d9c18a';c.fillRect(-5,-48,10,22);c.restore();if(t.hp<t.max){ctx.fillStyle='#161916';ctx.fillRect(s.x-32,s.y-70,64,6);ctx.fillStyle=t.team==='blue'?'#65acd1':'#d06b5e';ctx.fillRect(s.x-32,s.y-70,64*t.hp/t.max,6)}}
function drawUnit(c,u){if(u.dead)return;const s=screen(u.x,u.y);if(s.x<-60||s.x>W+60||s.y<-60||s.y>H+60)return;c.save();c.translate(s.x,s.y);c.fillStyle='#0005';c.beginPath();c.ellipse(0,14,u.r*1.1,u.r*.45,0,0,7);c.fill();if(u.type==='dragon'){c.fillStyle='#5c3f25';c.beginPath();c.moveTo(-42,10);c.lineTo(-70,-18);c.lineTo(-38,-8);c.lineTo(0,-35);c.lineTo(38,-8);c.lineTo(70,-18);c.lineTo(42,10);c.closePath();c.fill();c.fillStyle='#d2a94d';c.beginPath();c.moveTo(-25,-5);c.lineTo(0,-42);c.lineTo(25,-5);c.closePath();c.fill()}else{c.fillStyle=u.team==='blue'?'#8db7cf':'#b66b61';c.beginPath();c.arc(0,0,u.r,0,7);c.fill();c.fillStyle=u.team==='blue'?'#d3c58e':'#d0b394';c.beginPath();c.arc(0,-5,u.r*.55,0,7);c.fill();c.fillStyle=u.team==='blue'?'#3e6480':'#7a4038';c.fillRect(-u.r*.7,-u.r*.4,u.r*1.4,u.r*.25);if(u.type==='hero'){c.strokeStyle='#e0c77f';c.lineWidth=5;c.beginPath();c.moveTo(8,-5);c.lineTo(24,-20);c.stroke();}}if(u.effect>0){c.strokeStyle='#78c7f1';c.lineWidth=3;c.beginPath();c.arc(0,0,u.r+8,0,7);c.stroke()}c.restore();if(u.type!=='minion'){c.fillStyle='#151a16';c.fillRect(s.x-26,s.y-u.r-22,52,5);c.fillStyle=u.team==='blue'?'#70b2d1':'#cf685a';c.fillRect(s.x-26,s.y-u.r-22,52*Math.max(0,u.hp/u.max),5)}}
function draw(){ctx.clearRect(0,0,W,H);const cam=camera();cam.cam=camera;drawGround(ctx);ctx.save();if(shake){ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake)}
 // objective dragon
 const s=screen(1100,650);if(s.x>-80&&s.x<W+80&&s.y>-80&&s.y<H+80){drawUnit(ctx,{x:1100,y:650,team:'neutral',type:'dragon',r:38,hp:1600,max:1600,dead:0,effect:0})}
 towers.forEach(t=>drawTower(ctx,t));[...minions,...units].sort((a,b)=>a.y-b.y).forEach(u=>drawUnit(ctx,u));
 projectiles.forEach(p=>{const s=screen(p.x,p.y);ctx.fillStyle=p.team==='blue'?'#bfeaff':'#f08778';ctx.beginPath();ctx.arc(s.x,s.y,p.r,0,7);ctx.fill();ctx.fillStyle='#fff7';ctx.beginPath();ctx.arc(s.x-p.vx*.01,s.y-p.vy*.01,p.r*.5,0,7);ctx.fill()});particles.forEach(p=>{const s=screen(p.x,p.y);ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(s.x,s.y,p.r,0,7);ctx.fill();ctx.globalAlpha=1});texts.forEach(t=>{const s=screen(t.x,t.y);ctx.globalAlpha=t.life;ctx.fillStyle='#edcf82';ctx.font='700 12px Cinzel';ctx.textAlign='center';ctx.fillText(t.t,s.x,s.y-30-t.life*10);ctx.globalAlpha=1});ctx.restore()}
function loop(t){let dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
document.getElementById('playBtn').addEventListener('click',()=>{running=true;document.getElementById('startScreen').style.opacity=0;setTimeout(()=>document.getElementById('startScreen').style.display='none',600);announce('THE HUNT BEGINS')});
