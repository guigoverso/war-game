'use strict';
// ---------- Dungeons subterrâneas e portais mágicos (Fase 3) ----------
// Num canto do mapa (o que tem menos terra) fica uma região reservada de 100×100 blocos, sem nada em volta, com 3 "alas" de dungeon
// geradas por semente (salas e corredores, teto de pedra). Portais mágicos surgem em terra firme (no máximo 3 por vez, renovados a cada
// 3 dias de jogo) e levam a uma ala. Dentro, inimigos guardam um baú; ao abri-lo, o portal entrega a recompensa anunciada:
// uma quantidade de um recurso, uma arma lendária (+50% de dano) ou uma relíquia.
const DG={ok:false,rx:0,rz:0,S:100,Y:0,wings:[]};
const DG_N=44,DG_HEIGHT=6,DG_ROOM_H=4.8;
const WING_OFF=[[4,4],[52,4],[4,52]];
const PORTAL_MAX=3,PORTAL_DAYS=3;
const PORTALS=[];   // objetos visuais dos portais (a lista de dados fica em STATE.portals)
const REWARD_NAMES={resource:'Recursos',weapon:'Arma lendária',relic:'Relíquia'};

// ---------- geração (roda dentro de genPOIs, antes da malha do terreno) ----------
// acha o quadrado de 100x100 com menos terra (preferindo as bordas do mapa), longe das cidades. A região fica EMBAIXO do mapa:
// como o terreno é um mapa de alturas, as colunas dessa área precisam ser rebaixadas; por isso ela deve ficar sob o mar (onde ninguém vê)
function dgSite(cities){
  const S=DG.S,gap=mapMundoOn()?0:16;let best=null,bs=1e9;   // mundo novo: o tile de 384 é quase todo cidade; a região (embaixo do mapa) só não pode cobrir a cidade (a nav dela zera a grade)
  for(let z0=4;z0<=W-S-4;z0+=12)for(let x0=4;x0<=W-S-4;x0+=12){
    if(cities.some(c=>Math.max(Math.abs(c.cx-(x0+S/2)),Math.abs(c.cz-(z0+S/2)))<S/2+c.half+gap))continue;
    let land=0;for(let dz=0;dz<S;dz+=5)for(let dx=0;dx<S;dx+=5)if(H[(z0+dz)*W+x0+dx]>=SEA)land++;
    const edge=Math.min(x0,z0,W-S-x0,W-S-z0),sc=land*1000+edge;
    if(sc<bs){bs=sc;best=[x0,z0]}
  }
  return best;
}
function genDungeons(rng,cities,taken){
  DG.ok=false;DG.wings=[];
  const S=DG.S,best=WORLD.dgSite||dgSite(cities);   // WORLD.dgSite: o modo reserva já escolheu a região no rascunho (reservePois, js/reserve.js)
  if(!best)return;
  DG.rx=best[0];DG.rz=best[1];DG.Y=SEA-250;DG.ok=true;   // a região fica muito abaixo do mapa (fora da vista, escondida pela névoa); só se chega por portal
  taken.push({x:DG.rx+S/2,z:DG.rz+S/2,r:S*0.75});
  // o terreno de cima NÃO é alterado: a região fica no "mundo de baixo" (Y muito negativo), com um chão invisível próprio
  Col.add({x0:DG.rx,y0:DG.Y-3,z0:DG.rz,x1:DG.rx+S,y1:DG.Y,z1:DG.rz+S});  for(let k=0;k<WING_OFF.length;k++)DG.wings.push(buildWing(new RNG((WORLD.seed*57+k*911+13)>>>0),k));
  genOffice();genMeetHall();   // sala das reuniões (meeting.js) ao lado do escritório; o 4º quadrante da região guarda o escritório do líder (office.js)
}

function buildWing(rng,k){
  const N=DG_N,ox=DG.rx+WING_OFF[k][0],oz=DG.rz+WING_OFF[k][1],g=new Uint8Array(N*N);
  const rooms=[];
  for(let t=0;t<400&&rooms.length<7;t++){
    const w=rng.int(7,12),h=rng.int(7,12),x=rng.int(2,N-w-2),z=rng.int(2,N-h-2);
    if(rooms.some(r=>x<r.x+r.w+3&&x+w+3>r.x&&z<r.z+r.h+3&&z+h+3>r.z))continue;
    rooms.push({x,z,w,h,cx:x+(w>>1),cz:z+(h>>1)});
  }
  const carveRect=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(x>0&&z>0&&x<N-1&&z<N-1)g[z*N+x]=1};
  for(const r of rooms)carveRect(r.x,r.z,r.x+r.w-1,r.z+r.h-1);
  const link=(a,b)=>{   // corredor em L com 3 de largura
    let x=a.cx,z=a.cz;
    while(x!==b.cx){carveRect(x,z-1,x,z+1);x+=Math.sign(b.cx-x)}
    while(z!==b.cz){carveRect(x-1,z,x+1,z);z+=Math.sign(b.cz-z)}
    carveRect(x-1,z-1,x+1,z+1);
  };
  for(let i=1;i<rooms.length;i++)link(rooms[i-1],rooms[i]);
  if(rooms.length>3)link(rooms[0],rooms[rooms.length-2]);   // um atalho para formar um laço
  // sala de entrada = a primeira; sala do chefe = a mais distante dela (busca em largura)
  const dist=new Int32Array(N*N).fill(-1),q=[[rooms[0].cx,rooms[0].cz]];dist[rooms[0].cz*N+rooms[0].cx]=0;
  for(let qi=0;qi<q.length;qi++){const [x,z]=q[qi];for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=N||nz>=N||!g[nz*N+nx]||dist[nz*N+nx]>=0)continue;dist[nz*N+nx]=dist[z*N+x]+1;q.push([nx,nz])}}
  let boss=rooms[1],bd=-1;for(const r of rooms.slice(1)){const d=dist[r.cz*N+r.cx];if(d>bd){bd=d;boss=r}}
  const wx=i=>ox+i,wz=i=>oz+i;
  const wing={k,ox,oz,N,g,rooms,
    entrance:{x:wx(rooms[0].cx)+0.5,z:wz(rooms[0].cz)+0.5},boss:{x:wx(boss.cx)+0.5,z:wz(boss.cz)+0.5},bossRoom:boss,
    center:{x:ox+N/2,z:oz+N/2},spawns:[]};
  // pontos de aparição de inimigos: salas comuns (longe da entrada)
  for(const r of rooms.slice(1)){if(r===boss)continue;for(let n=0;n<4;n++)wing.spawns.push({x:wx(r.x+1+((r.w-2)*((n*37)%10)/10)|0)+0.5,z:wz(r.z+1+((r.h-2)*((n*53)%10)/10)|0)+0.5})}
  buildWingBoxes(wing,rng);
  return wing;
}

