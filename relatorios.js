/* =====================================================================
   relatorios.js — Tela Relatórios: resumo por técnico, hospital ou motivo e exportação para Excel, CSV e PDF.
   ===================================================================== */
/* ---------- Relatórios ---------- */
const RP={a:iso(new Date(hoje().getFullYear(),hoje().getMonth(),1)),b:iso(new Date(hoje().getFullYear(),hoje().getMonth()+1,0)),g:'t',t:''};
const RPG={t:'Técnico',h:'Hospital',m:'Motivo'},r2=n=>Math.round(n*100)/100,dias=(a,b)=>Math.max(1,Math.round((new Date((b||a)+'T00:00')-new Date(a+'T00:00'))/864e5)+1);
function rpCalc(){const L=viagens().filter(o=>(!RP.a||o.a>=RP.a)&&(!RP.b||o.a<=RP.b)&&(!RP.t||nome(o.t)==nome(RP.t))).sort((p,q)=>p.a.localeCompare(q.a)||p.t.localeCompare(q.t)).map(o=>{const x=o.x,c=x.custos||{},vs=o.k=='passagens'?S.verbas.filter(y=>y.passagemId==x.id):[x],gs=vs.filter(y=>y.gasto!==''&&y.gasto!=null);
  const r={o,a:o.a,b:o.b,t:o.t,loc:x.local||'',mot:x.motivo||'',st:x.status||'',tipo:tp(x).join('+'),lz:x.localizador||'',n:dias(o.a,o.b),pas:+c.passagem||0,hot:+c.hotel||0,car:+c.carro||0,out:+c.outros||0,vb:vs.reduce((s,y)=>s+(+y.valor||0),0),gs:gs.reduce((s,y)=>s+(+y.gasto||0),0)};
  r.tot=r2(r.pas+r.hot+r.car+r.out+r.vb);return r});
 const soma=(k,a)=>({k,v:a.length,d:a.reduce((s,l)=>s+l.n,0),...Object.fromEntries(['pas','hot','car','out','vb','gs','tot'].map(f=>[f,r2(a.reduce((s,l)=>s+l[f],0))]))}),m={};
 L.forEach(l=>{const k=(RP.g=='h'?l.loc:RP.g=='m'?l.mot:l.t)||(RP.g=='m'?'Sem motivo':'Sem informação');(m[nome(k)]=m[nome(k)]||{k,a:[]}).a.push(l)});
 return{L,G:Object.values(m).map(({k,a})=>soma(k,a)).sort((a,b)=>b.tot-a.tot||a.k.localeCompare(b.k)),T:soma('Total',L)}}
const RPF=['pas','hot','car','out','vb','gs','tot'];
function rpMat(){const{L,G,T}=rpCalc();
 return{res:[[RPG[RP.g],'Viagens','Dias','Passagem','Hotel','Carro','Outros','Verbas','Gasto comprovado','Total'],...[...G,T].map(g=>[g.k,g.v,g.d,...RPF.map(f=>g[f])])],
 det:[['Ida','Volta','Técnico','Hospital','Motivo','Status','Tipo','Localizador','Dias','Passagem','Hotel','Carro','Outros','Verba','Gasto comprovado','Total'],...L.map(l=>[fd(l.a),fd(l.b),l.t,l.loc,l.mot,l.st,l.tipo,l.lz,l.n,l.pas,l.hot,l.car,l.out,l.vb,l.gs,l.tot])]}}
const rpNome=()=>`relatorio-viagens-${RP.a||'inicio'}_a_${RP.b||'fim'}`;
function relatorios(){const s=(k,v,l)=>`<option value="${v}" ${RP[k]==v?'selected':''}>${l}</option>`;
 return `<h1>Relatórios</h1><p class="mut">Passagens e verbas avulsas pela data de ida. Verbas ligadas a uma passagem somam na linha dela.</p><div class="card" style="margin-top:16px"><div class="fm"><div class="row"><label>De<input type="date" value="${esc(RP.a)}" onchange="RP.a=this.value;rpL()"></label><label>Até<input type="date" value="${esc(RP.b)}" onchange="RP.b=this.value;rpL()"></label></div>
 <div class="row"><label>Agrupar por<select onchange="RP.g=this.value;rpL()">${s('g','t','Técnico')}${s('g','h','Hospital')}${s('g','m','Motivo')}</select></label><label>Técnico<select onchange="RP.t=this.value;rpL()"><option value="">Todos</option>${tecs().map(t=>`<option ${RP.t==t?'selected':''}>${esc(t)}</option>`).join('')}</select></label></div>
 <div class="row"><button class="b" onclick="rpExcel()">Exportar Excel</button><button class="b g" onclick="rpPdf()">Exportar PDF</button></div></div></div><div id="rpr" style="margin-top:16px"></div>`}
