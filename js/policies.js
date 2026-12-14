'use strict';
// ---------- Motor de decisões e Políticas locais (Fase 4B) ----------
// Uma "política" é um cartão sorteado no começo do turno do Líder (30% por rodada): narrativa + 3 opções (A, B, C).
// Cada opção tem um tipo (buff, debuff, buff+debuff, neutro), pode custar ouro, aplica efeitos na hora e/ou depois que o turno do Comandante começa (onStart).
// O mesmo motor servirá aos Eventos globais e às Reuniões (Fase 5): só muda quem sorteia os cartões.
// Textos e números aprovados: docs/politicas-locais.md.
//
// Como acrescentar uma política (tudo em dados, sem mexer no motor):
//   definePolicy({id,name,city:true|false,cityOk(c),cond(),cool:rodadas,weight,text(c),options:[{k:'A',label,type,eff(c),cost:{gold:n},can(ctx),preview(ctx),apply(ctx),onStart(ctx)}]})
//   cost: o jogador pode pagar mesmo sem ter o ouro; o saldo fica negativo (dívida) e ele sofre os efeitos dela (compras bloqueadas).
//   apply(ctx) roda na hora; onStart(ctx) roda quando o turno do Comandante começa (teleporte, combate, soldados). ctx.fx({t,c,p,left,txt}) cria um efeito temporário.
// Efeitos temporários (STATE.pol.fx, duram POL.dur rodadas): t = 'need' (p.mul, p.sel=recurso) • 'noTax' • 'noProd' • 'price' (p.mul, p.sel=tipo de preço) • 'gold' (p.add por rodada, no cofre) • outros nomes servem de bandeira (polFlag).
const POL={chance:0.30,dur:1,defs:[],byId:{}};
const polDurTxt=()=>POL.dur+(POL.dur>1?' rodadas':' rodada');
const POL_TYPE={buff:{n:'Buff',col:'#9fe89f'},debuff:{n:'Debuff',col:'#ff9a9a'},both:{n:'Buff + Debuff',col:'#ffd23a'},neutral:{n:'Neutro',col:'#c8c8c8'}};
function definePolicy(d){
  if(!d.options||(d.options.length!==3&&d.id!=='dourada'&&!d.flex))console.warn('política '+d.id+': precisa de 3 opções');
  else if(!d.options.some(o=>!o.cost))console.warn('política '+d.id+': ao menos uma opção deve ser gratuita (ou o jogador pode ficar preso)');
  POL.defs.push(d);POL.byId[d.id]=d;return d;
}
Hooks.on('resetState',()=>{STATE.pol={pending:null,extra:[],fx:[],queue:[],cool:{},log:[]}});   // extra: políticas devidas no mesmo turno, à espera da vez
function normalizePol(){const p=STATE.pol||(STATE.pol={});if(!p.fx)p.fx=[];if(!p.queue)p.queue=[];if(!p.cool)p.cool={};if(!p.log)p.log=[];if(!p.extra)p.extra=[];if(p.pending===undefined)p.pending=null}

// ---------- efeitos temporários ----------
const polAll=(t,cid)=>(STATE.pol&&STATE.pol.fx||[]).filter(f=>f.t===t&&(f.c===undefined||f.c<0||cid===undefined||f.c===cid));
const polSel=(f,sel)=>f.p===undefined||f.p.sel===undefined||sel===undefined||f.p.sel===sel;
const polMul=(t,cid,sel)=>polAll(t,cid).filter(f=>polSel(f,sel)).reduce((m,f)=>m*((f.p&&f.p.mul)||1),1);
const polFlag=(t,cid)=>polAll(t,cid).length>0;
function polAddFx(spec){
  const f={pid:spec.pid||'',t:spec.t,c:spec.c===undefined?-1:spec.c,p:spec.p||{},left:spec.left||POL.dur,txt:spec.txt||spec.t};f.dur=f.left;   // dur: duração total (o resumo lista os efeitos de mais de uma rodada)
  STATE.pol.fx.push(f);return f;
}
// preço: efeitos 'price' (ex.: lojas mais baratas). sel = tipo de preço (weapon, ammo, vest, upgrade, heal, buy, tavern, recruit, soldierup, repair) ou todos
addPriceFx('pol',ctx=>polAll('price',ctx.city?ctx.city.id:undefined).filter(f=>polSel(f,ctx.kind==='healhp'?'heal':ctx.kind)).map(f=>({txt:f.txt,mul:(f.p&&f.p.mul)||1})),80);

// ---------- fim de rodada: rendas por rodada e duração ----------
Hooks.on('round',()=>{
  const P=STATE.pol;if(!P||!STATE.rd)return;
  const rep={push:rdNow};   // rendas dos efeitos ativos: acontecem na rodada que começa
  for(const f of P.fx){
    if(f.t==='routeProd')for(const id of[f.p.a,f.p.b]){const c=WORLD.cities[id];if(c&&c.owner==='player'&&!polFlag('noProd',id)){const g=prodAdd(c,focusOf(c),f.p.add);rep.push('📜 '+f.txt+': +'+g+' em '+c.name+'.')}}
    if(f.t==='gold'&&f.p.add){goldIn(f.p.add);rep.push('📜 '+f.txt+': +◉'+f.p.add+' no cofre.')}
    f.left--;
  }
  for(const f of P.fx.filter(x=>x.left<=0))rep.push('📜 Terminou: '+f.txt+'.');
  P.fx=P.fx.filter(f=>f.left>0);
});