function buildWingBoxes(w,rng){
  const N=w.N,g=w.g,Y=DG.Y,ox=w.ox,oz=w.oz;
  const nearFloor=(x,z)=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const a=x+dx,b=z+dz;if(a>=0&&b>=0&&a<N&&b<N&&g[b*N+a])return true}return false};
  const stone=(x,z,k,base)=>shadec(base,0.82+0.3*hash2(x,z,k));
  // paredes de rocha: tiras horizontais; perto do piso as tiras são curtas (variação de cor), longe delas são longas
  for(let z=0;z<N;z++){
    let x=0;
    while(x<N){
      if(g[z*N+x]){x++;continue}
      const near=nearFloor(x,z),maxL=near?3:16;let e=x+1;
      while(e<N&&!g[z*N+e]&&e-x<maxL&&nearFloor(e,z)===near)e++;
      Bx(ox+x,Y,oz+z,ox+e,Y+DG_HEIGHT,oz+z+1,stone(x,z,1,0x55555d),true,{j:0.05});
      x=e;
    }
  }
  // chão com lajes e teto (a face de baixo do teto também é desenhada)
  for(let z=0;z<N;z++){
    let x=0;
    while(x<N){
      if(!g[z*N+x]){x++;continue}
      let e=x+1;while(e<N&&g[z*N+e]&&e-x<4)e++;
      Bx(ox+x,Y,oz+z,ox+e,Y+0.07,oz+z+1,stone(x,z,2,0x3c3c44),false,{j:0.06});
      Bx(ox+x,Y+DG_ROOM_H,oz+z,ox+e,Y+DG_HEIGHT,oz+z+1,stone(x,z,3,0x4a4a52),true,{b:true,j:0.05});
      x=e;
    }
  }
  // pilares nas salas grandes e tochas nas paredes
  for(const r of w.rooms){
    if(r.w>=9&&r.h>=9)for(const [px,pz] of[[r.x+2,r.z+2],[r.x+r.w-4,r.z+2],[r.x+2,r.z+r.h-4],[r.x+r.w-4,r.z+r.h-4]])Bx(ox+px,Y,oz+pz,ox+px+2,Y+DG_ROOM_H,oz+pz+2,stone(px,pz,4,0x6a6a72),true,{j:0.05});
  }
  for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){
    if(!g[z*N+x]||hash2(x,z,17)>0.045)continue;
    for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){
      if(g[(z+dz)*N+x+dx])continue;
      // tocha no piso junto à parede (haste + chama)
      const tx=ox+x+0.5+dx*0.38,tz=oz+z+0.5+dz*0.38;
      Bx(tx-0.06,Y+1.6,tz-0.06,tx+0.06,Y+2.3,tz+0.06,0x4a3320,false,{j:0});
      Bx(tx-0.14,Y+2.3,tz-0.14,tx+0.14,Y+2.7,tz+0.14,0xffa020,false,{j:0.1});
      break;
    }
  }
  // caixas e escombros
  for(const r of w.rooms){
    for(let n=0;n<3;n++){
      const x=r.x+1+Math.floor(hash2(r.x,n,31)*(r.w-3)),z=r.z+1+Math.floor(hash2(r.z,n,37)*(r.h-3));
      if(!g[z*N+x])continue;
      Bx(ox+x+0.1,Y,oz+z+0.1,ox+x+0.9,Y+0.5+hash2(x,z,5)*0.5,oz+z+0.9,stone(x,z,6,0x6b5030),true,{j:0.08});
    }
  }
}

