/* =====================================================================
   carros.js — Tela Carros: reservas dos carros da empresa a partir das passagens.
   ===================================================================== */
/* ---------- Carros ---------- */
const carros=()=>(S.cfg.carros||[]).filter(Boolean);
const carroConf=(car,a,b,ig)=>{if(!car||car=='Locação')return null;b=b||a;return S.passagens.find(o=>o.id!=ig&&o.carro==car&&tp(o).includes('Carro')&&o.dataViagem<=b&&(o.dataVolta||o.dataViagem)>=a)};
function pgCarros(){const h=iso(hoje()),L=S.cfg.linkCarros;
 return `<h1>Carros</h1><p class="mut">Reservas dos carros da empresa, feitas nas passagens (tipo Carro). Nomes dos carros e link da planilha ficam em Ajustes.</p>
 <div class="grid">${carros().map(c=>{const r=S.passagens.filter(o=>o.carro==c&&tp(o).includes('Carro')&&(o.dataVolta||o.dataViagem)>=h).sort((p,q)=>p.dataViagem.localeCompare(q.dataViagem)),ag=r.find(o=>o.dataViagem<=h);
 return `<div class="card"><h2>${esc(c)}</h2><p>${ag?`<span class="ch or">Em uso: ${esc(ag.nomeTecnico)} até ${fd(ag.dataVolta||ag.dataViagem).slice(0,5)}</span>`:'<span class="ch gr">Livre hoje</span>'}</p>${r.map(o=>`<div class="it" style="cursor:pointer" onclick="foco('passagens',${o.id})"><div><b>${esc(o.nomeTecnico)}</b><div class="mut">${esc(o.local)}, ${per(o,F.passagens)}</div></div></div>`).join('')||'<p class="mut">Sem reservas futuras.</p>'}</div>`}).join('')||'<div class="card"><p class="mut">Cadastre os carros em Ajustes.</p></div>'}</div>
 ${L?`<a class="b" style="max-width:340px" href="${esc(L)}" target="_blank" rel="noopener">Abrir planilha de reservas</a>`:''}`}