// ---------- sorteio ----------
function polCooling(key){return((STATE.pol.cool[key])||0)>STATE.round}
function polCandidates(){
  const out=[];
  for(const d of POL.defs){
    if(d.off||d.noRoll||(d.cond&&!d.cond()))continue;   // noRoll: política que só acontece por consequência (nunca sorteada)
    if(!d.city){if(!polCooling(d.id))out.push({d,city:null});continue}
    for(const c of playerCities())if((!d.cityOk||d.cityOk(c))&&!polCooling(d.id+':'+c.id))out.push({d,city:c});
  }
  return out;
}
// sorteio determinístico pela semente e pela rodada (recarregar o jogo não "rerrola" a política)
// a política NÃO abre sozinha: surge uma notificação no canto superior direito e o jogador abre o cartão quando quiser (livro, na mesa)
function polDraw(force){   // o sorteio da rodada (sem efeitos): {d,city} ou null
  const P=STATE.pol,rng=new RNG((WORLD.seed*131+STATE.round*7919+17)>>>0);
  if(!force&&!rng.chance(POL.chance))return null;
  let cand=polCandidates();if(!cand.length)return null;
  const last=P.log.length?P.log[P.log.length-1].pid:null,alt=cand.filter(x=>x.d.id!==last);if(alt.length)cand=alt;   // evita repetir a política da rodada anterior
  const pw=x=>(x.d.weight||1)*(x.d.id==='caravanas'&&typeof meetAmbushMul==='function'?meetAmbushMul():1);   // reunião: mais/menos ataques às caravanas
  const tot=cand.reduce((a,x)=>a+pw(x),0);let r=rng.next()*tot,pick=cand[0];
  for(const x of cand){r-=pw(x);if(r<=0){pick=x;break}}
  return pick;
}
function rollPolicy(force){
  normalizePol();
  const P=STATE.pol;if(P.pending){polNoteUpdate();return}
  {const due=typeof facDueList==='function'?facDueList():[];   // declarações de guerra e pedidos de reparação devidos: SÃO as políticas da rodada (sem sorteio); se houver mais de uma, uma de cada vez
   if(due.length){P.pending=due[0];P.extra=due.slice(1);toast('📜 Há '+(due.length>1?due.length+' políticas':'uma política')+' a decidir ('+due.map(x=>POL.byId[x.pid].name.toLowerCase()).join(' e ')+'). Abra o livro na mesa (E).',5500);polNoteUpdate();return}}
  if(!force&&STATE.round<1)return;
  // rebelião de cidade NPC (rebellion.js): o resultado ou a decisão já devidos viram o cartão da rodada; uma rebelião na fila só passa na frente
  // das políticas sorteadas, exceto do raid de bandidos (ordem dos eventos: raid > rebelião > emboscada de caravana > dungeon dourada)
  const rc=typeof rebCard==='function'?rebCard():null;
  if(rc&&rc!=='q'){P.pending=rc;polNoteUpdate();return}   // cartão devido: a notificação do canto já avisa
  const pick=polDraw(force);
  if(rc==='q'&&!(pick&&pick.d.id==='raid')){P.pending=rebAnnounce();polNoteUpdate();return}   // o aviso (um só) já saiu em rebAnnounce
  if(typeof meetPending==='function'&&meetPending()){P.pending=meetCard();polNoteUpdate();return}   // reunião das facções (meeting.js): vem antes das outras, só o raid passa na frente
  const mc=typeof fevMedCard==='function'?fevMedCard():null;   // mediação entre facções NPC rivais (facevents.js): só o raid de bandidos passa na frente
  if(mc&&!(pick&&pick.d.id==='raid')){P.pending=mc;polNoteUpdate();return}
  if(!(pick&&pick.d.id==='raid')){const gc=typeof gevCard==='function'?gevCard():null;if(gc){P.pending=gc;polNoteUpdate();return}}   // evento global (globalev.js, F5c): o raid passa na frente
  if(!pick){polNoteUpdate();return}
  P.pending={pid:pick.d.id,city:pick.city?pick.city.id:-1,round:STATE.round};
  if(pick.d.id==='raid'&&mapMundoOn()&&WORLD.win&&typeof WORLD.win.node==='number'&&wtGraph())P.pending.raidId=wtRaidPolicy(wtGraph(),WORLD.win.node);   // mundo novo: a raid nasce no mapa mundi, a 3 a 5 tiles (macro/wtraid.js)
  if(pick.d.data)P.pending.data=pick.d.data(rng);   // dados extras sorteados (ex.: qual rota de caravana)
  toast('📜 Há uma política a decidir. Abra o livro na mesa (E).',4500);polNoteUpdate();
}
// modo criativo: "Disparar evento na próxima rodada" força o sorteio no próximo turno do Líder
Hooks.on('leaderTurn',()=>{const f=POL.forceNext;POL.forceNext=false;rollPolicy(f)});

// ---------- notificação no canto superior direito ----------
const polRebTile=()=>typeof wtRebel==='function'&&mapMundoOn()&&!!wtRebel()&&wtRebel().stage==='decide';   // há cartão de rebelião do tile esperando decisão
function polNoteUpdate(){
  let el=document.getElementById('polnote');
  if(!el){
    el=document.createElement('div');el.id='polnote';
    el.style.cssText='position:fixed;top:14px;right:14px;z-index:45;max-width:290px;background:#4a2a12;border:3px solid #1e1006;color:#ffe9b0;padding:10px 14px;font-size:15px;line-height:1.4;box-shadow:0 4px 0 rgba(0,0,0,.4);cursor:pointer;display:none';
    el.onclick=()=>{if(STATE.pol&&STATE.pol.pending)showPolicy();else if(polRebTile())wm3RebelCard()};
    document.body.appendChild(el);
  }
  const pd=STATE.pol&&STATE.pol.pending,rt=!pd&&polRebTile(),d=pd?POL.byId[pd.pid]:rt?{name:TXT_REBEL_TILE}:null;   // rebelião do tile (8.9) pede decisão: mesmo aviso, sem ser política sorteada
  const show=!!d&&STATE.phase==='leader'&&!G.panel&&!(polWin&&polWin.isOpen());   // com algum painel aberto (livro, pausa...) a notificação some; o livro tem o botão "Abrir"
  el.style.display=show?'block':'none';
  if(show)el.innerHTML='📜 <b>Política a decidir</b><br><small>'+d.name+' — abra o livro na mesa (E) para decidir. Você só encerra o turno depois.</small>';
}

