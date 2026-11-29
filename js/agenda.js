/* =====================================================================
   agenda.js — Tela Agenda: calendário mensal com as viagens de cada técnico.
   ===================================================================== */
/* ---------- Agenda ---------- */
const AG={m:new Date(hoje().getFullYear(),hoje().getMonth(),1),off:new Set(),q:''};
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const cor=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return `hsl(${h} 62% 48%)`};
const sig=n=>n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const viagens=()=>[...S.passagens.map(x=>({k:'passagens',x,t:x.nomeTecnico,a:x.dataViagem,b:x.dataVolta||x.dataViagem})),...S.verbas.filter(x=>!x.passagemId).map(x=>({k:'verbas',x,t:x.tecnico,a:x.data,b:x.dataVolta||x.data}))].filter(o=>o.t&&o.a);
const tecs=()=>[...new Set([...S.tecnicos.map(t=>t.nome),...viagens().map(o=>o.t)])].sort((a,b)=>a.localeCompare(b));
function agenda(){return `<h1>Agenda</h1><div class="ag"><div class="card"><label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input type="checkbox" style="width:auto" id="ag-all" onchange="agAll(this.checked)">Marcar todos</label><input placeholder="Buscar técnico" style="margin:10px 0" oninput="AG.q=this.value;agL()"><div id="agl"></div></div>
 <div class="card"><div class="top" style="margin-bottom:14px"><div style="display:flex;gap:8px"><button class="b g" onclick="agM(0)">Hoje</button><button class="b g" onclick="agM(-1)">Anterior</button><button class="b g" onclick="agM(1)">Próximo</button></div><h2 id="agt" style="font-size:22px;margin:0"></h2></div><div id="agc"></div><p class="mut" style="margin-top:10px;font-size:12px">Clique em uma viagem para abrir o registro. Borda tracejada indica verba sem passagem.</p></div></div>`}
function agL(){const q=AG.q.toLowerCase(),mo=iso(AG.m).slice(0,7),vs=viagens(),cnt=t=>vs.filter(o=>o.t==t&&o.a.slice(0,7)<=mo&&o.b.slice(0,7)>=mo).length;
 $('#agl').innerHTML=tecs().filter(t=>t.toLowerCase().includes(q)).map(t=>`<label class="tl"><input type="checkbox" data-t="${esc(t)}" ${AG.off.has(t)?'':'checked'} onchange="agT(this.dataset.t,this.checked)"><i style="width:10px;height:10px;border-radius:50%;background:${cor(t)}"></i><span>${esc(t)}</span><em>${cnt(t)}</em></label>`).join('')||'<p class="mut">Cadastre técnicos na aba Técnicos.</p>';
 const a=$('#ag-all');if(a)a.checked=!AG.off.size}
function agC(){const cs=cfSet(),y=AG.m.getFullYear(),mo=AG.m.getMonth(),off=AG.m.getDay(),n=Math.ceil((off+new Date(y,mo+1,0).getDate())/7)*7,vs=viagens().filter(o=>!AG.off.has(o.t)).sort((p,q)=>p.t.localeCompare(q.t));
 let h=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d=>`<div class="hd">${d}</div>`).join('');
 for(let i=0;i<n;i++){const d=new Date(y,mo,1-off+i),s=iso(d);
  const ev=vs.filter(o=>o.a<=s&&o.b>=s).map(o=>`<div class="ev ${o.k=='verbas'?'v':''} ${cs.has(o.k+o.x.id)?'cf':''}" title="${esc(o.t)}, ${esc(o.x.local)}, ${fd(o.a)} a ${fd(o.b)}${o.x.motivo?', '+esc(o.x.motivo):''}" onclick="foco('${o.k}',${o.x.id})"><i style="background:${cor(o.t)}">${sig(o.t)}</i><span>${o.a!=o.b&&s==o.a?'Ida: ':o.a!=o.b&&s==o.b?'Volta: ':''}${esc(o.x.local)}</span></div>`).join('');
  h+=`<div class="${d.getMonth()!=mo?'of':''} ${s==iso(hoje())?'hj':''}"><div class="dn">${d.getDate()}</div>${ev}</div>`}
 $('#agc').innerHTML=`<div class="cal">${h}</div>`;$('#agt').textContent=MES[mo]+' '+y}
const agT=(t,on)=>{on?AG.off.delete(t):AG.off.add(t);agL();agC()};
const agAll=on=>{on?AG.off.clear():tecs().forEach(t=>AG.off.add(t));agL();agC()};
const agM=d=>{AG.m=d?new Date(AG.m.getFullYear(),AG.m.getMonth()+d,1):new Date(hoje().getFullYear(),hoje().getMonth(),1);agL();agC()};
