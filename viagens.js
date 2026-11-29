/* =====================================================================
   viagens.js — Telas Passagens e Verbas: formulário, validações, cálculo automático da alimentação, feriados, filtros e lista.
   ===================================================================== */
/* ---------- Passagens e verbas ---------- */
function foco(k,id){page=k;flt={};Object.keys(E).forEach(x=>delete E[x]);render();const el=document.getElementById('r-'+id);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('hl');setTimeout(()=>el.classList.remove('hl'),2800)}}
function prio(k){
 const f=F[k],w=hoje().getDay(),a=S[k].map(x=>({x,d:dif(x[f.d])})).filter(o=>!isNaN(o.d)).sort((p,q)=>p.d-q.d);
 const row=({x,d})=>`<div class="pl" onclick="foco('${k}',${x.id})"><span class="ch ${d<0?'rd':d<=3?'or':''}" style="margin:0;text-align:center">${d<0?'atrasada '+-d+'d':d==0?'hoje':'em '+d+'d'}</span><b>${esc(x.tituloEmail||x[f.t])}</b><span>${esc(x[f.t])}</span><span>${esc(x.local)}</span><span class="mut">${per(x,f)}</span><span class="ch" style="margin:0" data-st="${esc(x.status)}">${esc(x.status)}</span>${k=='verbas'?`<b>${R(x.valor)}</b>`:''}</div>`;
 const gr=(t,l,c)=>`<div><h2 style="color:${c}">${t} (${l.length})</h2>${l.map(row).join('')||'<p class="mut">Nada por aqui.</p>'}</div>`;
 const g=k=='passagens'?[
  gr('Atrasadas',a.filter(o=>o.d<0&&o.x.status!='enviado'),'var(--rd)'),
  gr('Esta semana',a.filter(o=>o.d>=0&&o.d<=6-w),'var(--or)'),
  gr('Próxima semana',a.filter(o=>o.d>=7-w&&o.d<=13-w),'var(--bl)')]
 :[gr('Pendentes ou solicitadas, até 7 dias',a.filter(o=>['pendente','solicitada'].includes(o.x.status)&&o.d<=7),'var(--or)')];
 return `<div class="card" style="margin-top:16px"><h2 style="font-size:16px">${k=='passagens'?'Passagens com prioridade':'Verbas com prioridade'}</h2><div class="pl hd"><span>Prazo</span><span>Título</span><span>Técnico</span><span>Local</span><span>Período</span><span>Status</span>${k=='verbas'?'<span>Valor</span>':''}</div><div class="pg">${g.join('')}</div></div>`}
const calcHtml=e=>`<div class="calc"><b>Calcular alimentação</b><p class="mut">Os dias saem da data de ida e de volta. Saída depois das ${hh(S.cfg.corteCafe??12).slice(0,2)}h: sem café. Volta antes das ${hh(S.cfg.corte??17).slice(0,2)}h: sem janta no último dia.</p><label>Retorno às<input id="f-ret" type="time" value="${esc(e.retorno)}" onchange="auto()"></label><button class="b g" type="button" onclick="calc()">Recalcular</button></div>
 <label>Valor (R$)<input id="f-valor" inputmode="decimal" ${e.valor?'data-m="1"':''} oninput="this.dataset.m=1;ks()" value="${e.valor?String(e.valor).replace('.',','):''}" placeholder="0,00"></label>
 <label>Descrição<textarea id="f-desc" rows="2" oninput="$('#f-valor').dataset.m=1">${esc(e.descricao)}</textarea></label>`;
/* ---------- Feriados (almoço de fim de semana vale também nesses dias) ---------- */
const pascoa=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return `${y}-${String(Math.floor(n/31)).padStart(2,'0')}-${String(n%31+1).padStart(2,'0')}`};
const FER_FIXOS=[['01-01','Confraternização Universal'],['04-21','Tiradentes'],['05-01','Dia do Trabalho'],['09-07','Independência'],['10-12','Nossa Senhora Aparecida'],['11-02','Finados'],['11-15','Proclamação da República'],['11-20','Consciência Negra'],['12-25','Natal']];
function feriadosAno(y){const p=pascoa(y),L=FER_FIXOS.map(([d,n])=>[y+'-'+d,n]);L.push([somaD(p,-2),'Sexta-feira Santa']);
 if(S.cfg.ferFacult!==false)L.push([somaD(p,-48),'Carnaval'],[somaD(p,-47),'Carnaval'],[somaD(p,60),'Corpus Christi']);
 (S.cfg.ferExtras||'').split(/\n|;/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const m=x.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s*[-–]?\s*(.*)$/);if(!m||(m[3]&&+m[3]!=y))return;L.push([`${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`,m[4]||'Feriado'])});
 return L.sort((a,b)=>a[0].localeCompare(b[0]))}
