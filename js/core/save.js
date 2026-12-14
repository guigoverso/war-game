'use strict';
// ---------- Salvar e carregar ----------
// O mundo (terreno, cidades, estradas) é refeito pela semente; o que muda no jogo é guardado por cima como "deltas":
// jogador, armas, exército, cidades conquistadas, acampamentos, baús, missões, hora do dia e o STATE (recursos, rodada...).
// Limite conhecido: soldados e animais vivos não são guardados com posição; ao carregar, o mundo nasce com os habitantes iniciais.
const SAVE_SLOTS=3;
const saveKey=i=>'fc_save_'+i;
const chestKey=ch=>Math.round(ch.x)+','+Math.round(ch.z);

function collectSave(){
  const army=Object.assign({},ARMY);delete army.city;
  const mw=mapMundoOn();if(mw)mundoMarksSave();   // mundo novo: baús e acampamentos vão para a ficha do tile carregado (mapwin.js), não para o topo do save
  return {
    v:SAVE_VERSION,savedAt:new Date().toISOString(),seed:WORLD.seed,bio:G.startBio||'',creative:!!G.creative,
    flags:{god:!!G.god,infAmmo:!!G.infAmmo,noReload:!!G.noReload,won:!!G.won},
    player:(G.dg||G.office)?(r=>({x:r.x,y:r.y,z:r.z,yaw:r.yaw,pitch:P.pitch,hp:P.hp,maxhp:P.maxhp,armor:P.armor,coins:P.coins}))(G.dg?G.dg.ret:G.office.ret)   // dentro da dungeon ou do escritório, salva a posição de onde veio
      :{x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch,hp:P.hp,maxhp:P.maxhp,armor:P.armor,coins:P.coins},
    weapons:{owned:WS.owned.slice(),mag:WS.mag.slice(),reserve:WS.reserve.slice(),cur:WS.cur},
    army,allies:allyCount(),
    cities:mw?[]:WORLD.cities.map(c=>({id:c.id,owner:c.owner})),
    camps:mw?[]:WORLD.camps.map(c=>({id:c.id,gone:!!c.gone,goneAt:c.goneAt,completed:!!c.completed,cleared:c.state==='cleared',cageOpened:!!(c.cage&&c.cage.opened)})),
    chests:mw?[]:WORLD.chests.filter(c=>c.opened).map(chestKey),
    time:{t:DN.t,days:DN.days},
    state:Object.assign(JSON.parse(JSON.stringify(STATE)),{bat:batSaved()})   // batalhão: com batalha em curso grava a foto de antes dela
  };
}