// ---------- janela do cartão ----------
let polWin=null;
const polLab=(op,c,data)=>typeof op.label==='function'?op.label(c,data):op.label;   // rótulo fixo ou calculado (ex.: nome da facção)
const polCityOf=pd=>pd&&pd.city>=0?WORLD.cities[pd.city]:null;
const polSafe=(f,d='')=>{try{return f()}catch(e){return d}};   // texto de política já resolvida (ex.: rebelião encerrada) pode depender de estado que não existe mais: nunca derruba o livro
const polCost=(op,ctx)=>typeof op.cost==='function'?op.cost(ctx):op.cost;   // custo fixo ou calculado na hora (ex.: reparação da declaração de guerra)
function polCtx(d,op,c,data){
  return{def:d,op,city:c,data,
    fx:spec=>polAddFx(Object.assign({pid:d.id,c:c?c.id:-1},spec)),
    gold:n=>Ledger.add('gold',n),vault:n=>{goldIn(n)},
    toast:(m,ms)=>toast(m,ms||3500)};
}
// quando há mais de uma política a decidir na rodada, uma lista: só ao clicar numa delas abre a janela dela
function polListWin(){
  const P=STATE.pol,all=[P.pending].concat(P.extra||[]);
  if(!polWin)polWin=UI.window({title:'',width:600,z:50});
  polWin.setTitle('📜 Políticas desta rodada ('+all.length+')');
  const b=polWin.body;b.innerHTML='';
  const intro=document.createElement('p');intro.className='ldsm';intro.textContent='Decida todas antes de encerrar o turno do Líder. Clique em uma para abrir.';b.appendChild(intro);
  all.forEach((pd,i)=>{
    const d=POL.byId[pd.pid];if(!d)return;
    const c=polCityOf(pd),row=document.createElement('div');row.className='card';row.style.cssText='display:flex;align-items:center;gap:10px;margin:6px 0;padding:8px 10px';
    const tx=document.createElement('div');tx.style.cssText='flex:1;line-height:1.4';tx.innerHTML='<b>'+d.name+(c?' — '+c.name:'')+'</b>'+(d.listLabel?'<br><small>'+polSafe(()=>d.listLabel(c,pd.data))+'</small>':'');row.appendChild(tx);
    row.appendChild(UI.button('Abrir','gold',()=>polOpenFrom(i)));b.appendChild(row);
  });
  polWin.foot.innerHTML='';polWin.foot.appendChild(UI.button('Decidir depois','alt',()=>polWin.close()));
  polWin.open();
}
function polOpenFrom(i){const P=STATE.pol,all=[P.pending].concat(P.extra||[]);if(i<0||i>=all.length)return;const pd=all.splice(i,1)[0];P.pending=pd;P.extra=all;showPolicy(null,true)}
function showPolicy(rev,force){
  if(rev&&rev.snap){const d0=POL.byId[rev.pid];if(d0&&d0.withSnap)return d0.withSnap(rev.snap,()=>showPolicy(Object.assign({},rev,{snap:null})))}   // política que guarda um retrato do estado (ex.: rebelião): a revisão é montada com ele   // rev: entrada do log de uma política já decidida (só leitura: botões desativados e a opção escolhida em destaque)
  const pd=rev||(STATE.pol&&STATE.pol.pending);if(!pd)return;
  if(!rev&&!force&&(STATE.pol.extra||[]).length)return polListWin();   // mais de uma: lista primeiro
  const d=POL.byId[pd.pid];if(!d){STATE.pol.pending=null;return}
  const c=polCityOf(pd);
  if(!polWin)polWin=UI.window({title:'',width:600,z:50});
  polWin.setTitle('📜 '+(d.title?polSafe(()=>d.title(c,pd.data),d.name):d.name)+(c?' — '+c.name:''));   // title: título calculado (ex.: o nome do tile no cartão de anexar)
  const b=polWin.body;b.innerHTML='';
  const nar=document.createElement('p');nar.style.cssText='font-style:italic;line-height:1.5';nar.textContent='“'+polSafe(()=>d.text(c,pd.data),'(os detalhes desta política não estão mais disponíveis)')+'”';b.appendChild(nar);
  if(d.extra){const ex=document.createElement('div');ex.innerHTML=polSafe(()=>d.extra(c,pd.data));b.appendChild(ex)}   // bloco em HTML depois do texto (ex.: tabela dos lados da rebelião)
  for(const op of d.options){
    const ty=POL_TYPE[op.type]||POL_TYPE.neutral,ctx=polCtx(d,op,c,pd.data);
    if(op.hide&&!(rev&&op.k===rev.k)){let hd=false;try{hd=op.hide(ctx)}catch(e){}if(hd)continue}   // opção que não se aplica agora (ex.: reconhecer facção no limite de facções)
    const why=rev?null:op.can?op.can(ctx):null;   // pagar sem ter o ouro é permitido: gera dívida (ver polChoose)
    const oc=polSafe(()=>polCost(op,ctx),null),debt=!rev&&oc&&!Ledger.canAfford(oc);
    const row=document.createElement('div');row.className='card';row.style.cssText='margin:6px 0;padding:8px 10px';
    row.innerHTML='<b>'+op.k+'. '+polLab(op,c,pd.data)+'</b> <span style="color:'+ty.col+';font-size:13px">['+ty.n+']</span><div style="font-size:14px;line-height:1.5;margin-top:3px">'+polSafe(()=>op.eff(c,pd.data))+(op.onStart?' <b>⏱</b>':'')+'</div>';
    const btn=UI.button('Escolher',why?'alt':'gold',()=>polChoose(op.k));btn.style.cssText='display:block;margin:8px 0 0';
    if(rev){const me=op.k===rev.k;btn.textContent=me?'✔ Escolhida':'Não escolhida';btn.disabled=true;if(me)row.style.cssText+=';border:3px solid #ffd24a;background:rgba(255,210,74,.12)';else row.style.opacity='0.45';row.appendChild(btn)}
    else if(why){btn.disabled=true;const w=document.createElement('small');w.style.cssText='display:block;color:#ff9a9a';w.textContent=why;row.append(btn,w)}
    else{row.appendChild(btn);if(debt){const w=document.createElement('small');w.style.cssText='display:block;margin-top:4px;color:#ffb060';w.textContent='💳 você não tem o ouro: o valor vira dívida (compras bloqueadas até pagar)';row.appendChild(w)}}
    b.appendChild(row);
  }
  const hint=document.createElement('p');hint.className='ldsm';if(!rev)hint.textContent='⏱ = tem efeito quando o turno do Comandante começar. Você precisa decidir antes de encerrar o turno do Líder.';b.appendChild(hint);
  polWin.foot.innerHTML='';polWin.foot.appendChild(UI.button(rev?'Fechar':'Decidir depois','alt',()=>polWin.close()));
  polWin.open();
}
function polChoose(k){
  const pd=STATE.pol.pending;if(!pd)return;
  const d=POL.byId[pd.pid],op=d&&d.options.find(o=>o.k===k),c=polCityOf(pd);if(!op)return;
  const ctx=polCtx(d,op,c,pd.data);
  const go=()=>{
    const ref=d.snapRef?d.snapRef():null;   // retrato do estado que o texto da política usa (a rebelião some do estado ao resolver)
    const oc=polCost(op,ctx);if(oc){const dv=!Ledger.canAfford(oc);Ledger.borrow(oc);if(dv)toast('💳 Sem ouro suficiente: o saldo ficou em dívida.',3500)}   // pagar é sempre possível; sem saldo, vira dívida
    if(op.apply)op.apply(ctx);
    if(op.onStart)STATE.pol.queue.push({pid:d.id,k,city:pd.city,data:pd.data});
    const cd=op.cool!==undefined?op.cool:d.cool;   // recarga (rodadas) para a mesma política na mesma cidade; a opção pode ter a sua
    if(cd)STATE.pol.cool[d.id+(c?':'+c.id:'')]=STATE.round+cd;
    STATE.pol.log.push({round:STATE.round,pid:d.id,k,city:pd.city,data:pd.data,snap:ref?JSON.parse(JSON.stringify(ref)):undefined});if(STATE.pol.log.length>20)STATE.pol.log.shift();
    STATE.pol.pending=(STATE.pol.extra&&STATE.pol.extra.shift())||null;   // a próxima política devida no mesmo turno
    const line='📜 '+d.name+(c?' ('+c.name+')':'')+': '+op.k+'. '+polLab(op,c,pd.data)+'.';
    rdNow(line);
    polWin.close();sfx('win',0);toast(line,3500);polNoteUpdate();
    if(typeof renderBook==='function'&&G.panel==='ldbook')renderBook();
    refreshRoundHud();
    if(STATE.pol.pending){toast('📜 Ainda há outra política a decidir.',3500);showPolicy()}
  };
  if(op.pick){op.pick(ctx,sel=>{ctx.sel=sel;go()});return}   // a opção abre uma janela própria para escolher algo (ex.: a facção que recebe o POI) e só então vale
  if(op.preview){   // resumo antes de confirmar (ex.: resultado da batalha calculado no turno do Líder)
    const w=UI.window({title:'📋 Resumo — '+op.label,width:480,z:60});
    w.body.innerHTML=op.preview(ctx);
    w.foot.append(UI.button('Confirmar','gold',()=>{w.close();w.el.remove();go()}),UI.button('Voltar','alt',()=>{w.close();w.el.remove()}));
    w.open();
  }else go();
}
// no começo do turno do Comandante: executa o que as opções escolhidas deixaram para depois
function polRunQueue(){
  const q=STATE.pol&&STATE.pol.queue.splice(0)||[];
  for(const e of q){
    const d=POL.byId[e.pid],op=d&&d.options.find(o=>o.k===e.k);if(!op||!op.onStart)continue;
    try{op.onStart(polCtx(d,op,e.city>=0?WORLD.cities[e.city]:null,e.data))}catch(err){console.error('política '+e.pid,err)}
  }
}
// bloco do livro (Resumo): política pendente e efeitos ativos
// invoca uma política específica (modo criativo, só no turno do Líder). Se o jogo não atende às condições, ele é AJUSTADO para atender
// (def.fixCond e def.fixCity). Devolve uma mensagem de erro ou null.
function polTakeCity(c){   // transforma uma cidade inimiga em sua (só para o modo criativo)
  c.owner='player';c.state='conquered';facSetFlag(c);facReskin();
  for(const e of c.enemies)if(e.alive){e.alive=false;e.gone=true;scene.remove(e.group)}c.aliveEnemies=0;citySentrySync(c);
}
function polSummon(id){
  normalizePol();const P=STATE.pol,fixes=[];
  if(STATE.phase!=='leader')return 'Só no turno do líder.';
  if(P.pending)return 'Já há uma política pendente: decida primeiro.';
  const d=POL.byId[id];if(!d)return 'Política desconhecida.';
  if(d.cond&&!d.cond()){if(d.fixCond)fixes.push(d.fixCond());if(!d.cond())return 'Não foi possível ajustar o jogo para esta política (ex.: o mapa não tem espaço para a dungeon).'}
  let city=null;
  if(d.pickCity)city=d.pickCity();   // política ligada a uma cidade específica (ex.: a cidade em rebelião, que já não é sua)
  else if(d.city){
    const cs=playerCities().filter(c=>!d.cityOk||d.cityOk(c));
    if(cs.length)city=cs[Math.floor(Math.random()*cs.length)];
    else{   // nenhuma cidade atende: usa uma cidade sua que não seja a capital (ou toma uma cidade inimiga) e ajusta os valores dela
      city=playerCities().find(c=>!c.home);
      if(!city){city=WORLD.cities.filter(c=>c.owner!=='player').sort((a,b)=>(a.rank||0)-(b.rank||0))[0];if(!city)return 'Não há cidade para usar.';polTakeCity(city);fixes.push(city.name+' passou a ser sua')}
      if(d.fixCity)fixes.push(d.fixCity(city));
    }
  }
  P.pending={pid:id,city:city?city.id:-1,round:STATE.round};
  if(d.data)P.pending.data=d.data(new RNG((Math.random()*1e9)|0));
  toast('📜 Há uma política a decidir. Abra o livro na mesa (E).'+(fixes.filter(Boolean).length?' (Ajustes do criativo: '+fixes.filter(Boolean).join('; ')+')':''),6000);polNoteUpdate();return null;
}
// informação da política atual: a da rodada (pendente ou já decidida) e os efeitos ativos com a rodada em que terminam
function polInfoHtml(){
  normalizePol();const P=STATE.pol;let h='';
  const last=P.log.length?P.log[P.log.length-1]:null;
  if(P.pending){const d=POL.byId[P.pending.pid],c=polCityOf(P.pending);h+='<p><b>📜 Política desta rodada:</b> '+(d?d.name:'?')+(c?' ('+c.name+')':'')+' — <i>a decidir</i>'+(P.extra&&P.extra.length?' <small>(+'+P.extra.length+' depois: '+P.extra.map(x=>POL.byId[x.pid].name.toLowerCase()).join(', ')+')</small>':'')+'</p>'}
  else if(last&&last.round===STATE.round){const d=POL.byId[last.pid],op=d&&d.options.find(o=>o.k===last.k),c=last.city>=0?WORLD.cities[last.city]:null;
    h+='<p><b>📜 Política desta rodada:</b> '+(d?d.name:'?')+(c?' ('+c.name+')':'')+'<br><small>Escolha: '+last.k+'. '+(op?polLab(op,c,last.data):'')+(op?' — '+polSafe(()=>op.eff(c,last.data)):'')+'</small></p>'}
  else h+='<p><b>📜 Política desta rodada:</b> nenhuma.</p>';
  return h;
}
function polBookHtml(){
  normalizePol();const P=STATE.pol;let h=polInfoHtml();
  if(P.pending)h+='<p class="ldwarn"><button data-a="polopen">Abrir a política a decidir</button></p>';
  if(polRebTile())h+='<p class="ldwarn"><button data-a="rebopen">'+TXT_REBEL_TILE+'</button></p>';   // cartão da rebelião do tile (8.9): só abre por aqui ou pelo botão do modo Líder
  else if(typeof wtRebelDecided==='function'&&wtRebelDecided())h+='<p><button data-a="rebopen">Ver a política decidida ('+TXT_REBEL_TILE+')</button></p>';   // já decidida: só leitura
  else{const lg=P.log.length?P.log[P.log.length-1]:null;if(lg&&lg.round===STATE.round&&POL.byId[lg.pid])h+='<p><button data-a="polview">Ver a política decidida</button></p>'}
  h+=typeof meetBookHtml==='function'?meetBookHtml():'';
  const pr=playerCities().filter(c=>ec(c).press);
  if(pr.length)h+='<h4>Cidades sob repressão</h4><ul class="ldul">'+pr.map(c=>'<li>'+c.name+': necessidades +'+50*ec(c).press.n+'% (máx. 300%). Supra tudo numa rodada para acabar.</li>').join('')+'</ul>';
  const one=P.fx.filter(f=>(f.dur||f.left)<=1);   // os de mais de uma rodada ficam em "Eventos em andamento" (com a contagem)
  if(one.length)h+='<h4>Efeitos desta rodada</h4><ul class="ldul">'+one.map(f=>'<li>'+f.txt+'</li>').join('')+'</ul>';
  h+=typeof ongoingHtml==='function'?ongoingHtml():'';
  return h;
}