// ---------- portais ----------
function distHome(x,z){const h=WORLD.home;return Math.hypot(x-h.cx,z-h.cz)}
// Ponto livre do mapa carregado para um portal (clareira de natureza, fora de cidade, acampamento, POI, árvores e de outros portais); null se não achou.
// `lax` afrouxa as exigências depois de muitas tentativas. Usado pelo sorteio antigo (spawnPortals) e pelo portal do tile da torre (tilePortalEnsure).
function portalSpot(rng){
  for(let t=0;t<1500;t++){
    const x=rng.int(12,W-12),z=rng.int(12,W-12),lax=t>600?1:0;   // depois de muitas tentativas, afrouxa as exigências
    if(x>DG.rx-12&&x<DG.rx+DG.S+12&&z>DG.rz-12&&z<DG.rz+DG.S+12)continue;
    if(H[z*W+x]<SEA+2||(!lax&&T[z*W+x]!==T_NAT)||(lax&&T[z*W+x]!==T_NAT&&T[z*W+x]!==T_WILD))continue;
    if(Math.abs(H[z*W+x+2]-H[z*W+x])>(lax?2:1)||Math.abs(H[(z+2)*W+x]-H[z*W+x])>(lax?2:1))continue;
    if(WORLD.cities.some(c=>Math.max(Math.abs(c.cx-x),Math.abs(c.cz-z))<c.half+(lax?12:30)))continue;
    if(WORLD.camps.some(c=>Math.hypot(c.cx-x,c.cz-z)<(lax?14:30)))continue;
    if(typeof ambClash==='function'&&ambClash(x,z,lax))continue;   // POIs, cavernas e baús (pois.js)
    if((STATE.portals||[]).some(p=>Math.hypot(p.x-x,p.z-z)<(lax?25:60)))continue;
    if(treeNear(x,z,lax?4:5))continue;   // área limpa: nunca dentro de árvores
    return{x,z};
  }
  return null;
}
// Recompensa de um portal comum pelo nível (1 a 3): recursos (45%), arma lendária (27%) ou relíquia (28%).
function portalReward(rng,tier){
  const r=rng.next();
  if(r<0.45){const res=rng.pick(['food','ore','wood','leather','gold']);return{type:'resource',res,amt:res==='gold'?3*rng.int(60,100)*tier:rng.int(6,10)*tier}}   // recursos viram itens (1 item = 1 unidade)
  return{type:r<0.72?'weapon':'relic'};
}
function spawnPortals(){
  if(!DG.ok)return 0;
  const keep=(STATE.portals||[]).filter(p=>(G.dg&&G.dg.p===p)||p.golden||p.rescue);   // a dungeon dourada (política) não é trocada a cada rodada
  clearPortalMeshes();STATE.portals=keep;
  const rng=new RNG((Math.random()*1e9)|0),used=new Set(keep.map(p=>p.wing));
  for(let k=0;k<DG.wings.length&&STATE.portals.length<PORTAL_MAX;k++){
    if(used.has(k))continue;
    const sp=portalSpot(rng);if(!sp)continue;
    const d=distHome(sp.x,sp.z),tier=d<150?1:d<270?2:3;
    STATE.portals.push({id:(STATE.portalSeq=(STATE.portalSeq||0)+1),x:sp.x+0.5,z:sp.z+0.5,wing:k,tier,reward:portalReward(rng,tier),claimed:false});
  }
  STATE.portalDay=DN.days;
  for(const p of STATE.portals)if(!PORTALS.find(m=>m.id===p.id))makePortalMesh(p);
  return STATE.portals.length;
}
function clearPortalMeshes(){for(const m of PORTALS)scene.remove(m.group);PORTALS.length=0}
function rewardText(p){
  const r=p.reward;
  if(r.type==='rescue')return 'ouro e a gratidão de '+gnm(r.fid)+' (liberte o refém da jaula)';
  if(r.type==='resource')return r.res==='gold'?'◉ '+r.amt+' de ouro':DATA.resources[r.res].icon+' '+r.amt+' itens de '+DATA.resources[r.res].name.toLowerCase();
  return r.type==='weapon'?'★ uma arma lendária':'🏺 uma relíquia';
}
function makePortalMesh(p){
  const g=new THREE.Group(),y=tH(p.x,p.z);g.position.set(p.x,y,p.z);g.rotation.y=(p.id*1.7)%6.28;
  const stone=mat(0x6a6a74),dark=mat(0x3a3a44),glow=new THREE.MeshBasicMaterial({color:p.golden?0xffc830:p.rescue?0x50d0ff:0xb070ff,transparent:true,opacity:0.75,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
  const box=(m,sx,sy,sz,px,py,pz)=>{const o=new THREE.Mesh(GEO_BOX,m);o.scale.set(sx,sy,sz);o.position.set(px,py,pz);g.add(o);return o};
  box(dark,3.6,0.3,1.2,0,0.15,0);                                       // base
  box(stone,0.55,3.4,0.55,-1.45,1.85,0);box(stone,0.55,3.4,0.55,1.45,1.85,0);   // pilares
  box(stone,3.6,0.55,0.7,0,3.75,0);box(dark,0.9,0.4,0.8,0,4.15,0);      // arco com pedra-chave
  const swirl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.2),glow);swirl.position.set(0,1.95,0);g.add(swirl);
  const orbs=[];for(let i=0;i<6;i++){const o=new THREE.Mesh(GEO_BOX,new THREE.MeshBasicMaterial({color:p.golden?0xfff0b0:p.rescue?0xb0f0ff:0xe0b0ff}));o.scale.set(0.16,0.16,0.16);const a=i*1.047;o.position.set(Math.cos(a)*1.2,1.95+Math.sin(a)*1.5,0.05);g.add(o);orbs.push(o)}
  const beam=new THREE.Mesh(GEO_BOX,new THREE.MeshBasicMaterial({color:p.golden?0xffb020:p.rescue?0x30b0ff:0xa060ff,transparent:true,opacity:0.2,depthWrite:false}));beam.scale.set(0.7,60,0.7);beam.position.set(0,30,0);g.add(beam);   // coluna de luz visível de longe
  scene.add(g);
  const m={id:p.id,group:g,swirl,orbs,beam,p};PORTALS.push(m);return m;
}
function removePortal(p){
  const i=PORTALS.findIndex(m=>m.id===p.id);if(i>=0){scene.remove(PORTALS[i].group);PORTALS.splice(i,1)}
  STATE.portals=STATE.portals.filter(x=>x!==p&&x.id!==p.id);
}
// recria os objetos dos portais (ao carregar um salvamento)
// (mundo novo: o portal carrega o tile em que vale; as coordenadas são do mapa carregado, então só aparece nele)
const portalHere=p=>p.tile===undefined||!mapMundoOn()||(!!WORLD.win&&WORLD.win.node===p.tile);
function rebuildPortals(){clearPortalMeshes();for(const p of STATE.portals||[])if(portalHere(p))makePortalMesh(p)}
function portalNear(){
  if(G.dg)return null;
  for(const m of PORTALS){const d=Math.hypot(m.p.x-P.x,m.p.z-P.z);if(d<3.4&&Math.abs(tH(m.p.x,m.p.z)-P.y)<3)return m.p}
  return null;
}
function updatePortals(dt){
  if(!DG.ok)return;
  if(!STATE.portals)STATE.portals=[];
  if(!G.dg&&!mapMundoOn()&&STATE.round>=1&&(!STATE.portals.length&&STATE.portalDay===undefined||DN.days-(STATE.portalDay||0)>=PORTAL_DAYS)){spawnPortals()}
  for(const m of PORTALS)m.group.visible=Math.hypot(m.p.x-P.x,m.p.z-P.z)<260;   // o brilho do portal é estático
  const dh=document.getElementById('dghud');   // contagem de inimigos restantes (só no modo criativo)
  if(dh){if(G.dg&&G.creative){const n=G.dg.area.enemies.filter(e=>e.alive).length;dh.style.display='block';dh.textContent='👁 Inimigos restantes: '+n}else dh.style.display='none'}
  updateBarrier();
  updateDungeonMood();
  updateContest();
}
// ---------- dungeon achada pela torre, no tile (mundo novo, etapa 8.9) ----------
// A torre (macro/toll.js, STATE.wt.dung) marca o tile por uma rodada. Ao estar nesse tile aparece UM portal numa clareira (tower:true, tile, r = rodada); entrar e sair
// não gastam ação. Sai junto com a marca no fim da rodada, mas só depois que o jogador deixar a dungeon; limpar a dungeon (baú aberto) desfaz o portal e a marca.
function tilePortalEnsure(){
  if(!DG.ok||G.dg||!mapMundoOn()||!WORLD.win||typeof WORLD.win.node!=='number')return null;
  const node=WORLD.win.node;if(!wtDungeons().includes(node))return null;
  if(!STATE.portals)STATE.portals=[];
  const have=STATE.portals.find(p=>p.tower&&p.tile===node);if(have){if(!PORTALS.find(m=>m.id===have.id))makePortalMesh(have);return have}
  const rng=new RNG((node*7919+STATE.round*104729+(WORLD.seed||0))>>>0),sp=portalSpot(rng);if(!sp)return null;
  const hops=typeof wtGraph==='function'&&wtGraph()?wgHops(wtGraph(),[wtGraph().inicio.id])[node]:0,tier=hops<=2?1:hops<=4?2:3;
  const p={id:(STATE.portalSeq=(STATE.portalSeq||0)+1),x:sp.x+0.5,z:sp.z+0.5,wing:rng.int(0,DG.wings.length-1),tier,reward:portalReward(rng,tier),claimed:false,tower:true,tile:node,r:STATE.round};
  STATE.portals.push(p);makePortalMesh(p);return p;
}
// Fim da rodada (mundo novo): os portais da torre cujo tile deixou de estar marcado somem (o que está sendo explorado fica até o jogador sair).
function portalsExpire(){
  const keep=wtDungeons();
  for(const p of(STATE.portals||[]).filter(q=>q.tower&&!(G.dg&&G.dg.p===q)&&!keep.includes(q.tile)))removePortal(p);
}
// A dungeon do portal foi limpa: a marca do tile some também (STATE.wt.dung[].done).
function dungeonMarkDone(p){const d=(wtX().dung||[]).find(x=>x.tile===p.tile&&x.r===p.r);if(d)d.done=true;if(typeof WM!=='undefined')WM.key=null}

