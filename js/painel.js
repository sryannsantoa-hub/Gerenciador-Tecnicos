/* =====================================================================
   painel.js — Tela Painel: indicadores, prioridades, gráfico da semana, custos do mês e conflitos.
   ===================================================================== */

/* ---------- Painel ---------- */
function painel(){
 const p=S.passagens,vb=S.verbas,h=new Date().getHours(),pc=(a,k)=>a.length?Math.round(a.filter(x=>FIM[k].includes(x.status)).length/a.length*100):0;
 const ring=(n,l,c)=>`<div class="rg"><div class="ring" style="--p:${n};--c:${c}"><i>${n}%</i></div><span class="mut">${l}</span></div>`;
 const pri=[...p.filter(x=>x.status!='enviado'&&dif(x.dataViagem)<=14).map(x=>({k:'passagens',x,d:dif(x.dataViagem),t:x.nomeTecnico})),
  ...vb.filter(x=>['pendente','solicitada'].includes(x.status)&&dif(x.data)<=7).map(x=>({k:'verbas',x,d:dif(x.data),t:x.tecnico}))].sort((a,b)=>a.d-b.d);
 const ini=new Date(hoje());ini.setDate(ini.getDate()-ini.getDay());
 const sem=[...Array(7)].map((_,i)=>{const d=new Date(ini);d.setDate(d.getDate()+i);const s=iso(d);return{l:'DSTQQSS'[i],hj:s==iso(hoje()),n:p.filter(x=>x.dataViagem==s).length+vb.filter(x=>x.data==s).length}});
 const mx=Math.max(1,...sem.map(s=>s.n));
 const pm={};vb.forEach(x=>{const m=x.motivo||'Sem motivo';pm[m]=(pm[m]||0)+(+x.valor||0)});
 const lm=Object.entries(pm).sort((a,b)=>b[1]-a[1]).slice(0,6),mm=Math.max(1,...lm.map(e=>e[1]));
 const bk=S.cfg.backup?Math.floor((Date.now()-S.cfg.backup)/864e5):null;
 return `<div class="top"><div><h1>Boa ${h<12?'dia':h<18?'tarde':'noite'}</h1><p class="mut">${new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}. Controle de passagens e verbas dos técnicos.</p></div><span id="clk"></span></div>
 ${(()=>{const ab=p.filter(x=>!FIM.passagens.includes(x.status)),vl=vb.filter(x=>['pendente','solicitada'].includes(x.status)),cf=pares().length,k=(l,n,sub,c,al)=>`<div class="kpi ${al?'alerta':''}" style="--k:${c}"><span>${l}</span><strong>${n}</strong><small>${sub}</small></div>`;
  return `<div class="kpis">${k('Passagens em aberto',ab.length,'ainda não enviadas','var(--bl)')}${k('Verbas a liberar',vl.length,R(vl.reduce((s,x)=>s+(+x.valor||0),0))+' no total','var(--vi)')}${k('Prioridades',pri.length,'nos próximos dias','var(--or)',pri.some(o=>o.d<=3))}${k('Conflitos de agenda',cf,cf?'técnico em duas viagens':'nenhum conflito','var(--rd)',cf>0)}</div>`})()}
 ${p.length+vb.length?'':'<div class="card" style="margin-top:18px"><h2>Sistema vazio</h2><p class="mut" style="margin-bottom:12px">Para conhecer o sistema, carregue alguns registros fictícios.</p><button class="b" onclick="carregarExemplo()">Carregar dados de exemplo</button></div>'} <div class="grid">
 <div class="card"><h2>Andamento</h2><div class="rings">${ring(pc(p,'passagens'),'Passagens enviadas','var(--bl)')}${ring(pc(vb,'verbas'),'Verbas liberadas ou pagas','var(--vi)')}</div></div>
 <div class="card"><h2>Esta semana</h2><div class="bars">${sem.map(s=>`<div class="c ${s.hj?'t':''}"><i style="--h:${s.n/mx*80}%"></i>${s.l}${s.n?' '+s.n:''}</div>`).join('')}</div></div>
 <div class="card"><h2>Backup</h2>${bkCard()}</div></div>
 <div class="grid"><div class="card"><h2>Prioridades (${pri.length})</h2>${pri.slice(0,8).map(({k,x,d,t})=>`<div class="it" style="cursor:pointer" onclick="foco('${k}',${x.id})"><div><b>${esc(t)}</b><div class="mut">${k=='verbas'?'Verba':'Passagem'}, ${esc(x.local)}${x.motivo?', '+esc(x.motivo):''}</div></div><span class="ch ${d<=3?'rd':'or'}">${d<0?'atrasada '+-d+'d':d==0?'hoje':'em '+d+'d'}</span></div>`).join('')||'<p class="mut">Nada urgente no momento.</p>'}</div>
 <div class="card"><h2>Verba por motivo</h2>${lm.map(([m,t])=>`<div class="hb"><span class="mut">${esc(m)}</span><u style="width:${t/mm*100}%"></u><b>${R(t)}</b></div>`).join('')||'<p class="mut">Cadastre verbas com motivo para ver o resumo.</p>'}</div></div>
 <div class="grid">${cardCustos()}${cardConf()}</div>`}
