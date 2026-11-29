/* =====================================================================
   custos-email.js — Custos das viagens, detecção de conflitos de agenda e janela de texto de e-mail para o técnico.
   ===================================================================== */
/* ---------- Custos, conflitos e e-mail ---------- */
const custoViagem=x=>Object.values((x&&x.custos)||{}).reduce((s,n)=>s+(+n||0),0);
const verbaDe=p=>S.verbas.find(y=>y.passagemId==p.id);
const custoTotal=p=>custoViagem(p)+S.verbas.filter(y=>y.passagemId==p.id).reduce((s,y)=>s+(+y.valor||0),0);
const custoBy=(fp,fv,n)=>S.passagens.filter(x=>x[fp]==n).reduce((s,x)=>s+custoViagem(x),0)+S.verbas.filter(x=>x[fv]==n).reduce((s,x)=>s+(+x.valor||0),0);
const nm=n=>n===''||n==null?'':String(n).replace('.',',');
const saldo=x=>x.gasto===''||x.gasto==null?null:Math.round(((+x.valor||0)-(+x.gasto||0))*100)/100;
const saldoTxt=s=>s==null?'':s>0?'Devolver '+R(s):s<0?'Reembolsar '+R(-s):'Fechado';
const tituloPad=(t,d,dv,loc)=>{if(!t||!d)return '';const[,ma,da]=d.split('-');let pr=`${da}/${ma}`;if(dv&&dv>d){const[,mb,db]=dv.split('-');pr=`${da}${dias(d,dv)==2?' e ':' a '}${db}/${mb}`}return `Viagem: Técnico ${t.trim()} (${pr})${loc&&loc.trim()?' '+loc.trim():''}`};
const nome=n=>String(n||'').trim().toLowerCase();
const conflitos=(t,a,b,ig)=>{t=nome(t);b=b||a;return t&&a?viagens().filter(o=>o.x.id!=ig&&nome(o.t)==t&&o.a<=b&&o.b>=a):[]};
function pares(){const vs=viagens(),r=[];for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){const p=vs[i],q=vs[j];if(nome(p.t)==nome(q.t)&&p.a<=q.b&&p.b>=q.a)r.push([p,q])}return r}
const cfSet=()=>{const s=new Set();pares().forEach(([p,q])=>{s.add(p.k+p.x.id);s.add(q.k+q.x.id)});return s};
const cardCustos=()=>{const m=iso(new Date()).slice(0,7),pt=S.passagens.filter(x=>String(x.dataViagem).startsWith(m)),vb=S.verbas.filter(x=>String(x.data).startsWith(m)),tt={},add=(n,c)=>{if(n&&c)tt[n]=(tt[n]||0)+c},tc=pt.reduce((s,x)=>s+custoViagem(x),0),tv=vb.reduce((s,x)=>s+(+x.valor||0),0);
 pt.forEach(x=>add(x.nomeTecnico,custoViagem(x)));vb.forEach(x=>add(x.tecnico,+x.valor||0));
 const t3=Object.entries(tt).sort((a,b)=>b[1]-a[1]).slice(0,3),mx=Math.max(1,...t3.map(e=>e[1]));
 return `<div class="card"><h2>Custos do mês</h2><div class="it" style="border:0;padding-top:0"><span class="mut">Passagens, hotel, carro e outros</span><b>${R(tc)}</b></div><div class="it"><span class="mut">Verbas</span><b>${R(tv)}</b></div><div class="it"><b>Total geral</b><b>${R(tc+tv)}</b></div><h2 style="margin-top:10px">Top 3 técnicos</h2>${t3.map(([n,t])=>`<div class="hb"><span class="mut">${esc(n)}</span><u style="width:${t/mx*100}%"></u><b>${R(t)}</b></div>`).join('')||'<p class="mut">Sem custos neste mês.</p>'}</div>`};
const cardConf=()=>{const a=pares(),d=o=>fd(o.a).slice(0,5)+(o.b!=o.a?' a '+fd(o.b).slice(0,5):'');
 return `<div class="card"><h2>Conflitos de agenda (${a.length})</h2>${a.slice(0,8).map(([p,q])=>`<div class="it" style="cursor:pointer" onclick="foco('${p.k}',${p.x.id})"><div><b>${esc(p.t)}</b><div class="mut">${esc(p.x.local)} (${d(p)}) × ${esc(q.x.local)} (${d(q)})</div></div></div>`).join('')||'<p class="mut">Nenhum conflito</p>'}${a.length>8?`<p class="mut">e mais ${a.length-8}</p>`:''}</div>`};