// barreira entre o mundo de cima e o de baixo: quem se aproxima dela (ou a cruza) é devolvido (jogador) ou some (bichos), antes de atravessar
function updateBarrier(){
  if(!DG.ok)return;
  const under=!!(G.dg||G.office);
  if(!P.dead&&!G.noclip){
    if(!under&&P.y<BAR_UP){placePlayerHome();toast('Você voltou para a sua cidade.',2000)}
    else if(under&&P.y>BAR_DOWN){
      const s=G.dg?G.dg.wing.entrance:OFFICE.spawn;P.x=s.x;P.z=s.z;P.y=DG.Y+0.2;P.vy=0;P.camY=P.y;
    }
  }
  const gone=(e,low)=>{if(low?e.y<BAR_UP:e.y>BAR_DOWN){e.alive=false;e.gone=true;scene.remove(e.group);if(e.city&&e.city.aliveEnemies>0)e.city.aliveEnemies--;return true}return false};
  for(const e of ENEMIES){if(!e.alive||e.gone)continue;gone(e,!(e.city&&e.city.kind==='dungeon'))}
  for(const n of NPCS){if(!n.alive||n.gone)continue;if(n.y<BAR_UP&&!(n.city&&n.city.kind==='dungeon')){   // (o refém da dungeon de resgate mora lá embaixo)
n.alive=false;n.gone=true;scene.remove(n.group)}}
  for(const a of ALLIES){if(a.alive&&!a.gone&&a.y<BAR_UP){a.alive=false;a.gone=true;scene.remove(a.group)}}
}
Hooks.on('round',()=>{if(DG.ok&&!G.dg&&!mapMundoOn())spawnPortals();if(mapMundoOn())portalsExpire()});   // mundo novo: dungeons não nascem sozinhas (8.5: só a torre as acha)

