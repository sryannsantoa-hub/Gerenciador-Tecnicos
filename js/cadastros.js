/* =====================================================================
   cadastros.js — Telas Técnicos e Hospitais: cadastro, edição e busca.
   ===================================================================== */
/* ---------- Técnicos ---------- */
function tecnicos(){const e=S.tecnicos.find(x=>x.id==E.tecnicos)||{};
 return `<h1>Técnicos</h1><div class="grid"><div class="card"><h2>${E.tecnicos?'Editar':'Novo'} técnico</h2><div class="fm"><label>Nome<input id="f-n" value="${esc(e.nome)}"></label><label>E-mail<input id="f-e" type="email" value="${esc(e.email)}"></label><label>Telefone<input id="f-tel" value="${esc(e.tel)}"></label><button class="b" onclick="salvarT()">Salvar técnico</button></div></div>
 <div class="card"><h2>${S.tecnicos.length} cadastrado(s)</h2>${[...S.tecnicos].sort((a,b)=>a.nome.localeCompare(b.nome)).map(t=>`<div class="it"><div><b>${esc(t.nome)}</b><div class="mut">${esc([t.email,t.tel].filter(Boolean).join(', '))||'sem contato'}</div><span class="ch">${S.passagens.filter(x=>x.nomeTecnico==t.nome).length} passagens</span><span class="ch">${S.verbas.filter(x=>x.tecnico==t.nome).length} verbas</span><span class="ch">${S.certificados.filter(x=>x.tec==t.nome).length} certificados</span>${(c=>c>0?`<span class="ch or">Custo total ${R(c)}</span>`:'')(custoBy('nomeTecnico','tecnico',t.nome))}</div><div class="ac"><button title="Editar" onclick="ed('tecnicos',${t.id})">Editar</button><button title="Excluir" onclick="del('tecnicos',${t.id})">Excluir</button></div></div>`).join('')||'<p class="mut">Cadastre o primeiro técnico ao lado.</p>'}</div></div>`}
function salvarT(){const n=v('n');if(!n)return toast('Informe o nome');const ex=S.tecnicos.find(x=>x.nome.toLowerCase()==n.toLowerCase());if(ex&&!E.tecnicos)E.tecnicos=ex.id;
 const old=S.tecnicos.find(x=>x.id==E.tecnicos);
 if(old&&old.nome!=n)[['passagens','nomeTecnico'],['verbas','tecnico'],['certificados','tec']].forEach(([k,c])=>S[k].forEach(x=>{if(x[c]==old.nome)x[c]=n}));
 up('tecnicos',{nome:n,email:v('e'),tel:v('tel')})}

/* ---------- Hospitais ---------- */
function hospitais(){const e=S.hospitais.find(x=>x.id==E.hospitais)||{};
 return `<h1>Hospitais</h1><div class="grid"><div class="card"><h2>${E.hospitais?'Editar':'Novo'} hospital</h2><div class="fm"><label>Nome<input id="f-n" value="${esc(e.nome)}"></label><label>Cidade e UF<input id="f-cid" value="${esc(e.cidade)}"></label><label>Contratos</label><div class="row">${CONT.map((c,i)=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="f-c${i}" style="width:auto" ${(e.contratos||[]).includes(c)?'checked':''}>${c}</label>`).join('')}</div><button class="b" onclick="salvarH()">Salvar hospital</button></div></div>
 <div class="card"><h2>Buscar</h2><input placeholder="Nome ou cidade..." value="${esc(flt.q)}" oninput="flt.q=this.value;hl()"></div></div><div id="lst"></div>`}
function hl(){const q=(flt.q||'').toLowerCase();
 const a=S.hospitais.filter(h=>!q||(h.nome+' '+(h.cidade||'')).toLowerCase().includes(q)).sort((a,b)=>a.nome.localeCompare(b.nome));
 $('#lst').innerHTML=`<div class="card"><h2>${a.length} hospital(is)</h2>`+(a.map(h=>`<div class="it"><div><b>${esc(h.nome)}</b><div class="mut">${esc(h.cidade)||'cidade não informada'}</div>${(h.contratos||[]).map(c=>`<span class="ch gr">${c}</span>`).join('')||'<span class="ch">sem contrato</span>'}<span class="ch">${S.passagens.filter(x=>x.local==h.nome).length+S.verbas.filter(x=>x.local==h.nome).length} viagens</span>${(c=>c>0?`<span class="ch or">Custo total ${R(c)}</span>`:'')(custoBy('local','local',h.nome))}</div><div class="ac"><button title="Editar" onclick="ed('hospitais',${h.id})">Editar</button><button title="Excluir" onclick="del('hospitais',${h.id})">Excluir</button></div></div>`).join('')||'<p class="mut">Nenhum hospital ainda. Eles entram sozinhos quando você preenche uma viagem.</p>')+'</div>'}
function salvarH(){const n=v('n');if(!n)return toast('Informe o nome');
 const ex=S.hospitais.find(x=>x.nome.toLowerCase()==n.toLowerCase());if(ex&&!E.hospitais)E.hospitais=ex.id;
 const old=S.hospitais.find(x=>x.id==E.hospitais);
 if(old&&old.nome!=n)['passagens','verbas'].forEach(k=>S[k].forEach(x=>{if(x.local==old.nome)x.local=n}));
 if(old&&old.nome!=n)S.certificados.forEach(x=>{if(x.loc==old.nome)x.loc=n});
 up('hospitais',{nome:n,cidade:v('cid'),contratos:CONT.filter((c,i)=>$('#f-c'+i).checked)})}