// ---------- políticas ----------
// retira n unidades de suprimentos dos armazéns das suas cidades (começa pelo recurso mais abundante); devolve quanto conseguiu tirar
function polTakeSupplies(n){
  let left=n;
  for(const c of playerCities())for(const r of NEEDS.slice().sort((a,b)=>storedOf(c,b)-storedOf(c,a))){if(left<=0)break;left-=consumeSupply(c,r,left)}
  return n-left;
}
const polStock=()=>playerCities().reduce((a,c)=>a+NEEDS.reduce((s,r)=>s+storedOf(c,r),0),0);

definePolicy({id:'comerciantes',name:'Comerciantes estrangeiros',city:false,
  text:()=>'Uma caravana de terras distantes monta tendas na praça. Há tecidos, especiarias e ferramentas que ninguém aqui jamais viu. Seus comerciantes aceitam negociar, mas não ficam muito tempo.',
  options:[
    {k:'A',label:'Negociar acordos favoráveis',type:'buff',eff:()=>'Todas as lojas ficam 15% mais baratas por '+polDurTxt()+'.',
      apply:x=>x.fx({t:'price',p:{mul:0.85},txt:'Lojas 15% mais baratas (comerciantes estrangeiros)'})},
    {k:'B',label:'Vender seus excedentes pelo dobro',type:'both',eff:()=>'+◉100. Perde 5 unidades de suprimentos dos armazéns.',
      can:()=>polStock()<5?'você tem menos de 5 unidades guardadas nos armazéns':null,
      apply:x=>{const t=polTakeSupplies(5);x.gold(100);x.toast('Vendeu '+t+' unidades por ◉100.')}},
    {k:'C',label:'Recusar a visita',type:'neutral',eff:()=>'Nada muda.'}
  ]});