// ---------- dungeon dourada (política) e a disputa pelo portal ----------
// Um portal dourado fica no mapa até alguém levar o tesouro (a recompensa é ouro, sem itens). Ao chegar perto, 10 tropas (bandidos e soldados de duas cidades)
// surgem e lutam pelo portal contra você e entre si (isso não é guerra).
const CONTEST={active:false,areas:[]},GOLD_PORTAL_AMT=200;
const goldenPortals=()=>(STATE.portals||[]).filter(p=>p.golden&&!p.claimed);
const markedPortals=()=>(STATE.portals||[]).filter(p=>(p.golden||p.rescue||p.tower)&&!p.claimed&&portalHere(p));   // portais que aparecem no Mapa M e no minimapa (dourado, de resgate e da torre)
const portalColor=p=>p.golden?'#ffd23a':p.rescue?'#5ad0ff':'#b070ff';   // dourado, azul de resgate, roxo da dungeon achada pela torre
function spawnGoldenPortal(c){
  if(!DG.ok)return null;
  if(!STATE.portals)STATE.portals=[];
  const inUse=p=>G.dg&&G.dg.p===p,usedW=new Set(STATE.portals.filter(p=>p.golden||inUse(p)).map(p=>p.wing));
  let wing=-1;for(let k=0;k<DG.wings.length;k++)if(!usedW.has(k)){wing=k;break}
  if(wing<0)return null;
  const rng=new RNG((Math.random()*1e9)|0);
  for(let t=0;t<3000;t++){
    const lax=t>1200?1:0,a=rng.range(0,6.283),r=rng.range(c.half+30,c.half+(lax?160:110)),x=Math.round(c.cx+Math.cos(a)*r),z=Math.round(c.cz+Math.sin(a)*r);
    if(x<12||z<12||x>W-12||z>W-12)continue;
    if(x>DG.rx-12&&x<DG.rx+DG.S+12&&z>DG.rz-12&&z<DG.rz+DG.S+12)continue;
    if(H[z*W+x]<SEA+2||(!lax&&T[z*W+x]!==T_NAT)||(lax&&T[z*W+x]!==T_NAT&&T[z*W+x]!==T_WILD))continue;
    if(Math.abs(H[z*W+x+2]-H[z*W+x])>(lax?2:1)||Math.abs(H[(z+2)*W+x]-H[z*W+x])>(lax?2:1))continue;
    if(WORLD.cities.some(cc=>Math.max(Math.abs(cc.cx-x),Math.abs(cc.cz-z))<cc.half+(lax?12:30)))continue;
    if(WORLD.camps.some(cc=>Math.hypot(cc.cx-x,cc.cz-z)<(lax?14:30)))continue;
    if(typeof ambClash==='function'&&ambClash(x,z,lax))continue;
    if(STATE.portals.some(p=>Math.hypot(p.x-x,p.z-z)<(lax?25:60)))continue;
    if(treeNear(x,z,lax?4:5))continue;
    const clash=STATE.portals.find(p=>p.wing===wing&&!p.golden&&!inUse(p));if(clash)removePortal(clash);   // a ala fica para a dourada
    const d=distHome(x,z),tier=d<150?1:d<270?2:3;
    const p={id:(STATE.portalSeq=(STATE.portalSeq||0)+1),x:x+0.5,z:z+0.5,wing,tier,reward:{type:'resource',res:'gold',amt:GOLD_PORTAL_AMT},claimed:false,golden:true,contested:false,near:c.id};
    if(mapMundoOn()&&WORLD.win&&typeof WORLD.win.node==='number')p.tile=WORLD.win.node;   // mundo novo: o portal dourado vale só neste tile (8.9)
    STATE.portals.push(p);makePortalMesh(p);return p;
  }
  return null;
}
function startContest(p){
  if(CONTEST.active)return;
  p.contested=true;
  // tropas de até 2 facções NPC DIFERENTES que ainda existem (cidade do jogador não manda tropa; facção extinta não luta)
  const rng=new RNG((Math.random()*1e9)|0),seen=new Set(),cs=rng.shuffle(WORLD.cities.filter(c=>!c.home&&c.owner!=='player'&&c.fid&&facOf(c.fid)&&facCities(c.fid).length).slice()).filter(c=>!seen.has(c.fid)&&seen.add(c.fid)).slice(0,2);
  const mk=(name,kind,rank,city)=>({kind,id:800+(STATE.raidSeq=(STATE.raidSeq||0)+1),name,cx:p.x,cz:p.z,y:tH(p.x,p.z),half:30,biome:(city||WORLD.home).biome,rank,hpMul:1,state:'attacking',owner:'enemy',home:false,
    enemies:[],npcs:[],walk:[],flags:[],aliveEnemies:0,totalEnemies:0,leash:999,city:city||WORLD.home});
  const teams=[[mk('Bandidos','raid',1),4],...cs.map(c=>[mk('Tropas de '+facOf(c.fid).name,'contest',c.rank,c),3])];
  const base=rng.range(0,6.283);
  teams.forEach(([a,n],k)=>{
    WORLD.areas.push(a);CONTEST.areas.push(a);
    for(let i=0;i<n;i++){
      const ang=base+k*2.094+rng.range(-0.5,0.5),r=rng.range(10,16),e=spawnEnemy(a,'soldier',p.x+Math.cos(ang)*r,p.z+Math.sin(ang)*r);
      e.aggro=true;e.unseenT=99;e.reactT=0.5;
    }
  });
  CONTEST.active=true;sfx('alarm',0);
  toast('⚔ Bandidos'+(cs.length?' e tropas de '+cs.map(c=>facOf(c.fid).name).join(' e '):'')+' disputam o portal dourado! (Não é guerra.)',6000);
}
// a dourada só vale no turno do comandante em que apareceu: ao fim dele o portal some (com o marcador no mapa/minimapa) e a disputa é desfeita
function expireGolden(){
  for(const p of(STATE.portals||[]).filter(q=>q.golden&&!(G.dg&&G.dg.p===q)))removePortal(p);
  if(CONTEST.active||CONTEST.areas.length){for(const a of CONTEST.areas){for(const e of a.enemies){e.gone=true;e.alive=false;scene.remove(e.group)}a.enemies=[];a.aliveEnemies=0;const i=WORLD.areas.indexOf(a);if(i>=0)WORLD.areas.splice(i,1)}CONTEST.areas=[];CONTEST.active=false}
}
Hooks.on('round',()=>expireGolden());
function updateContest(){
  if(!CONTEST.active){
    if(G.dg||P.dead)return;
    for(const m of PORTALS)if(m.p.golden&&!m.p.contested&&Math.hypot(m.p.x-P.x,m.p.z-P.z)<45){startContest(m.p);break}
    return;
  }
  if(CONTEST.areas.every(a=>a.enemies.every(e=>!e.alive))){
    for(const a of CONTEST.areas){for(const e of a.enemies){e.gone=true;scene.remove(e.group)}a.enemies=[];a.aliveEnemies=0;const i=WORLD.areas.indexOf(a);if(i>=0)WORLD.areas.splice(i,1)}
    CONTEST.areas=[];CONTEST.active=false;toast('✔ A disputa pelo portal dourado terminou. O caminho está livre!',4500);
  }
}