const custHtml=e=>{const c=e.custos||{},f=(id,l,x)=>`<label>${l}<input id="f-${id}" inputmode="decimal" value="${nm(x)}" placeholder="0,00" oninput="kt()"></label>`;
 return `<div class="calc"><b>Custos da viagem</b><div class="row">${f('kp','Passagem (R$)',c.passagem)}${f('kh','Hotel (R$)',c.hotel)}</div><div class="row">${f('kc','Carro/combustível/pedágio (R$)',c.carro)}${f('ko','Outros (R$)',c.outros)}</div><label>Localizador / companhia<input id="f-loca" value="${esc(e.localizador)}"></label><p>Total de custos: <b id="ktot">${R(custoViagem(e))}</b></p></div>`};
const kt=()=>{$('#ktot').textContent=R(['kp','kh','kc','ko'].reduce((s,i)=>s+pv(v(i)),0))};
const prest=e=>`<div class="calc"><b>Prestação de contas</b><label>Gasto comprovado (R$)<input id="f-gasto" inputmode="decimal" value="${nm(e.gasto)}" placeholder="0,00" oninput="ks()"></label><label>Observação<textarea id="f-obsp" rows="2">${esc(e.obsPrest)}</textarea></label><p id="ksal"><b>${saldoTxt(saldo(e))}</b></p></div>`;
function ks(){const a=$('#ksal');if(!a)return;const g=v('gasto');a.innerHTML='<b>'+saldoTxt(g?Math.round((pv(v('valor'))-pv(g))*100)/100:null)+'</b>'}
const EM={};
function fechaM(){const d=$('#em');if(d)d.remove()}
const mailM=()=>'mailto:'+EM.para+'?subject='+encodeURIComponent($('#em-a').value)+'&body='+encodeURIComponent($('#em-c').value);
async function copM(){const t=$('#em-a').value+'\n\n'+$('#em-c').value.replace(/\*\*/g,'');
 try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}toast('Texto copiado')}
function resumoTec(x){const h=S.hospitais.find(y=>nome(y.nome)==nome(x.local))||{},vb=verbaDe(x),ret=x.retorno||(vb&&vb.retorno)||'';
 return [`Técnico: ${x.nomeTecnico}`,`Hospital: ${x.local}${h.cidade?' - '+h.cidade:''}`,`Período: ${per(x,F.passagens)}`,tp(x).length&&`Tipo: ${tp(x).join(', ')}`,x.carro&&tp(x).includes('Carro')&&`Carro: ${x.carro}`,x.motivo&&`Motivo: ${x.motivo}`,x.localizador&&`Localizador/companhia: ${x.localizador}`,x.horaIda&&`Saída às ${x.horaIda}`,ret&&`Retorno às ${ret}`,(h.contratos||[]).length&&`Contratos do hospital: ${h.contratos.join(', ')}`,vb&&`Verba: ${R(vb.valor)}`].filter(Boolean).join('\n')}
function mail(id){const x=S.passagens.find(y=>y.id==id);if(!x)return;
 const h=S.hospitais.find(y=>nome(y.nome)==nome(x.local))||{},t=S.tecnicos.find(y=>nome(y.nome)==nome(x.nomeTecnico))||{},vb=verbaDe(x),ret=x.retorno||(vb&&vb.retorno)||'',ass=x.tituloEmail||tituloPad(x.nomeTecnico,x.dataViagem,x.dataVolta,x.local),
 corpo=[`Técnico: ${x.nomeTecnico}`,`Hospital: ${x.local}${h.cidade?' - '+h.cidade:''}`,`Período: ${per(x,F.passagens)}`,tp(x).length&&`Tipo: ${tp(x).join(', ')}`,x.motivo&&`Motivo: ${x.motivo}`,x.localizador&&`Localizador/companhia: ${x.localizador}`,ret&&`Retorno às ${ret}`,(h.contratos||[]).length&&`Contratos do hospital: ${h.contratos.join(', ')}`,vb&&`Verba: ${R(vb.valor)}`].filter(Boolean).join('\n');
 EM.para=t.email||'';fechaM();
 const d=document.createElement('div');d.id='em';d.onclick=e=>{if(e.target==d)fechaM()};
 d.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Texto do e-mail"><h2>Texto do e-mail</h2><div class="fm"><label>Assunto<input id="em-a" value="${esc(ass)}"></label><label>Corpo<textarea id="em-c" rows="13">${esc(corpo)}</textarea></label><div class="row"><button class="b" onclick="copM()">Copiar</button>${EM.para?'<a class="b" id="em-l" onclick="this.href=mailM()">Abrir no e-mail</a>':''}<button class="b g" onclick="fechaM()">Fechar</button></div>${EM.para?'':'<p class="mut">Técnico sem e-mail cadastrado.</p>'}</div></div>`;
 document.body.appendChild(d);if(EM.para)$('#em-l').href=mailM();$('#em-c').focus()}
document.addEventListener('keydown',e=>{if(e.key=='Escape')fechaM()});