// ---------- Etapa 1 da 4C: colheita, festival, refugiados, epidemia ----------
const polFoodReserve=c=>{const w=whOf(c);return w.prod&&supplyOf(w.prod.id)&&supplyOf(w.prod.id).res==='food'?w.prod.n:0};

definePolicy({id:'colheita',name:'Colheita farta',city:true,cool:4,
  text:c=>'O verão foi generoso. Os campos de '+c.name+' amarelaram antes do tempo e os celeiros mal fecham. Há grãos sobrando como não se via há anos, e os mercadores já rondam a cidade com bolsas cheias.',
  options:[
    {k:'A',label:'Estocar para os meses difíceis',type:'buff',eff:c=>'+6 de comida na reserva do armazém de '+c.name+'.',
      apply:x=>{const g=prodAdd(x.city,'food',6);x.toast('+'+g+' de comida na reserva de '+x.city.name+'.')}},
    {k:'B',label:'Exportar tudo',type:'both',eff:c=>'Vende toda a comida do armazém e da reserva de '+c.name+': +◉150. A necessidade de comida da cidade sobe 50% por '+polDurTxt()+'.',
      apply:x=>{consumeSupply(x.city,'food',99999);if(polFoodReserve(x.city))whOf(x.city).prod=null;x.gold(150);
        x.fx({t:'need',p:{mul:1.5,sel:'food'},txt:'Necessidade de comida +50% em '+x.city.name+' (exportou a colheita)'})}},
    {k:'C',label:'Distribuir ao povo',type:'buff',eff:c=>'A felicidade de '+c.name+' sobe 1.',
      apply:x=>{joyShift(x.city,1);x.toast('😊 '+x.city.name+' ficou mais feliz.')}}
  ]});

definePolicy({id:'festival',name:'Festival',city:true,cool:4,
  text:c=>'As ruas de '+c.name+' amanheceram cheias de fitas. A tradição pede um festival no fim da colheita, com música, banquete e competições. O povo espera que o governante conceda a festa, ou ao menos não a proíba.',
  options:[
    {k:'A',label:'Financiar um grande festival',type:'both',cost:{gold:200},eff:c=>'−◉200. '+c.name+' fica Próspera por '+polDurTxt()+' (imposto ×1,5, +1 de produção, 10% de desconto nas lojas), se tiver os suprimentos.',
      apply:x=>{const e=ec(x.city);e.mood='rich';x.fx({t:'prosper',txt:x.city.name+' em festa (Próspera)'})}},
    {k:'B',label:'Permitir um festival modesto',type:'neutral',eff:()=>'Nada muda.'},
    {k:'C',label:'Cancelar a festa',type:'debuff',eff:c=>'O descontentamento de '+c.name+' sobe 1 (a felicidade cai 1; não afeta a contagem de rebelião).',
      apply:x=>{joyShift(x.city,-1);x.toast('😠 '+x.city.name+' ficou mais descontente.')}}
  ]});