// migra um salvamento antigo para a versão atual (cada versão nova acrescenta um passo aqui)
// Regras para cada fase nova: some 1 ao SAVE_VERSION (state.js), acrescente um passo "if(d.v<N)" abaixo e só ACRESCENTE campos (ausentes = padrão).
// migrateSave devolve null se o salvamento é inutilizável; saveProblem() diz o motivo, para a janela mostrar algo melhor que "vazio".
function saveProblem(d){
  if(!d||typeof d!=='object'||Array.isArray(d))return 'corrompido';
  if(typeof d.v!=='number'||!(d.v>=1))return 'sem versão';
  if(d.v>SAVE_VERSION)return 'de uma versão mais nova do jogo';
  if(d.seed===undefined||!d.player||!d.weapons)return 'incompleto';
  return null;
}
function migrateSave(d){
  if(saveProblem(d))return null;
  if(d.v<2){d.v=2}   // v2 acrescentou inventário e durabilidade dentro de state (ausentes = padrão)
  if(d.v<3){d.v=3}   // v3 acrescentou bônus de comida, vendedores e a vara de pescar (ausentes = padrão)
  if(d.v<4){d.v=4}   // v4: armas viram itens (barra 1–6), atalhos 7–9 guardam pilhas e há cardumes de pesca (ausentes = padrão)
  if(d.v<5){d.v=5}   // v5: portais, armas lendárias, cidades queimadas e controle de raids (ausentes = padrão)
  if(d.v<6){d.v=6}   // v6: rodadas, turno do líder, tipos de cidade, rotas de caravana e capital (ausentes = padrão)
  if(d.v<7){d.v=7}   // v7: armazém por cidade (suprimentos viram itens); o estoque geral antigo de alimentos/minério/madeira é descartado
  if(d.v<8){d.v=8}   // v8: nível das cidades do jogador (rd.clv) e ações do líder gastas por tipo; ligações por estrada e litoral vêm da semente (ausentes = padrão)
  if(d.v<9){d.v=9}   // v9: motor de políticas (state.pol: pending, fx, queue, cool, log); ausente = nenhuma política ativa
  if(d.v<10){d.v=10}   // v10: facções (state.fac = nome, cor e bandeira do jogador); as facções NPC vêm da semente (ausente = padrão)
  if(d.v<11){d.v=11}   // v11: relações com as facções (state.rel: valor, aliança, guerra, reparação); ausente = todas neutras (5)
  if(d.v<12){d.v=12}   // v12: missões novas (state.ms: quadro por cidade, ofertas de facção, aceitas e ativa); as missões antigas (quadro e ativa) são descartadas
  if(d.v<13){d.v=13}   // v13: relações entre facções NPC (state.frel: só o que mudou; ausente = valor da semente), registro de propagação (state.flog) e rotas NPC (state.rd.nroutes)
  if(d.v<14){d.v=14}   // v14: rebelião de cidades NPC (state.reb: rebelião em andamento, facções novas e cidades que mudaram de facção); ausente = nenhuma
  if(d.v<15){d.v=15}   // v15: o log de políticas guarda 'data' (para rever a política decidida); ausente = sem dados
  if(d.v<16){d.v=16}   // v16: eventos entre facções NPC (state.fev: intervalos por par, travas de casamento e mediação na fila) e relatório da rodada atual (state.rd.now); ausente = nada
  if(d.v<17){d.v=17}   // v17: reuniões das facções (state.meet: última reunião, efeito ativo, visuais dos líderes, proposta e votos comprados); ausente = nenhuma
  if(d.v<18){d.v=18}   // v18: eventos globais (state.gev: última rodada, embargos e resgate em andamento), reserva de soldados (army.reserve) e modificadores de suprimento (rd.fmods); ausente = nada
  if(d.v<19){d.v=19}   // v19: facções destruídas (state.deadFacs), r.allyHit/r.repDone nas relações; ausente = nada
  if(d.v<20){d.v=20}   // v20: POIs permanentes (state.pois: dono de cada POI que mudou); ausente = donos de origem
  if(d.v<21){d.v=21}   // v21: state.poiX (POIs limpos à espera de decisão, adiamentos, vigia e quarto da taverna); ausente = nada
  if(d.v<22){d.v=22}   // v22: state.war (fadiga, campanhas, operações e ataques pendentes da guerra); ausente = sem guerra
  if(d.v<23){d.v=23}   // v23: state.tiles (por tile: dono, diferenças da semente, POIs de guerra, estoque); ausente = nada
  if(d.v<24){d.v=24}
  if(d.v<25){d.v=25}   // v25: STATE.tiles[chave].cerco/cicatriz/tomado (cerco e cicatrizes de batalha); ausente = nenhum   // v24: state.bat (batalhões: id, tile, dono, soldados por tipo, munição); ausente = nenhum
  if(d.v<26){if(d.army){d.army.max=ARMY_MAX_SOLDIERS;delete d.army.reserve}d.v=26}   // v26: teto único de 50 soldados e fim da reserva antiga (army.reserve some); army.recr = recrutados por lugar na rodada (ausente = nenhum)
  if(d.v<27){d.v=27}   // v27: state.wt (turno do mapa mundi: pool de ações, batalhão ativo, atores e encontro); ausente = estado novo
  if(d.v<28){d.v=28}   // v28 (etapa 8.1): state.wg (grafo do mundo, wgPack), wt.mv/local/spawn/entry (relógio e tile carregado), bat.de e marcas do tile
                       // (tiles[k].dif.loot/acamp, só com ?mundo=1); ausente = grafo gerado da semente e tile = cidade inicial
  if(d.v<29){if(d.wt&&d.wt.born===undefined)d.wt.born=(d.bat&&d.bat.seq)||0;d.v=29}   // v29 (etapa 8.2): wt.born = batalhões do jogador já criados (o primeiro do jogo é grátis); save antigo com batalhões conta como já criado
  if(d.v<30){d.v=30}   // v30 (etapa 8.4): state.tiles[chave].cidade (ficha econômica e nível da cidade de cada tile) e state.rd.shared.gain (últimos ganhos do armazém); ausentes = padrão. O cofre antigo vira saldo no mundo novo (shOf)
  if(d.v<31){d.v=31}   // v31 (etapa 8.5): state.tiles[chave].poi (donos e estado dos POIs de cada tile) e state.wt.tow/dung (usos da torre e dungeons achadas); ausentes = padrão
  if(d.v<32){d.v=32}   // v32 (etapa 8.7, raids): state.wt.calm e actors[].raid (raid em marcha ou sitiando) e state.tiles[chave].humor/fogo (humor da cidade e chamas do saque); ausentes = padrão (0, sem chamas, sem raid)
  if(d.v<33){d.v=33}   // v33 (etapa 8.8, missões): state.ms.city passa a ter chave 'w'+tile no mundo novo e missão ganha destTile/due (ausentes = sem prazo, sem tile); sem ajuste, msNormalize cobre
  if(d.v<34){d.v=34}   // v34 (etapa 8.9): state.wt.reb (rebelião do tile em curso) e wt.rebLast, state.tiles[chave].noReb, wt.dung[].done e portais com tower/tile/r (dungeon do tile); ausentes = sem rebelião, sem portal
  if(d.v<35){d.v=35}   // v35 (feature 17, T1): state.bat.list[].nome (nome do batalhão do jogador); ausente = nome padrão por ordem (batApply)
  if(d.v<36){d.v=36}   // v36 (feature 17, T3): state.tiles[chave].mf (mini-facção local do tile: nomes, personalidade, requisito, bandeira, sorteio dos POIs de bandidos); ausente = criada ao primeiro uso (mfEnsureAll)
  if(d.v<37){d.v=37}   // v37 (feature 17, T4): state.wt.mfq (fila do cartão de anexar) e wt.mfAnx; na ficha mf: card, paid, fav, favLeft, favOk, war, shot; state.tiles[chave].ress e raidOf; missões src 'mf'. Ausentes = nada pendente
  // if(d.v<38){ ...ajustes...; d.v=38 }
  return d;
}