const FERC={};
const feriado=d=>{if(!d)return '';const y=+d.slice(0,4),k=y+'|'+S.cfg.ferFacult+'|'+(S.cfg.ferExtras||'');if(!FERC[k])FERC[k]=new Map(feriadosAno(y));return FERC[k].get(d)||''};
/* Regras de horário: saída depois do corte do café = sem café; volta antes do corte da janta = sem janta no último dia */
const hh=n=>String(+n||0).padStart(2,'0')+':00';
const semCafeH=h=>!!h&&h>hh(S.cfg.corteCafe??12);
const semJantaH=h=>!!h&&h<hh(S.cfg.corte??17);
const almFds=d=>{const w=new Date(d+'T12:00').getDay();return w==0||w==6||!!feriado(d)};
function salvarFer(){S.cfg.ferFacult=$('#f-ferFacult').checked;S.cfg.ferExtras=$('#f-ferExtras').value;save();render();toast('Feriados salvos')}
function calcVal(){const c=S.cfg,dt=v('dt'),dv=v('dv')>dt?v('dv'):dt,r=v('ret'),[h,m]=(r||'0:0').split(':').map(Number),t=TIPOS.filter((x,i)=>$('#f-tp'+i)&&$('#f-tp'+i).checked);
 const n=dt?Math.round((new Date(dv+'T00:00')-new Date(dt+'T00:00'))/864e5)+1:1;
 const cv={'Carro':c.cafeCarro,'Avião':c.cafeAero,'Rodoviária':c.cafeRodo,'Hotel':c.cafeHotel},hi=v('hida'),sc=semCafeH(hi),sj=semJantaH(r),cafe=sc?0:t.includes('Avião')?c.cafeAero:t.includes('Rodoviária')?c.cafeRodo:c.cafeCarro,j=n-(sj?1:0);
 let alm=0,fds=0;const fe=[];for(let i=0;i<n;i++){const w=dt?new Date(dt+'T00:00'):null;if(w)w.setDate(w.getDate()+i);const e=w&&almFds(iso(w));alm+=e?c.almocoFds:c.almoco;if(e)fds++;const fn=w&&feriado(iso(w));if(fn)fe.push(fn)}
 return{total:cafe+alm+j*c.janta,desc:`${n} dia(s). ${sc?`Sem café (saída às ${hi})`:`Café ${R(cafe)}`}, almoço ${n-fds}x ${R(c.almoco)}${fds?`, ${fds}x ${R(c.almocoFds)} em fim de semana/feriado${fe.length?' ('+[...new Set(fe)].join(', ')+')':''}`:''}, ${j?`janta ${j}x ${R(c.janta)}${sj?` (sem janta no último dia, volta às ${r})`:''}`:`sem janta (volta às ${r})`}`}}