definePolicy({id:'refugiados',name:'Refugiados',city:true,cool:4,
  text:c=>'Famílias cansadas, com trouxas nas costas, se amontoam diante dos portões de '+c.name+'. Fogem de saques e de fome em terras vizinhas. Entre eles há homens fortes dispostos a pegar em armas, mas também muitas bocas para alimentar.',
  options:[
    {k:'A',label:'Acolher os refugiados',type:'both',eff:c=>'+2 soldados grátis no quartel de '+c.name+' (se couber no seu exército) quando o turno do Comandante começar. A necessidade de comida da cidade sobe 50% por '+polDurTxt()+'.',
      apply:x=>x.fx({t:'need',p:{mul:1.5,sel:'food'},txt:'Necessidade de comida +50% em '+x.city.name+' (refugiados)'}),
      onStart:x=>{
        const c=x.city,bk=c.barracks||{x:c.cx,z:c.cz};let n=0;
        const g=armyGain(2);n=g.spawned;   // o excesso se perde (4B-4)
        x.toast(n?'🪖 '+n+' refugiado(s) se alistaram'+(g.lost?' ('+g.lost+' não couberam)':'')+'.':'Seu exército está cheio: ninguém se alistou.',4000);
      }},
    {k:'B',label:'Recusar a entrada',type:'neutral',eff:()=>'Nada muda.'},
    {k:'C',label:'Encaminhá-los a outra cidade',type:'debuff',cost:{gold:60},eff:()=>'−◉60.'}
  ]});

definePolicy({id:'epidemia',name:'Epidemia',city:true,
  text:c=>'Uma febre desconhecida passa de casa em casa em '+c.name+'. Os mercados estão vazios, os curandeiros não dão conta e os doentes são levados para fora dos muros. O povo olha para a prefeitura esperando uma decisão.',
  options:[
    {k:'A',label:'Pagar curandeiros e remédios',type:'debuff',cost:{gold:120},cool:10,eff:c=>'−◉120 e a necessidade de comida de '+c.name+' sobe 50% por '+polDurTxt()+'. Sem outra epidemia nela por 10 rodadas.',
      apply:x=>x.fx({t:'need',p:{mul:1.5,sel:'food'},txt:'Necessidade de comida +50% em '+x.city.name+' (epidemia)'})},
    {k:'B',label:'Decretar quarentena',type:'debuff',cool:10,eff:c=>c.name+' fica sem produção e sem impostos por '+polDurTxt()+'; não é possível recrutar nela; curas e remédios ficam 50% mais caros. Sem outra epidemia por 10 rodadas.',
      apply:x=>{x.fx({t:'noProd',txt:x.city.name+': sem produção (quarentena)'});x.fx({t:'noTax',txt:x.city.name+': sem imposto (quarentena)'});
        x.fx({t:'noRecruit',txt:x.city.name+': sem recrutamento (quarentena)'});x.fx({t:'price',p:{mul:1.5,sel:'heal'},txt:x.city.name+': curas e remédios +50% (quarentena)'})}},
    {k:'C',label:'Esperar que passe',type:'debuff',cool:5,eff:c=>'Por '+polDurTxt()+', só em '+c.name+': caravanas dela destruídas e sem novas; sem curar nem comprar remédios; os soldados que você recrutou morrem e não se recruta mais; humor Descontente (um passo na direção da rebelião); sem produção nem imposto; se for porto, ele para.',
      apply:x=>{
        const c=x.city,rd=STATE.rd,e=ec(c);
        if(rd.routes.some(r=>r.a===c.id||r.b===c.id)){rd.routes=rd.routes.filter(r=>r.a!==c.id&&r.b!==c.id);rebuildCaravans();computeBuffs()}
        let dead=0;for(const a of ALLIES)if(a.alive){a.alive=false;a.deadT=0;dead++}
        for(const t of['noRoute','noHeal','noRecruit','noProd','noTax'])x.fx({t,txt:c.name+': '+({noRoute:'sem caravanas',noHeal:'sem cura nem remédios',noRecruit:'sem recrutamento',noProd:'sem produção'+(e.type==='port'?' (porto parado)':''),noTax:'sem imposto'})[t]+' (epidemia)'});
        e.mood='upset';e.ups=(e.ups||0)+1;
        if(dead)x.toast('☠ '+dead+' soldado(s) seu(s) morreram na epidemia.',4500);
        if(e.ups>=ECON.rebelUps&&!c.home&&!(e.noReb>STATE.round)&&!rebS().cur){rdNow('🔥 '+c.name+' SE REBELOU por causa da epidemia!');rebelCity(c)}
      }}
  ]});

// ---------- Etapa 2 da 4C: rebelião e traição de um oficial ----------
definePolicy({id:'rebeliao',name:'Rebelião',city:true,cool:2,
  cityOk:c=>!c.home&&((ec(c).ups||0)>=1)&&!ec(c).press,   // cidade sua (menos a capital) que já está descontente por falta de suprimentos
  fixCity:c=>{const e=ec(c);e.ups=Math.max(1,e.ups||0);e.mood='upset';delete e.press;return c.name+' ficou descontente'},   // criativo: ajusta a cidade para a política poder ocorrer
  text:c=>'Nas ruas de '+c.name+', o descontentamento virou fúria. Panelas batem, portas são trancadas e uma multidão cerca a prefeitura exigindo pão e respostas. Se nada for feito, a revolta vai tomar a cidade inteira.',
  options:[
    {k:'A',label:'Importar suprimentos e suspender os impostos',type:'debuff',cost:{gold:150},eff:c=>'−◉150. '+c.name+' fica sem imposto por '+polDurTxt()+'. O descontentamento zera.',
      apply:x=>{const e=ec(x.city);e.ups=0;e.mood='ok';e.joyAdj=0;x.fx({t:'noTax',txt:x.city.name+': sem imposto (anistia)'})}},
    {k:'B',label:'Reprimir com os soldados',type:'both',eff:c=>c.name+' não se rebela e não perde os impostos. Em compensação, as necessidades sobem 50% a cada rodada (sem sorteio de necessidades), até 300%. Se dois recursos chegarem a 300%, os oficiais se juntam aos rebeldes e a cidade se rebela. Suprindo tudo numa rodada, a repressão acaba e as necessidades voltam ao valor anterior.',
      apply:x=>{ec(x.city).press={n:0}}},
    {k:'C',label:'Esperar que o povo se acalme',type:'neutral',eff:()=>'Nada muda. A contagem de descontentamento continua.'}
  ]});