function rpL(){const{L,G,T}=rpCalc(),h=['Viagens','Dias','Passagem','Hotel','Carro','Outros','Verbas','Gasto comprovado','Total'],f=['v','d',...RPF],rw=g=>`<td>${esc(g.k)}</td>`+f.map((c,i)=>`<td>${i<2?g[c]:R(g[c])}</td>`).join('');
 $('#rpr').innerHTML=`<div class="card"><h2>Resumo por ${RPG[RP.g].toLowerCase()}</h2>${L.length?`<div style="overflow-x:auto"><table class="rp"><thead><tr><th>${RPG[RP.g]}</th>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${G.map(g=>`<tr>${rw(g)}</tr>`).join('')}</tbody><tfoot><tr>${rw(T)}</tr></tfoot></table></div>`:'<p class="mut">Nenhuma viagem no período.</p>'}</div>
 <div class="card" style="margin-top:16px"><h2>Viagens do período (${L.length})</h2>${L.map(l=>{const ch=(n,x)=>x?`<span class="ch">${n} ${R(x)}</span>`:'';return `<div class="it" style="cursor:pointer" onclick="foco('${l.o.k}',${l.o.x.id})"><div><b>${esc(l.t)}, ${esc(l.loc)}</b><div class="mut">${fd(l.a)}${l.b!=l.a?' a '+fd(l.b):''}${l.mot?', '+esc(l.mot):''}</div><span class="ch" data-st="${esc(l.st)}">${esc(l.st)}</span>${ch('Passagem',l.pas)}${ch('Hotel',l.hot)}${ch('Carro',l.car)}${ch('Outros',l.out)}${l.vb?`<span class="ch or">Verba ${R(l.vb)}</span>`:''}${l.gs?`<span class="ch gr">Gasto ${R(l.gs)}</span>`:''}</div><b>${R(l.tot)}</b></div>`}).join('')||'<p class="mut">Nada por aqui.</p>'}</div>`}
let XLS=null;const xls=()=>XLS||(XLS=new Promise((ok,no)=>{if(window.XLSX)return ok();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{XLS=null;s.remove();no()};document.head.appendChild(s)}));
function rpCsv(m,n){const c=x=>{x=typeof x=='number'?String(x).replace('.',','):String(x??'');return /[;"\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x},l=a=>a.map(r=>r.map(c).join(';')).join('\r\n'),a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['﻿'+l(m.res)+'\r\n\r\n'+l(m.det)],{type:'text/csv;charset=utf-8'}));a.download=n+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function rpExcel(){const m=rpMat(),n=rpNome();
 try{await xls();const w=XLSX.utils.book_new(),s=a=>XLSX.utils.aoa_to_sheet(a);XLSX.utils.book_append_sheet(w,s(m.res),'Resumo');XLSX.utils.book_append_sheet(w,s(m.det),'Detalhado');XLSX.writeFile(w,n+'.xlsx');toast('Excel gerado')}
 catch(e){rpCsv(m,n);toast('Não consegui carregar o gerador de Excel (sem internet?). Baixei um CSV, que abre no Excel.')}}
async function rpPdf(){const{L,G,T}=rpCalc();try{await jsp()}catch(e){return toast('Não foi possível carregar o gerador de PDF. Verifique a internet.')}
 try{const d=new jspdf.jsPDF({orientation:'landscape',unit:'pt',format:'a4'}),mx=30,LIM=550,N=n=>(+n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),fc=x=>fd(x).slice(0,6)+fd(x).slice(8);let y=40;
  const cel=(r,w,al)=>{let x=mx;r.forEach((t,i)=>{const s=d.splitTextToSize(String(t??''),w[i]-6)[0]||'';if(al[i])d.text(s,x+w[i]-3,y,{align:'right'});else d.text(s,x+3,y);x+=w[i]})};
  const tab=(tit,h,rows,w,al,ult)=>{const cab=()=>{d.setFont('helvetica','bold');d.setFontSize(8);cel(h,w,al);y+=4;d.line(mx,y,mx+782,y);y+=11;d.setFont('helvetica','normal');d.setFontSize(8)};
   if(y>LIM-40){d.addPage();y=40}
   d.setFont('helvetica','bold');d.setFontSize(11);d.text(tit,mx,y);y+=16;cab();
   rows.forEach((r,i)=>{if(y>LIM){d.addPage();y=40;cab()}if(ult&&i==rows.length-1)d.setFont('helvetica','bold');cel(r,w,al);d.setFont('helvetica','normal');y+=13});y+=14};
  d.setFont('helvetica','bold');d.setFontSize(15);d.text('Relatório de viagens',mx,y);y+=18;d.setFont('helvetica','normal');d.setFontSize(10);
  d.text(`Período: ${fd(RP.a)} a ${fd(RP.b)}   |   Agrupado por ${RPG[RP.g].toLowerCase()}${RP.t?'   |   Técnico: '+RP.t:''}   |   Valores em R$`,mx,y);y+=24;
  tab('Resumo',[RPG[RP.g],'Viagens','Dias','Passagem','Hotel','Carro','Outros','Verbas','Gasto comprov.','Total'],[...G,T].map(g=>[g.k,g.v,g.d,...RPF.map(f=>N(g[f]))]),[190,50,45,70,70,70,70,70,75,72],[0,1,1,1,1,1,1,1,1,1],1);
  tab('Viagens do período',['Período','Técnico','Local','Motivo','Status','Passagem','Hotel','Carro','Outros','Verba','Total'],L.map(l=>[fc(l.a)+(l.b!=l.a?' a '+fc(l.b):''),l.t,l.loc,l.mot,l.st,N(l.pas),N(l.hot),N(l.car),N(l.out),N(l.vb),N(l.tot)]),[96,96,132,86,46,55,52,52,52,55,60],[0,0,0,0,0,1,1,1,1,1,1]);
  baixarPdf(d,rpNome()+'.pdf')}
 catch(e){console.error(e);toast('Não foi possível gerar o PDF')}}