// lê um espaço: {d} se está tudo certo, {empty:true} se vazio, {bad:'motivo'} se existe mas não pode ser usado
function readSaveEx(i){
  let raw;try{raw=localStorage.getItem(saveKey(i))}catch(e){return{empty:true}}
  if(!raw)return{empty:true};
  let j;try{j=JSON.parse(raw)}catch(e){return{bad:'corrompido'}}
  const why=saveProblem(j);if(why)return{bad:why};
  try{return{d:migrateSave(j)}}catch(e){console.error(e);return{bad:'erro ao atualizar'}}
}
function readSave(i){return readSaveEx(i).d||null}
function writeSave(i){
  try{
    let json=JSON.stringify(collectSave());
    try{const old=localStorage.getItem(saveKey(i));if(old)localStorage.setItem(saveKey(i)+'_bak',old)}catch(e){}   // cópia do salvamento anterior (um nível de desfazer)
    localStorage.setItem(saveKey(i),json);return true
  }catch(e){console.error(e);return false}
}
function deleteSave(i){try{localStorage.removeItem(saveKey(i));localStorage.removeItem(saveKey(i)+'_bak')}catch(e){}}
function saveSummary(d){
  if(!d)return null;
  const dt=new Date(d.savedAt),cities=(d.cities||[]).filter(c=>c.owner==='player').length;
  return dt.toLocaleDateString('pt-BR')+' '+dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' • semente '+d.seed+' • rodada '+((d.state&&d.state.round)||1)+' • ◉ '+Math.floor(d.player.coins)+' • cidades '+cities+'/'+(d.cities||[]).length+(d.creative?' • criativo':'');
}