const gvHtml=e=>{const lk=e.id&&S.verbas.find(v=>v.passagemId==e.id);return lk?`<p class="mut">Verba já gerada: ${R(lk.valor)} (${esc(lk.status)}). Para alterar, use a aba Verbas.</p>`:`<label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input type="checkbox" id="f-gv" style="width:auto" ${e.id?'':'checked'}>Gerar a verba junto com esta passagem</label>`+calcHtml(e)};
function calc(){const a=$('#f-valor');if(!a)return;if(!v('dt'))return toast('Informe a data de ida para calcular');delete a.dataset.m;auto()}
function auto(){const a=$('#f-valor');if(!a||a.dataset.m||!v('dt'))return;const o=calcVal();a.value=o.total.toFixed(2).replace('.',',');$('#f-desc').value=o.desc;ks()}
function lista(k){
 const f=F[k],e=S[k].find(x=>x.id==E[k])||{},fs=(a,key,l)=>`<select onchange="flt.${key}=this.value;fl('${k}')"><option value="">${l}</option>${a.map(o=>`<option ${flt[key]==o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
 return `<h1>${f.n}</h1>${prio(k)}<div class="grid"><div class="card"><h2>${E[k]?'Editar':'Nova'} ${k=='verbas'?'verba':'passagem'}</h2><div class="fm">
 <label>Título do e-mail<input id="f-titulo" value="${esc(e.tituloEmail)}" data-manual="${e.tituloEmail&&e.tituloEmail!=tituloPad(e[f.t],e[f.d],e.dataVolta,e.local)?1:''}" oninput="this.dataset.manual=this.value.trim()?1:'';if(!this.dataset.manual)titAuto()" placeholder="Preenchido sozinho com técnico, datas e local"><small class="mut" style="font-weight:400">Se você digitar, fica o seu título. Apague o campo para voltar ao automático.</small></label>
 <label>Técnico<input id="f-tec" list="dl-t" value="${esc(e[f.t])}" oninput="titAuto()"></label>
 <label>Hospital ou local<input id="f-loc" list="dl-h" value="${esc(e.local)}" oninput="$('#cc').innerHTML=chips(this.value);titAuto()"><span id="cc">${chips(e.local)}</span></label>
 <div class="row"><label>Data de ida<input type="date" id="f-dt" value="${esc(e[f.d])}" onchange="auto();titAuto()"></label><label>Data de volta<input type="date" id="f-dv" value="${esc(e.dataVolta)}" onchange="auto();titAuto()"></label></div>
 <label>Tipo de viagem (pode marcar mais de um)</label><div class="row">${TIPOS.map((t,i)=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="f-tp${i}" style="width:auto" onchange="auto()" ${tp(e).includes(t)?'checked':''}>${t}</label>`).join('')}</div>
 <div class="row"><label>Horário de ida<input type="time" id="f-hida" value="${esc(e.horaIda)}" onchange="auto()"></label>${k=='passagens'?`<label>Carro (se marcar Carro)<select id="f-car">${opt(['Locação',...carros()],e.carro||'Locação')}</select></label>`:''}</div>
 <label>Motivo<input id="f-mot" list="dl-m" value="${esc(e.motivo)}" placeholder="Escolha ou digite um novo"></label>
 <label>Status<select id="f-st">${opt(ST[k],e.status)}</select></label>
 ${k=='verbas'?calcHtml(e)+prest(e):custHtml(e)+gvHtml(e)}
 <div class="row"><button class="b" onclick="salvar('${k}')">Salvar</button>${E[k]?`<button class="b g" onclick="E['${k}']=0;render()">Cancelar</button>`:''}</div></div></div>
 <div class="card"><h2>Filtrar</h2><div class="fm"><input placeholder="Buscar por técnico, local, motivo..." value="${esc(flt.q)}" oninput="flt.q=this.value;fl('${k}')">${fs(ST[k],'s','Todos os status')}${fs(TIPOS,'t','Todos os tipos')}${fs(mots(),'m','Todos os motivos')}<div class="row"><label>Período, de<input type="date" value="${esc(flt.a)}" onchange="flt.a=this.value;fl('${k}')"></label><label>até<input type="date" value="${esc(flt.b)}" onchange="flt.b=this.value;fl('${k}')"></label></div><button class="b g" onclick="flt={};render()">Limpar filtros</button></div></div></div><div id="lst"></div>`}
function titAuto(){const t=$('#f-titulo');if(!t||t.dataset.manual)return;t.value=tituloPad(v('tec'),v('dt'),v('dv'),v('loc'))}
function salvar(k){const f=F[k],o={tituloEmail:v('titulo'),[f.t]:v('tec'),local:v('loc'),[f.d]:v('dt'),dataVolta:v('dv'),tipo:TIPOS.filter((t,i)=>$('#f-tp'+i).checked),motivo:v('mot'),status:v('st')};
 if(!o[f.t]||!o.local||!o[f.d])return toast('Preencha técnico, local e data');
 if(o.dataVolta&&o.dataVolta<o[f.d])return toast('A data de volta não pode ser antes da ida');
 if($('#f-ret'))o.retorno=v('ret');
 o.horaIda=v('hida');
 if(k=='passagens'){o.carro=o.tipo.includes('Carro')?v('car'):'';const cc=carroConf(o.carro,o.dataViagem,o.dataVolta,E[k]);if(cc&&!confirm(`${o.carro} já está com ${cc.nomeTecnico} de ${fd(cc.dataViagem).slice(0,5)} a ${fd(cc.dataVolta||cc.dataViagem).slice(0,5)}. Salvar mesmo assim?`))return}
 if(!o.tituloEmail)o.tituloEmail=tituloPad(o[f.t],o[f.d],o.dataVolta,o.local);
 if(k=='passagens'){o.custos={passagem:pv(v('kp')),hotel:pv(v('kh')),carro:pv(v('kc')),outros:pv(v('ko'))};o.localizador=v('loca')}
 const cur=S[k].find(x=>x.id==E[k])||{},cf=conflitos(o[f.t],o[f.d],o.dataVolta,E[k]).filter(c=>!(cur.passagemId&&c.k=='passagens'&&c.x.id==cur.passagemId))[0];
 if(cf&&!confirm(`${o[f.t]} já tem viagem em ${cf.x.local} de ${fd(cf.a).slice(0,5)} a ${fd(cf.b).slice(0,5)}. Salvar mesmo assim?`))return;
 if(k=='verbas'){o.valor=pv(v('valor'));o.descricao=v('desc');const g=v('gasto');o.gasto=g?pv(g):'';o.obsPrest=v('obsp')}
 lembrar(o[f.t],o.local,o.motivo);
 let gv=false;
 if(k=='passagens'){gv=!!($('#f-gv')&&$('#f-gv').checked);
  if(E[k])S.verbas.filter(x=>x.passagemId==E[k]).forEach(x=>Object.assign(x,{tituloEmail:o.tituloEmail,tecnico:o.nomeTecnico,local:o.local,data:o.dataViagem,dataVolta:o.dataVolta,tipo:o.tipo,motivo:o.motivo,horaIda:o.horaIda}));
  if(gv){const pid=E[k]||(o.id=Date.now()),c=calcVal(),s=v('valor');
   S.verbas.unshift({id:Date.now()+3,passagemId:pid,tituloEmail:o.tituloEmail,tecnico:o.nomeTecnico,local:o.local,data:o.dataViagem,dataVolta:o.dataVolta,retorno:v('ret'),horaIda:o.horaIda,tipo:o.tipo,motivo:o.motivo,status:'pendente',valor:s?pv(s):c.total,descricao:v('desc')||c.desc})}}
 up(k,o);if(gv)toast('Passagem salva e verba gerada')}
function fl(k){const f=F[k],q=(flt.q||'').toLowerCase();
 const a=S[k].filter(x=>(!flt.s||x.status==flt.s)&&(!flt.t||tp(x).includes(flt.t))&&(!flt.m||x.motivo==flt.m)&&(!flt.a||(x.dataVolta||x[f.d])>=flt.a)&&(!flt.b||x[f.d]<=flt.b)&&(!q||[x.tituloEmail,x[f.t],x.local,x.descricao,x.motivo,x.localizador].join(' ').toLowerCase().includes(q))).sort((a,b)=>String(b[f.d]).localeCompare(String(a[f.d])));
 const cs=cfSet(),tot=k=='verbas'?', total '+R(a.reduce((s,x)=>s+(+x.valor||0),0)):'';
 $('#lst').innerHTML=`<div class="card"><h2>${a.length} registro(s)${tot}</h2>`+(a.map(x=>{const d=dif(x[f.d]);
 return `<div class="it" id="r-${x.id}"><div><b>${esc(x.tituloEmail||x[f.t])}</b><div class="mut">${esc(x[f.t])}, ${esc(x.local)}, ${per(x,f)}</div><div>${tp(x).map(t=>`<span class="ch">${esc(t)}</span>`).join('')}${x.motivo?`<span class="ch vi">${esc(x.motivo)}</span>`:''}${k=='verbas'?`<span class="ch or">${R(x.valor)}</span>`:''}${k=='verbas'?(s=>s==null?'':`<span class="ch ${s==0?'gr':'or'}">${saldoTxt(s)}</span>`)(saldo(x)):''}${k=='passagens'?(c=>(c>0?`<span class="ch or" title="Com verba: ${R(custoTotal(x))}">Custos ${R(c)}</span>`:'')+(x.localizador?`<span class="ch">${esc(x.localizador)}</span>`:''))(custoViagem(x)):''}${k=='passagens'&&carroEmp(x)?`<span class="ch gr">${esc(x.carro)}</span>`:''}${cs.has(k+x.id)?'<span class="ch rd">conflito de datas</span>':''}${k=='passagens'?(lk=>lk?`<span class="ch or">Verba ${R(lk.valor)}, ${esc(lk.status)}</span>`:'')(S.verbas.find(y=>y.passagemId==x.id)):''}${!FIM[k].includes(x.status)&&d<0?`<span class="ch rd">atrasada ${-d}d</span>`:''}${chips(x.local)}</div>${x.descricao?`<div class="mut">${esc(x.descricao)}</div>`:''}</div>
 <div class="ac"><select aria-label="Status" data-st="${esc(x.status)}" onchange="stt('${k}',${x.id},this.value)">${opt(ST[k],x.status)}</select><button title="Editar" onclick="ed('${k}',${x.id})">Editar</button><button title="Pedido por e-mail" onclick="pedido('${k}',${x.id})">Pedido</button><button title="Duplicar" onclick="dup('${k}',${x.id})">Duplicar</button><button title="Excluir" onclick="del('${k}',${x.id})">Excluir</button></div></div>`}).join('')||'<p class="mut">Nada por aqui ainda. Preencha o formulário para começar.</p>')+'</div>'}