// ---------- minimapa da dungeon: planta da ala (chão claro, rocha escura); marca só a saída e o baú, nunca os inimigos ----------
function wingCanvas(w){
  if(w.cv)return w.cv;
  const N=w.N,cv=document.createElement('canvas');cv.width=cv.height=N;
  const g=cv.getContext('2d');g.fillStyle='#07070b';g.fillRect(0,0,N,N);
  for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(w.g[z*N+x]){g.fillStyle=hash2(x,z,9)>0.5?'#76768a':'#6a6a7e';g.fillRect(x,z,1,1)}
  return w.cv=cv;
}
function drawDungeonMinimap(){
  const d=G.dg,w=d.wing,s=4;
  mmc.imageSmoothingEnabled=false;
  mmc.drawImage(wingCanvas(w),(w.ox-P.x)*s,(w.oz-P.z)*s,w.N*s,w.N*s);
  const dot=(x,z,col)=>{mmc.fillStyle=col;mmc.strokeStyle='#000';mmc.lineWidth=1.5;mmc.beginPath();mmc.rect((x-P.x)*s-4,(z-P.z)*s-4,8,8);mmc.fill();mmc.stroke()};
  dot(w.entrance.x,w.entrance.z,'#c080ff');                               // saída
  if(d.chest&&!d.chest.opened)dot(d.chest.x,d.chest.z,'#ffd23a');        // baú
  if(d.vein&&!d.vein.mined)dot(d.vein.x,d.vein.z,'#ff9a1a');            // veio de ouro (dungeon dourada)
  if(G.creative){mmc.fillStyle='#ff2a2a';for(const e of d.area.enemies)if(e.alive)mmc.fillRect((e.x-P.x)*s-2.5,(e.z-P.z)*s-2.5,5,5)}   // só no modo criativo: inimigos restantes
}

// ---------- ambiente escuro dentro da dungeon ----------
function inDungeonRegion(){return DG.ok&&P.y<UNDER_Y&&P.x>=DG.rx&&P.x<DG.rx+DG.S&&P.z>=DG.rz&&P.z<DG.rz+DG.S}   // só vale no mundo de baixo (em cima da região há mar ou terra normais)
const inDGxz=(x,z)=>false;   // (antes escondia a região; hoje ela fica em outro mundo)
function updateDungeonMood(){
  const inside=inDungeonRegion();
  if(DN.group)DN.group.visible=!inside;
  for(const cl of clouds)cl.visible=!inside;
  if(!inside)return;
  if(inOfficeRoom()){   // escritório: sala fechada, clara e quente
    scene.background.setHex(0x1a130c);scene.fog.color.setHex(0x1a130c);scene.fog.near=30;scene.fog.far=120;
    hemi.intensity=1.05;hemi.color.setHex(0xfff0d8);sun.intensity=0;
    if(DN.torch)DN.torch.intensity=0.5;
    return;
  }
  scene.background.setHex(0x050507);scene.fog.color.setHex(0x050507);scene.fog.near=3;scene.fog.far=40;
  hemi.intensity=0.3;hemi.color.setHex(0x6a6a8a);sun.intensity=0;
  if(DN.torch)DN.torch.intensity=1.7;
}