// aplica um salvamento depois que o mundo da semente foi gerado e povoado
function applySave(d){
  const f=d.flags||{};
  G.won=!!f.won;G.god=!!f.god;G.infAmmo=!!f.infAmmo;G.noReload=!!f.noReload;
  // estado geral (recursos, rodada...)
  resetState();
  const s=d.state||{};STATE.round=s.round===undefined?1:s.round;STATE.phase=s.phase||'commander';STATE.res=Object.assign({food:0,ore:0,wood:0},s.res||{});
  if(s.inv)STATE.inv=s.inv;if(s.dur)STATE.dur=s.dur;if(s.buffs)STATE.buffs=s.buffs;if(s.vendors)STATE.vendors=s.vendors;if(s.fishGone)STATE.fishGone=s.fishGone;
  STATE.portals=s.portals||[];STATE.portalSeq=s.portalSeq||0;STATE.portalDay=s.portalDay;STATE.legend=s.legend||{};STATE.burnt=s.burnt||{};STATE.raidDay=s.raidDay||0;STATE.raidLast=s.raidLast===undefined?-9:s.raidLast;
  if(!(s.portals&&s.portals.length)&&s.portalDay===undefined)STATE.portalDay=undefined;   // salvamento antigo: os portais nascem na hora
  if(s.pol)STATE.pol=s.pol;normalizePol();   // políticas: carta pendente, efeitos ativos, fila do turno do Comandante, recargas
  batApply(s.bat);   // batalhões (macro/battalion.js)
  wtApply(s.wt);   // turno do mapa mundi (macro/worldturn.js)
  if(s.wg)STATE.wg=s.wg;   // grafo do mundo (já lido antes da geração, em startGame)
  STATE.tiles=s.tiles||{};   // estado dos tiles (macro/tilestate.js)
  if(s.frel)STATE.frel=s.frel;if(s.flog)STATE.flog=s.flog;
  if(s.fev)STATE.fev=s.fev;if(s.meet)STATE.meet=s.meet;if(s.gev)STATE.gev=s.gev;   // eventos entre facções NPC e reuniões   // eventos entre facções NPC (facevents.js)
  STATE.deadFacs=s.deadFacs||[];if(s.reb)STATE.reb=s.reb;rebApply();   // facções novas e cidades trocadas (rebellion.js)
  const tp=mapMundoOn()?mundoPoiTake():null;STATE.pois=tp?tp.pois:(s.pois||{});STATE.poiX=Object.assign({clr:{},vigil:{},room:null,done:{},seen:{}},tp?tp.x:(s.poiX||{}));poiApply();   // mundo novo: POIs do tile que abre (poisite.js)
  warApply(s.war);   // POIs permanentes: donos que mudaram (pois.js)
  if(s.rel)STATE.rel=s.rel;   // relações com as facções NPC
  warFrontRestore();   // POIs de guerra da frente (warfront.js): precisam das relações (poiLive) e dos donos salvos
  if(s.fac)STATE.fac=Object.assign(STATE.fac||{},s.fac);   // identidade do jogador (nome, cor, bandeira)
  if(s.rd)STATE.rd=s.rd;   // rodadas: tipos de cidade, entregas, rotas, nível da capital (o que faltar é completado por initEconomy)
  normalizeInv();refreshBuffs();   // inventário e durabilidade (salvamentos antigos usam os padrões)
  const mk=mapMundoOn()?mundoMarks():null;   // mundo novo: as marcas vêm da ficha do tile carregado (mapwin.js)
  // cidades conquistadas
  for(const sc of mk?[]:d.cities||[]){
    const c=WORLD.cities[sc.id];if(!c||sc.owner!=='player'||c.owner==='player')continue;
    c.owner='player';c.state='conquered';facSetFlag(c);
    for(const e of c.enemies)if(e.alive){e.alive=false;e.gone=true;scene.remove(e.group)}
    c.aliveEnemies=0;
  }
  refreshFactionLook();   // a identidade do jogador pode ter mudado: recolore as bandeiras
  // acampamentos
  for(const sc of mk?mk.camps:d.camps||[]){
    const c=WORLD.camps.find(k=>k.id===sc.id);if(!c)continue;
    if(sc.gone&&!c.gone){despawnCamp(c);c.goneAt=sc.goneAt;continue}
    if(c.gone)continue;
    if(sc.cleared&&c.state!=='cleared'){
      for(const e of c.enemies)if(e.alive){e.alive=false;e.gone=true;scene.remove(e.group)}
      c.aliveEnemies=0;c.state='cleared';c.flagMat.color.setHex(0x2a6aff);
    }
    if(sc.cageOpened&&c.cage&&!c.cage.opened){
      const cg=c.cage;cg.opened=true;cg.box.y0=-50;cg.box.y1=-49;cg.t=1;cg.door.rotation.y=cg.yb+cg.th;
      const h=c.hostage;if(h&&h.alive){h.alive=false;h.gone=true;scene.remove(h.group)}
    }
    c.completed=!!sc.completed;
  }
  // baús abertos
  const open=new Set(mk?mk.chests:d.chests||[]);
  for(const ch of WORLD.chests)if(open.has(chestKey(ch))){ch.opened=true;ch.open=1;ch.lid.rotation.x=-1.9}
  // missões (STATE.ms já veio com o STATE; aqui só religa os acampamentos das missões e recomeça as matilhas)
  if(s.ms)STATE.ms=s.ms;msAfterLoad();
  // hora do dia
  if(d.time){DN.t=d.time.t;DN.days=d.time.days}
  // jogador
  const p=d.player;
  P.x=p.x;P.y=p.y;P.z=p.z;P.yaw=p.yaw;P.pitch=p.pitch;P.hp=p.hp;P.maxhp=p.maxhp;P.armor=p.armor;P.coins=p.coins;
  P.vx=P.vz=P.vy=0;P.camY=P.y;P.dead=false;P.crouch=false;
  // armas
  const w=d.weapons;
  WS.owned=w.owned.slice();WS.mag=w.mag.slice();WS.reserve=w.reserve.slice();WS.cur=w.cur;WS.rod=false;WS.none=false;
  reconcileWeapons();   // as armas viram itens (barra 1–6 ou bolsa) se o salvamento for antigo; depois equipa uma válida
  if(STATE.inv.wbar.includes(wItemId(w.cur)))selectWeapon(w.cur);
  // exército
  Object.assign(ARMY,d.army||{});ARMY.city=null;ARMY.max=ARMY_MAX_SOLDIERS;delete ARMY.reserve;
  const hm=WORLD.home,bk=hm.barracks||{x:hm.cx,z:hm.cz};
  for(let i=0;i<(d.allies||0);i++){const a=spawnAlly(bk.x,bk.z,hm);if(ARMY.vest)giveAllyVest(a)}
  applyArmyStats();
  buildNav();   // as mudanças (acampamentos removidos, cidades conquistadas) alteram a navegação
}