definePolicy({id:'traicao',name:'Traição de um oficial',city:true,cool:4,
  cond:()=>allyCount()>=1,
  fixCond:()=>{const h=WORLD.home,bk=h.barracks||{x:h.cx,z:h.cz};for(let i=0;i<2;i++)spawnAlly(bk.x+(Math.random()-0.5)*1.5,bk.z+(Math.random()-0.5)*1.5,h);return 'ganhou 2 soldados'},
  text:c=>'Na guarnição de '+c.name+', um oficial foi pego desviando soldos e vendendo informações. A tropa está dividida: uns pedem justiça, outros dizem que ele tem mais amigos do que parece. Todo o seu exército espera para ver como o governante vai agir, e o povo de '+c.name+' acompanha cada passo.',
  options:[
    {k:'A',label:'Punir o oficial',type:'both',eff:c=>'Perde metade dos soldados que recrutou, mas a felicidade de '+c.name+' sobe 1.',
      apply:x=>{const live=ALLIES.filter(a=>a.alive),n=Math.ceil(live.length/2);for(let i=0;i<n;i++){live[i].alive=false;live[i].deadT=0}
        joyShift(x.city,1);x.toast('⚖ '+n+' soldado(s) foram expulsos; '+x.city.name+' ficou mais feliz.')}},
    {k:'B',label:'Perdoar publicamente',type:'both',eff:c=>'Melhorar soldados custa 20% menos e recrutar custa 20% mais por '+polDurTxt()+'. O descontentamento de '+c.name+' sobe 1 (não afeta a contagem de rebelião).',
      apply:x=>{x.fx({c:-1,t:'price',p:{mul:0.8,sel:'soldierup'},txt:'Melhorar soldados −20% (perdão ao oficial)'});x.fx({c:-1,t:'price',p:{mul:1.2,sel:'recruit'},txt:'Recrutar soldados +20% (perdão ao oficial)'});joyShift(x.city,-1)}},
    {k:'C',label:'Fingir que nada aconteceu',type:'debuff',eff:c=>'Perde 30% do ouro armazenado (cofre dos armazéns) e o descontentamento de '+c.name+' sobe 1 (não afeta a contagem de rebelião).',
      apply:x=>{const l=goldTake(Math.floor(goldStock()*0.3));joyShift(x.city,-1);x.toast('💸 O oficial levou ◉'+l+' do cofre.')}}
  ]});

// ---------- Etapa 3 da 4C: raid de bandidos em ondas ----------
// poder dos seus soldados (3 por soldado, × melhorias de dano e vida, × colete) contra o das 3 ondas somadas (5+10+15 = 30 bandidos, +10% por nível da cidade acima de 1)
function polRaidCalc(c){
  const n=allyCount(),dm=1+0.25*ARMY.dmg,hm=1+0.15*ARMY.hp,vm=ARMY.vest?1.15:1;
  const sp=Math.round(n*3*dm*hm*vm*10)/10,bp=Math.round(30*(1+0.1*(Math.max(1,c.rank||1)-1))*10)/10;
  return{n,dm,hm,vm,sp,bp,win:sp>=bp};
}
definePolicy({id:'raid',name:'Raid de bandidos',city:true,cool:3,
  text:c=>'Vigias acenderam os fogos de alarme: uma horda de bandidos avança sobre '+c.name+'. Eles chegam por vários portões, em ondas, querendo os celeiros, o cofre e o que mais conseguirem carregar.',
  options:[
    {k:'A',label:'Liderar a defesa',type:'both',eff:c=>'No início do turno do Comandante você é levado a '+c.name+' e enfrenta 3 ondas (5, 10 e 15 bandidos, por 1, 2 e 3 entradas) com 30 s de intervalo. Vencendo: ◉'+(40+30*Math.max(1,c.rank||1))+'. Perdendo (morrer): −◉120 e −15% dos suprimentos do armazém, e a cidade pega fogo.',
      onStart:x=>{if(!mapMundoOn()&&!startRaid(x.city,{teleport:true}))x.toast('Não foi possível iniciar a defesa agora.',3000)}},
    {k:'B',label:'Pagar tributo aos bandidos',type:'debuff',cost:{gold:100},eff:()=>'−◉100. O ataque não acontece.',
      apply:()=>{if(mapMundoOn()&&STATE.pol.pending&&STATE.pol.pending.raidId)wtRaidCancel(STATE.pol.pending.raidId)}},
    {k:'C',label:'Confiar nos soldados',type:'neutral',eff:c=>'Mostra o resumo da batalha antes de confirmar. Se os soldados vencerem, nada muda; se perderem: −15% dos suprimentos do armazém e fumaça por '+SMOKE_DAYS+' dias.',
      preview:x=>{const r=polRaidCalc(x.city);
        return '<p>Seus soldados: <b>'+r.n+'</b> (poder <b>'+r.sp+'</b>) — dano ×'+r.dm.toFixed(2)+', vida ×'+r.hm.toFixed(2)+(r.vm>1?', colete ×1,15':'')+'<br>Bandidos: <b>30</b> em 3 ondas (poder <b>'+r.bp+'</b>)</p>'
          +'<p style="font-size:18px;color:'+(r.win?'#9fe89f':'#ff8a8a')+'"><b>'+(r.win?'✔ Seus soldados vencem a batalha. Nada muda.':'✖ Seus soldados perdem: a cidade será saqueada (−15% dos suprimentos e fumaça).')+'</b></p>'
          +'<p class="ldsm">Cálculo feito agora: recrutar ou melhorar soldados antes de confirmar muda o resultado.</p>'},
      apply:x=>{if(mapMundoOn())return;   // mundo novo: os soldados lutam no mapa mundi, não por conta
        const r=polRaidCalc(x.city);
        if(r.win)x.toast('🛡 Seus soldados repeliram o ataque a '+x.city.name+'.',4500);
        else{const lost=raidLoss(x.city);igniteCity(x.city);x.toast('🔥 Os soldados perderam: '+x.city.name+' foi saqueada'+(lost.length?' ('+lost.join(', ')+')':'')+' e pegou fogo.',6000)}}}
  ]});