// ---------- veio de ouro (dungeon dourada) ----------
function addGoldVein(x,y,z,lockedBy){
  const g=new THREE.Group();g.position.set(x,y,z);
  const box=(col,sx,sy,sz,px,py,pz,basic)=>{const m=new THREE.Mesh(GEO_BOX,basic?new THREE.MeshBasicMaterial({color:col}):mat(col));m.scale.set(sx,sy,sz);m.position.set(px,py,pz);g.add(m);return m};
  box(0x4a4a54,2.4,1.1,1.8,0,0.55,0);box(0x5a5a66,1.8,1.5,1.3,0.1,0.95,-0.1);box(0x3a3a44,1.2,1.9,0.9,-0.2,1.3,0);   // rocha
  for(const [px,py,pz,s] of[[0.9,0.9,0.95,0.5],[-0.8,1.2,0.7,0.45],[0.2,1.7,0.5,0.55],[-0.3,0.7,0.95,0.4],[0.7,1.5,-0.5,0.4],[1.0,0.5,0.6,0.35],[-0.7,0.6,-0.8,0.4]])box(0xffc828,s,s,s,px,py,pz,true);   // pepitas de ouro brilhantes
  const glow=new THREE.Mesh(GEO_BOX,new THREE.MeshBasicMaterial({color:0xffc030,transparent:true,opacity:0.18,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(3.4,2.6,2.8);glow.position.set(0,1.1,0);g.add(glow);
  scene.add(g);return{x,y,z,g,lockedBy,mined:false};
}
// minerar o veio: só depois de eliminar os inimigos; entrega a recompensa de ouro do portal
function mineVein(){
  const d=G.dg;if(!d||!d.vein||d.vein.mined)return;
  if(d.area.state!=='cleared'){toast('🔒 Elimine todos os inimigos antes de minerar.',2000);return}
  d.vein.mined=true;d.vein.g.scale.set(0.001,0.001,0.001);d.vein.g.visible=false;
  const p=d.p;if(!p.claimed){p.claimed=true;const got=giveResource(p.reward.res,p.reward.amt);toast('⛏️ Você minerou o veio: '+got+'!',5000)}
  sfx('win',0);
}

// ---------- entrar, lutar e sair ----------
function enterDungeon(p){
  if(G.dg||!DG.ok)return;
  const w=DG.wings[p.wing];
  const area={kind:'dungeon',id:500+p.wing,name:'Dungeon',cx:Math.floor(w.center.x),cz:Math.floor(w.center.z),y:DG.Y,half:24,biome:BIO_ROCK,rank:p.tier+1,hpMul:1,state:'idle',owner:'wild',home:false,
    enemies:[],npcs:[],walk:[],flags:[],aliveEnemies:0,totalEnemies:0,leash:70};
  G.dg={p,ret:{x:P.x,y:P.y,z:P.z,yaw:P.yaw},area,chest:null,wing:w};
  WORLD.areas.push(area);
  populateWing(p,w,area);
  // baú do chefe: trancado até todos os inimigos morrerem. Fica no centro da sala (os pilares ficam nos cantos) e longe de qualquer bloco
  let cx=w.boss.x,cz=w.boss.z;
  for(let r=0;r<=4;r+=1){let ok=false;for(let k=0;k<(r?8:1)&&!ok;k++){const a=k*0.785,x=w.boss.x+Math.cos(a)*r,z=w.boss.z+Math.sin(a)*r;if(!Col.near(x-1,z-1,x+1,z+1).some(b=>b.y1>DG.Y+0.3&&b.y0<DG.Y+2)){cx=x;cz=z;ok=true}}if(ok)break}   // livre de pilares e caixas (o teto não conta)
  const ang=Math.atan2(w.entrance.x-cx,w.entrance.z-cz);
  if(p.golden){   // dungeon dourada: um VEIO DE OURO para minerar (a recompensa em ouro) e, perto dele, um baú comum com uma única relíquia
    G.dg.vein=addGoldVein(cx,DG.Y,cz,area);
    if(!p.relicTaken){
      let rx=cx+3,rz=cz;
      for(const [dx,dz] of[[3,0],[-3,0],[0,3],[0,-3],[3,3],[-3,-3],[3,-3],[-3,3]])if(!Col.near(cx+dx-1,cz+dz-1,cx+dx+1,cz+dz+1).some(b=>b.y1>DG.Y+0.3&&b.y0<DG.Y+2)){rx=cx+dx;rz=cz+dz;break}
      const rc=addChest(rx,DG.Y,rz,ang,0,area);rc.fixedLoot=[['reliquia',1]];rc.onOpen=()=>{p.relicTaken=true};G.dg.chest=rc;
    }
  }else if(p.rescue){gevRescueEnter(p,w,area,cx,cz,ang)}   // portal de resgate (F5c): baú comum de acampamento e o refém numa jaula (globalev.js)
  else{const ch=addArcaneChest(cx,DG.Y,cz,ang,40+30*p.tier,area);ch.dg=p;ch.lootKey='chest_dungeon';G.dg.chest=ch}
  P.x=w.entrance.x;P.z=w.entrance.z;P.y=DG.Y+0.2;P.vy=0;P.vx=P.vz=0;P.camY=P.y;P.yaw=Math.atan2(-(w.boss.x-w.entrance.x),-(w.boss.z-w.entrance.z));
  G.dgPad=w.entrance;
  {   // pedra de saída: disco de pedra com brilho roxo
    const g=new THREE.Group();g.position.set(w.entrance.x,DG.Y+0.08,w.entrance.z);
    const disc=new THREE.Mesh(GEO_BOX,mat(0x4a4a56));disc.scale.set(2.4,0.12,2.4);g.add(disc);
    const gl=new THREE.Mesh(new THREE.RingGeometry(0.6,1.0,24),new THREE.MeshBasicMaterial({color:0xb070ff,transparent:true,opacity:0.8,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.y=0.1;g.add(gl);
    const bm=new THREE.Mesh(GEO_BOX,new THREE.MeshBasicMaterial({color:0xa060ff,transparent:true,opacity:0.18,depthWrite:false}));bm.scale.set(0.5,3.5,0.5);bm.position.y=1.8;g.add(bm);
    scene.add(g);G.dgPadMesh=g;
  }
  if(p.tower)toast(TXT_DG_ENTER,4000);   // dungeon achada pela torre (8.9)
  else if(p.rescue)toast('🌀 Resgate: elimine os inimigos, abra o baú e a jaula do refém.',6000);else toast('🌀 Dungeon '+(p.golden?'dourada ':'')+'nível '+p.tier+' — elimine os inimigos e '+(p.golden?'minere o veio de ouro do fundo (e abra o baú da relíquia)':'abra o baú do fundo')+'. Recompensa: '+rewardText(p),6000);
}
// ponto livre dentro da ala: piso (nunca parede) e sem pilares, caixas ou escombros por perto; busca em espiral a partir do ponto pedido
function dgFreeSpot(w,x,z,r,hgt,minRad){
  const N=w.N,cell=(px,pz)=>{const i=Math.floor(px-w.ox),j=Math.floor(pz-w.oz);return i>=0&&j>=0&&i<N&&j<N&&w.g[j*N+i]===1};
  for(let rad=minRad||0;rad<=12;rad+=0.5){
    const n=rad===0?1:Math.max(8,Math.round(rad*5));
    for(let k=0;k<n;k++){
      const a=k/n*6.283+rad,px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad;
      if(!cell(px,pz)||!cell(px+r,pz)||!cell(px-r,pz)||!cell(px,pz+r)||!cell(px,pz-r))continue;
      probe(px,pz,r,DG.Y+0.1,hgt,0.5);if(!GR.blocked)return[px,pz];
    }
  }
  return[x,z];
}
function populateWing(p,w,area){
  const plan={1:['spider','spider','hound','hound','bot'],2:['spider','spider','scorpion','scorpion','hound','hound','bot','bot'],3:['spider','spider','spider','scorpion','scorpion','scorpion','bot','bot','bot','brute']}[p.tier];
  const pts=w.spawns.slice().sort(()=>Math.random()-0.5),dead=p.dead||[];
  // quem já foi eliminado em visitas anteriores continua morto (a dungeon fica como estava)
  plan.forEach((t,i)=>{if(dead.includes(i))return;const s=pts[i%pts.length],f=dgFreeSpot(w,s.x,s.z,0.7,1.8),e=spawnEnemy(area,t,f[0],f[1]);e.dgIdx=i;e.y=DG.Y});
  if(!dead.includes(plan.length)){const bf=dgFreeSpot(w,w.boss.x-3,w.boss.z-3,1.6,3.2),e=spawnEnemy(area,p.tier===1?'scorpion':p.tier===2?'brute':'golem',bf[0],bf[1]);e.dgIdx=plan.length;e.y=DG.Y}   // chefe
  if(area.aliveEnemies<=0)area.state='cleared';
}
function leaveDungeon(noTeleport){
  const d=G.dg;if(!d)return;
  // guarda quem foi eliminado (as mortes persistem; não dá para farmar a dungeon)
  d.p.dead=[...new Set([...(d.p.dead||[]),...d.area.enemies.filter(e=>!e.alive&&e.dgIdx!==undefined).map(e=>e.dgIdx)])];
  for(const e of d.area.enemies){if(e.alive){e.alive=false}e.gone=true;scene.remove(e.group)}
  d.area.enemies=[];d.area.aliveEnemies=0;
  const ai=WORLD.areas.indexOf(d.area);if(ai>=0)WORLD.areas.splice(ai,1);
  if(d.chest){const k=WORLD.chests.indexOf(d.chest);if(k>=0)WORLD.chests.splice(k,1);scene.remove(d.chest.g)}
  if(d.vein)scene.remove(d.vein.g);
  if(d.cage)gevRescueLeave(d);
  const p=d.p;G.dg=null;G.dgPad=null;if(G.dgPadMesh){scene.remove(G.dgPadMesh);G.dgPadMesh=null}
  if(!noTeleport){P.x=d.ret.x;P.z=d.ret.z;P.y=d.ret.y+0.3;P.vy=0;P.camY=P.y;P.yaw=d.ret.yaw}
  if(p.claimed){removePortal(p);if(p.tower)dungeonMarkDone(p);toast('O portal se desfez depois de entregar sua recompensa.',3500)}
  else toast('Você saiu da dungeon. O portal continua aberto (os inimigos voltam se você entrar de novo).',3500);
}
// chamado quando o baú de uma dungeon é aberto: entrega a recompensa do portal
function dungeonChestOpened(ch){
  const p=ch.dg;if(!p||p.claimed)return;p.claimed=true;
  const r=p.reward;
  if(r.type==='resource'){const got=giveResource(r.res,r.amt);toast('🌀 Recompensa do portal: '+got+'!',5000)}
  else if(r.type==='relic'){const t=invGive([['reliquia',1]]);toast('🌀 Recompensa do portal: 🏺 Relíquia! '+t,5000)}
  else{
    const idx=rollLegendary();
    if(idx>=0){STATE.legend[idx]=true;if(!weaponHere(idx))giveWeapon(idx,true);toast('🌀 ★ '+WEAPONS[idx].name+' LENDÁRIA! +50% de dano',6000);invChanged()}
    else{Ledger.add('gold',300);toast('🌀 Todas as armas já são lendárias: +◉300',4000)}
  }
  sfx('win',0);
}
function rollLegendary(){
  const c=[];for(let i=1;i<WEAPONS.length;i++)if(!STATE.legend[i])c.push(i);
  if(!c.length&&!STATE.legend[0])c.push(0);
  return c.length?c[Math.floor(Math.random()*c.length)]:-1;
}
const legendMul=i=>(STATE.legend&&STATE.legend[i])?1.5:1;
const wName=i=>WEAPONS[i].name+((STATE.legend&&STATE.legend[i])?' ★':'');