// ---------- janela de salvar/carregar ----------
const SaveUI={
  win:null,mode:'game',
  open(mode){
    SaveUI.mode=mode||'game';
    if(!SaveUI.win)SaveUI.win=UI.window({title:'💾 Salvar e carregar',width:520,z:40,buttons:[{label:'Fechar',cls:'gold'}]});
    SaveUI.render();SaveUI.win.open();
  },
  render(){
    const body=SaveUI.win.body;body.innerHTML='';
    const note=document.createElement('p');
    note.textContent=SaveUI.mode==='game'?'Escolha um espaço para salvar ou carregar. Soldados e animais vivos nascem de novo ao carregar.':'Escolha um jogo salvo para continuar.';
    body.appendChild(note);
    for(let i=1;i<=SAVE_SLOTS;i++){
      const rs=readSaveEx(i),d=rs.d||null,row=document.createElement('div');row.className='saverow';
      const info=document.createElement('div');info.className='saveinfo';
      info.innerHTML='<b>Espaço '+i+'</b><br><span>'+(d?saveSummary(d):rs.bad?'⚠ salvamento '+rs.bad+' (não pode ser carregado)':'vazio')+'</span>';
      row.appendChild(info);
      if(SaveUI.mode==='game'){
        row.appendChild(UI.button('Salvar','gold',()=>{
          const doSave=()=>{if(writeSave(i)){toast('💾 Jogo salvo no espaço '+i,2000)}else toast('Não foi possível salvar (armazenamento cheio ou bloqueado)',3000);SaveUI.render()};
          if(d||rs.bad)UI.confirm('Sobrescrever o espaço '+i+'?',doSave,'Sobrescrever');else doSave();
        }));
      }
      const lb=UI.button('Carregar','alt',()=>{
        const go=()=>loadSlot(i);
        if(SaveUI.mode==='game')UI.confirm('Carregar o espaço '+i+'? O progresso não salvo será perdido.',go,'Carregar');else go();
      });
      if(!d)lb.disabled=true;row.appendChild(lb);
      const db=UI.button('Apagar','red',()=>UI.confirm('Apagar o espaço '+i+'?',()=>{deleteSave(i);SaveUI.render()},'Apagar'));
      if(!d)db.disabled=true;row.appendChild(db);
      body.appendChild(row);
    }
  }
};

// carrega um espaço: se já há partida em andamento, recarrega a página e inicia direto do salvamento
function loadSlot(i){
  const d=readSave(i);if(!d){toast('Espaço vazio ou salvamento incompatível',2500);return}
  try{sessionStorage.setItem('fc_loadslot',String(i))}catch(e){}
  if(G.running)location.reload();else startFromSave(i);
}
function startFromSave(i){
  const d=readSave(i);if(!d)return;
  $('seed').value=String(d.seed);$('biosel').value=d.bio||'';
  if(SaveUI.win)SaveUI.win.close();
  startGame(!!d.creative,d);
}