// ---------- Etapa 3 da 4C: ataque às caravanas ----------
// fx 'routeProd' (+2 por rodada para cada cidade sua da rota) é pago no gancho de fim de rodada, no início deste arquivo
const polRouteOf=d=>d&&STATE.rd.routes.find(r=>(r.a===d.a&&r.b===d.b)||(r.a===d.b&&r.b===d.a));
const polRouteName=d=>WORLD.cities[d.a].name+' e '+WORLD.cities[d.b].name;
definePolicy({id:'caravanas',name:'Ataque às caravanas',city:false,
  cond:()=>STATE.rd.routes.length>0&&typeof CARAVANS!=='undefined'&&CARAVANS.length>0,
  fixCond:()=>{   // cria uma rota entre a capital e outra cidade de foco diferente
    const rd=STATE.rd;rd.routes=[];const A=WORLD.home;
    let B=WORLD.cities.find(c=>c!==A&&ec(c).type!=='port'&&focusOf(c)!==focusOf(A));
    if(!B){B=WORLD.cities.find(c=>c!==A&&ec(c).type!=='port');const e=ec(B),nf=NEEDS.find(r=>r!==focusOf(A));e.type=nf;e.pf=nf;rerollNeeds(B)}
    rd.routes.push({a:A.id,b:B.id});rebuildCaravans();computeBuffs();return 'criou uma rota entre '+A.name+' e '+B.name;
  },
  data:rng=>{const r=rng.pick(STATE.rd.routes);return{a:r.a,b:r.b}},
  text:(c,d)=>'Os guardas da estrada voltaram feridos, sem carga e sem metade dos homens. Bandidos emboscaram uma de suas caravanas entre '+polRouteName(d)+', e os comerciantes juram que não voltam à estrada sem proteção.',
  options:[
    {k:'A',label:'Pagar o resgate da carga',type:'debuff',cost:{gold:100},eff:()=>'−◉100. A rota continua funcionando.'},
    {k:'B',label:'Limpar a estrada',type:'both',eff:()=>'Sem custo. No início do turno do Comandante você é levado para longe de uma das caravanas da rota (a sua ou a da cidade parceira); os guardas dela foram mortos (voltam se você vencer). Aproxime-se: 3 saqueadores a atacam; as ondas 2 e 3 (6 e 9 saqueadores) vêm de longe. Vencendo, a rota rende +2 unidades do produto por rodada por '+polDurTxt()+'. Se você morrer, a rota é desfeita.',
      onStart:x=>{
        const d=x.data,route=polRouteOf(d);if(!route){x.toast('A rota já não existe.',3000);return}
        const ok=startCaravanBattle(route,{
          onWin:()=>{x.fx({t:'routeProd',c:-1,p:{a:d.a,b:d.b,add:2},txt:'Rota '+polRouteName(d)+': +2 do produto por rodada (estrada limpa)'});x.toast('🛡 Estrada limpa! A rota vai render mais por '+polDurTxt()+'.',5000)},
          onLose:()=>{const rt=polRouteOf(d);if(rt){STATE.rd.routes.splice(STATE.rd.routes.indexOf(rt),1);rebuildCaravans();computeBuffs()}x.toast('☠ A caravana foi perdida: a rota entre '+polRouteName(d)+' foi desfeita.',5000)}});
        if(!ok)x.toast('Não foi possível iniciar a emboscada agora.',3000);
      }},
    {k:'C',label:'Desfazer a rota',type:'debuff',eff:(c,d)=>'A rota entre '+polRouteName(d)+' é desfeita, sem reembolso. Nada mais é cobrado.',
      apply:x=>{const rt=polRouteOf(x.data);if(rt){STATE.rd.routes.splice(STATE.rd.routes.indexOf(rt),1);rebuildCaravans();computeBuffs()}}}
  ]});

// ---------- Etapa 3 da 4C: dungeon dourada ----------
definePolicy({id:'dourada',name:'Dungeon dourada',city:true,cool:6,
  cond:()=>DG.ok&&goldenPortals().length===0,
  fixCond:()=>{for(const p of goldenPortals())removePortal(p);return 'removeu o portal dourado anterior'},
  text:c=>'Um brilho dourado surgiu num portal de pedra perto de '+c.name+'. Dizem que lá dentro o chão sangra ouro. A notícia correu mais rápido que o vento, e tropas de várias cidades e bandos de bandidos já se encaminham para disputar a entrada.',
  options:[
    {k:'A',label:'Explorar a dungeon',type:'buff',eff:c=>'Um portal dourado aparece no mapa perto de '+c.name+' e fica lá só neste turno do comandante (se você acabar o turno sem explorá-lo, ele some) — minere o veio de ouro do fundo (+◉'+GOLD_PORTAL_AMT+'); perto do veio há um baú com uma relíquia. O portal aparece no minimapa e no mapa. Vá quando quiser no turno do Comandante. Ao chegar perto, 10 tropas (bandidos e soldados de duas cidades) lutam pelo portal contra você e entre si; isso não é guerra.',
      apply:x=>{const p=spawnGoldenPortal(x.city);
        if(p)x.toast('✨ Um portal dourado surgiu perto de '+x.city.name+'. Siga a coluna de luz dourada!',5000);
        else{x.gold(100);x.toast('Não havia espaço para o portal dourado: os aventureiros pagaram ◉100 pelo mapa.',5000)}}},
    {k:'B',label:'Contratar mineradores e soldados',type:'both',cost:{gold:100},eff:c=>'−◉100. +◉50 por rodada durante 5 rodadas. A necessidade de comida de '+c.name+' sobe 100% no mesmo período.',
      apply:x=>{x.fx({t:'gold',c:-1,p:{add:50},left:5,txt:'Mineradores contratados (dungeon dourada): +◉50 por rodada'});x.fx({t:'need',p:{mul:2,sel:'food'},left:5,txt:'Necessidade de comida +100% em '+x.city.name+' (mineradores e soldados)'})}}
  ]});   // só duas opções (sem 'deixar para depois')

// linha curta no HUD: política da rodada e efeitos ativos (com a rodada em que terminam)
function polHud(){
  const P=STATE.pol;if(!P||!P.log)return '';
  const last=P.log[P.log.length-1];let t='';
  if(P.pending){const d=POL.byId[P.pending.pid];t='📜 Política a decidir: '+(d?d.name:'')}
  else if(last&&last.round===STATE.round&&POL.byId[last.pid])t='📜 '+POL.byId[last.pid].name+' ('+last.k+')';
  const n=P.fx.length;
  if(n)t+=(t?' • ':'📜 ')+n+' efeito'+(n>1?'s':'')+' ativo'+(n>1?'s':'')+' (até a rodada '+Math.max(...P.fx.map(f=>STATE.round+f.left-1))+'; detalhes no livro, B)';
  return t?'<br><small>'+t+'</small>':'';
}
