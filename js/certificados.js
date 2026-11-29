/* =====================================================================
   certificados.js — Tela Certificados: prévia em canvas, geração do PDF (jsPDF) e histórico de certificados emitidos.
   ===================================================================== */
/* ---------- Certificados ---------- */
const EQUIP=['Monitor Multiparâmetros MX-10','Monitor Multiparâmetros MX-20','Bomba de Infusão BI-500','Desfibrilador DF-300','Oxímetro OX-2'];
const ARQ='Certificado_de_conclusão_de_treinamento',FM={Cal:'CtCal',Car:'CtCar'};
const novoP=()=>({nome:'',cpf:'',g:'portadora'});
const CT={p:[novoP()],f:{},sel:0,hm:0};
const dExt=s=>{const[y,m,d]=s.split('-');return `${+d} de ${MES[m-1]} de ${y}`};
const tit=s=>s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(a,b,c)=>b+c.toUpperCase());
const dArq=d=>fd(d).replace(/\//g,'-');
const ctArq=(f,p)=>`${ARQ} ${String(p.nome||'').replace(/[\\/:*?"<>|]/g,'').trim()} ${dArq(f.ini)}${f.fim&&f.fim!=f.ini?' a '+dArq(f.fim):''}.pdf`;
let JSP=null;const jsp=()=>JSP||(JSP=new Promise((ok,no)=>{if(window.jspdf)return ok();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=ok;s.onerror=()=>{JSP=null;s.remove();no()};document.head.appendChild(s)}));
let CTR=null;const ctRes=()=>CTR||(CTR=Promise.all([new FontFace('CtCal',`url(data:font/ttf;base64,${FCAL})`).load(),new FontFace('CtCar',`url(data:font/ttf;base64,${FCAR})`).load(),new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/jpeg;base64,'+BG})]).then(([a,b,i])=>{document.fonts.add(a);document.fonts.add(b);return i}));
/* Monta o texto e as posições (em pontos do A4 deitado). ms mede a largura do texto. */
function ctLay(f,p,ms){const o=[],W=617.2,X=145.5,h=String(f.ch||'').replace('.',',');
 const per=f.ini?(f.fim&&f.fim!=f.ini?`de ${fd(f.ini)} a ${fd(f.fim)}`:`em ${fd(f.ini)}`):'(período)';
 const cp=String(p.cpf||'').trim(),t=`Certificamos que ${p.nome||'(Nome do participante)'}${cp?`, ${p.g} do CPF: ${cp}`:''} concluiu o treinamento para Operação do equipamento ${f.eq||'(Equipamento)'} ministrado por ${f.tec||'(Técnico)'}, realizado ${per} com carga horária de ${h||'(horas)'} ${h=='1'?'hora':'horas'}.`;
 const wrap=(txt,fn,s,w)=>{const ls=[];let c='';for(const wd of txt.split(' ')){const tt=c?c+' '+wd:wd;if(c&&ms(fn,s,tt)>w){ls.push(c);c=wd}else c=tt}if(c)ls.push(c);return ls};
 let s=24,ls;for(;s>15;s-=.5){ls=wrap(t,'Cal',s,W);if(ls.length*s*1.08<=130.6)break}
 ls.forEach((l,i)=>{const y=198.3+i*s*1.08;if(i==ls.length-1)return o.push({f:'Cal',s,x:X,y,t:l});
  const ws=l.split(' '),tw=ws.reduce((a,w)=>a+ms('Cal',s,w),0),g=ws.length>1?(W-tw)/(ws.length-1):0;let x=X;ws.forEach(w=>{o.push({f:'Cal',s,x,y,t:w});x+=ms('Cal',s,w)+g})});
 wrap(`São Paulo, ${f.em?dExt(f.em):'(data de emissão)'}.`,'Car',18,292).forEach((l,i)=>o.push({f:'Car',s:18,x:488.8,y:401.9+i*21.9,t:l}));
 return o}
function ctPrev(){ctRes().then(img=>{const c=$('#ct-cv');if(!c)return;const x=c.getContext('2d'),k=c.width/841.92;
 x.setTransform(1,0,0,1,0,0);x.drawImage(img,0,0,c.width,c.height);x.setTransform(k,0,0,k,0,0);x.fillStyle='#000';x.textBaseline='alphabetic';
 const ms=(fn,s,t)=>{x.font=`${s}px ${FM[fn]}`;return x.measureText(t).width};
 ctLay(CT.f,CT.p[CT.sel]||CT.p[0],ms).forEach(o=>{x.font=`${o.s}px ${FM[o.f]}`;x.fillText(o.t,o.x,o.y)})})}
async function ctPdf(f,p){await jsp();const d=new jspdf.jsPDF({orientation:'landscape',unit:'pt',format:[841.92,595.2],compress:true});
 d.addFileToVFS('Cal.ttf',FCAL);d.addFont('Cal.ttf','Cal','normal');d.addFileToVFS('Car.ttf',FCAR);d.addFont('Car.ttf','Car','normal');
 d.addImage('data:image/jpeg;base64,'+BG,'JPEG',0,0,841.92,595.2);d.setTextColor(0);
 const ms=(fn,s,t)=>{d.setFont(fn,'normal');d.setFontSize(s);return d.getTextWidth(t)};
 ctLay(f,p,ms).forEach(o=>{d.setFont(o.f,'normal');d.setFontSize(o.s);d.text(o.t,o.x,o.y)});
 d.setProperties({title:'Certificado de conclusão de treinamento - '+p.nome,author:'Empresa Exemplo'});return d}
function baixarPdf(d,nome){const a=document.createElement('a'),u=URL.createObjectURL(d.output('blob'));a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function certificados(){const f=CT.f,vs=viagens().sort((a,b)=>b.a.localeCompare(a.a)).sort((a,b)=>/treina/i.test(b.x.motivo||'')-/treina/i.test(a.x.motivo||''));
 const tn=S.tecnicos.map(t=>t.nome).sort((a,b)=>a.localeCompare(b));if(f.tec&&!tn.includes(f.tec))tn.unshift(f.tec);
 return `<h1>Certificados</h1><p class="mut">Preencha os dados do treinamento e gere um PDF por participante, no modelo da empresa.</p>
 <div class="ctg"><div class="card"><h2>Dados do treinamento</h2><div class="fm">
 <label>Puxar dados de uma viagem (opcional)<select id="f-cv" onchange="ctViagem(this.value)"><option value="">Selecione uma viagem...</option>${vs.map(o=>`<option value="${o.k}:${o.x.id}">${fd(o.a)}, ${esc(o.t)}, ${esc(o.x.local)}${o.x.motivo?' ('+esc(o.x.motivo)+')':''}</option>`).join('')}</select></label>
 <label>Equipamento<select id="f-ceq" onchange="ctUp()"><option value="">Selecione...</option>${opt(EQUIP,f.eq)}</select></label>
 <label>Técnico que ministrou<select id="f-cte" onchange="ctUp()"><option value="">${tn.length?'Selecione...':'Cadastre técnicos na aba Técnicos'}</option>${opt(tn,f.tec)}</select></label>
 <label>Hospital ou local (fica no histórico)<input id="f-cloc" list="dl-h" value="${esc(f.loc)}" oninput="ctUp()"></label>
 <div class="row"><label>Início<input type="date" id="f-ci" value="${esc(f.ini)}" onchange="ctUp(1)"></label><label>Fim<input type="date" id="f-cf" value="${esc(f.fim)}" onchange="ctUp(1)"></label></div>
 <div class="row"><label>Carga horária (h)<input id="f-cch" type="number" min="0.5" step="0.5" value="${esc(f.ch)}" oninput="CT.hm=1;ctUp()"></label><label>Data de emissão<input type="date" id="f-cem" value="${esc(f.em||iso(new Date()))}" onchange="ctUp()"></label></div>
 <label>Participantes (nome, CPF e tratamento)</label><div id="ctp" class="fm" style="gap:8px"></div>
 <button class="b g" type="button" onclick="ctAdd()">+ Adicionar participante</button>
 <div class="calc"><b>Nome do arquivo</b><div id="ctn" class="mut" style="font-size:12px;word-break:break-word"></div></div>
 <div class="row"><button class="b" onclick="ctGerar()">Gerar PDF</button><button class="b g" onclick="ctLimpar()">Limpar</button></div>
 <p class="mut" style="font-size:12px;margin-top:10px;word-break:break-all">Cada PDF é salvo em uma subpasta com o nome do hospital dentro de:<br>${PASTA_TXT}<br><button class="b g" type="button" style="margin-top:8px" onclick="pastaTroca()">Escolher ou trocar a pasta</button></p>
 </div></div>
 <div class="card ctv"><div class="top" style="margin-bottom:10px"><h2 style="margin:0">Prévia</h2><select id="ct-sel" aria-label="Participante na prévia" style="width:auto;max-width:60%" onchange="CT.sel=+this.value;ctPrev()"></select></div><canvas id="ct-cv" width="1684" height="1190" aria-label="Prévia do certificado"></canvas><p class="mut" style="margin-top:8px;font-size:12px">A carga horária é calculada pelos dias (${S.cfg.horasDia||8}h por dia, ajustável em Ajustes). Você pode digitar outro valor.</p></div></div>
 <div class="card"><div class="top" style="margin-bottom:6px"><h2 style="margin:0" id="cth"></h2><input style="width:auto;min-width:220px" placeholder="Buscar nome, CPF, equipamento..." value="${esc(flt.q)}" oninput="flt.q=this.value;ctL()"></div><div id="ctl"></div></div>`}
function ctP(){$('#ctp').innerHTML=CT.p.map((p,i)=>`<div class="pp"><input aria-label="Nome do participante" placeholder="Nome completo" value="${esc(p.nome)}" oninput="CT.p[${i}].nome=this.value;ctUp()" onblur="this.value=CT.p[${i}].nome=tit(this.value.trim().replace(/\\s+/g,' '));ctUp()"><input aria-label="CPF (opcional)" placeholder="CPF (opcional)" value="${esc(p.cpf)}" oninput="this.value=CT.p[${i}].cpf=cpfA(this.value);ctUp()"><select aria-label="Tratamento" onchange="CT.p[${i}].g=this.value;ctUp()">${opt(['portadora','portador'],p.g)}</select>${CT.p.length>1?`<button class="b r" type="button" title="Remover participante" onclick="CT.p.splice(${i},1);CT.sel=0;ctP();ctUp()">×</button>`:''}</div>`).join('')}
function ctRead(){if(!$('#f-ceq'))return;Object.assign(CT.f,{eq:v('ceq'),tec:v('cte'),loc:v('cloc'),ini:v('ci'),fim:v('cf'),ch:v('cch'),em:v('cem')})}
function ctAutoH(){const f=CT.f;if(CT.hm||!f.ini)return;const n=Math.round((new Date((f.fim>f.ini?f.fim:f.ini)+'T00:00')-new Date(f.ini+'T00:00'))/864e5)+1;f.ch=String(n*(S.cfg.horasDia||8))}
function ctNames(){const ps=CT.p;if(CT.sel>=ps.length)CT.sel=0;$('#ctn').innerHTML=ps.map(p=>esc(ctArq(CT.f,p.nome?p:{nome:'(nome)'}))).join('<br>');
 const s=$('#ct-sel');s.style.display=ps.length>1?'':'none';s.innerHTML=ps.map((p,i)=>`<option value="${i}" ${i==CT.sel?'selected':''}>${esc(p.nome||'Participante '+(i+1))}</option>`).join('')}
function ctUp(d){ctRead();if(d){ctAutoH();$('#f-cch').value=CT.f.ch||''}ctNames();ctPrev()}
function ctInit(){ctP();ctRead();if(!CT.f.ch){ctAutoH();$('#f-cch').value=CT.f.ch||''}ctNames();ctPrev();ctL()}
function ctAdd(){CT.p.push(novoP());ctP();ctNames();const r=$('#ctp').lastElementChild;if(r)r.querySelector('input').focus()}
function ctViagem(val){if(!val)return;const[k,id]=val.split(':'),x=S[k].find(y=>y.id==id);if(!x)return;const f=F[k];ctRead();
 Object.assign(CT.f,{tec:x[f.t],loc:x.local,ini:x[f.d],fim:x.dataVolta||x[f.d]});CT.hm=0;ctAutoH();render();toast('Técnico, local e datas preenchidos')}
function ctLimpar(){CT.f={};CT.p=[novoP()];CT.hm=0;CT.sel=0;render()}
/* CPF: pontua sozinho se forem só números (até 11); qualquer outro valor fica como digitado */
const cpfA=s=>{const d=s.replace(/\D/g,'');return /[^\d.\-\/\s]/.test(s)||d.length>11?s:d.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2')};
/* Pasta de destino (Chrome/Edge): o navegador pede a pasta uma vez; depois cada hospital ganha a sua subpasta */
const PASTA_TXT='a pasta Certificados escolhida no computador';
const idb=(m,fn)=>new Promise((ok,no)=>{const r=indexedDB.open('viagens-pasta',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('h',m),q=fn(t.objectStore('h'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}});
const pastaNome=h=>String(h||'').replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'');
async function pastaCert(troca){if(!window.showDirectoryPicker)return null;
 let h=troca?null:await idb('readonly',s=>s.get('cert')).catch(()=>null);
 if(h){let p=await h.queryPermission({mode:'readwrite'});if(p!='granted')p=await h.requestPermission({mode:'readwrite'});if(p!='granted')h=null}
 if(!h){h=await showDirectoryPicker({id:'certificados',mode:'readwrite'});await idb('readwrite',s=>s.put(h,'cert')).catch(()=>{})}
 return h}

async function pastaTroca(){try{const h=await pastaCert(1);toast(!h?'Este navegador não permite escolher pasta. Use o Chrome ou o Edge.':h.name!='Certificados'?'Atenção: a pasta escolhida se chama "'+h.name+'", não "Certificados"':'Pasta definida: '+h.name)}catch(e){if(e.name!='AbortError')toast('Não foi possível definir a pasta')}}
async function salvarPdf(d,nome,hosp,dir){if(!dir){baixarPdf(d,nome);return null}
 try{const sub=pastaNome(hosp),alvo=sub?await dir.getDirectoryHandle(sub,{create:true}):dir,w=await(await alvo.getFileHandle(nome,{create:true})).createWritable();
  await w.write(d.output('blob'));await w.close();return(sub?sub+'\\':'')+nome}
 catch(e){console.error(e);baixarPdf(d,nome);toast('Não consegui gravar na pasta; o PDF foi baixado normalmente');return null}}
async function ctGerar(){ctRead();const f={...CT.f};
 if(!f.eq||!f.tec||!f.ini||!f.ch||!f.em)return toast('Preencha equipamento, técnico, datas e carga horária');
 if(f.fim&&f.fim<f.ini)return toast('A data de fim não pode ser antes do início');
 const ps=CT.p.filter(p=>p.nome.trim()||p.cpf);if(!ps.length)return toast('Informe ao menos um participante');
 for(const p of ps){if(!p.nome.trim())return toast('Falta o nome de um participante')}
 let dir=null;try{dir=await pastaCert()}catch(e){if(e.name!='AbortError')console.error(e);toast('Pasta não escolhida: o PDF será baixado normalmente')}
 try{let n=0,k=0;for(const p of ps){const a=ctArq(f,p);if(await salvarPdf(await ctPdf(f,p),a,f.loc,dir))k++;
   const r={...f,nome:p.nome.trim(),cpf:p.cpf.trim(),g:p.g,arquivo:a},i=S.certificados.findIndex(c=>(r.cpf?c.cpf==r.cpf:!c.cpf&&c.nome==r.nome)&&c.ini==r.ini&&c.eq==r.eq);
   if(i>=0)S.certificados[i]={...S.certificados[i],...r};else S.certificados.unshift({id:Date.now()+n,...r});
   if(++n<ps.length)await new Promise(r=>setTimeout(r,500))}
  lembrar(f.tec,f.loc,'');save();ctL();toast(k==n?`${n>1?n+' certificados salvos':'Certificado salvo'} em Certificados${pastaNome(f.loc)?'\\'+pastaNome(f.loc):''}`:n>1?n+' certificados gerados':'Certificado gerado')}
 catch(e){console.error(e);toast('Não foi possível gerar o PDF. Verifique a internet e tente de novo.')}}
async function ctBaixar(id){const c=S.certificados.find(x=>x.id==id);if(!c)return;let dir=null;try{dir=await pastaCert()}catch(e){}
 try{const l=await salvarPdf(await ctPdf(c,c),c.arquivo||ctArq(c,c),c.loc,dir);toast(l?'Salvo em Certificados\\'+l:'PDF baixado')}catch(e){toast('Não foi possível gerar o PDF. Verifique a internet.')}}
function ctUsar(id){const c=S.certificados.find(x=>x.id==id);if(!c)return;CT.f={eq:c.eq,tec:c.tec,loc:c.loc,ini:c.ini,fim:c.fim,ch:c.ch};CT.p=[{nome:c.nome,cpf:c.cpf,g:c.g||'portadora'}];CT.hm=1;CT.sel=0;render();scrollTo(0,0)}
function ctL(){const q=(flt.q||'').toLowerCase(),a=S.certificados.filter(c=>!q||[c.nome,c.cpf,c.eq,c.tec,c.loc].join(' ').toLowerCase().includes(q));
 $('#cth').textContent=a.length+' certificado(s) emitido(s)';
 $('#ctl').innerHTML=a.map(c=>`<div class="it"><div><b>${esc(c.nome)}</b><div class="mut">${c.cpf?'CPF '+esc(c.cpf)+', ':''}${esc(c.eq)}, por ${esc(c.tec)}${c.loc?', '+esc(c.loc):''}</div><span class="ch">${fd(c.ini)}${c.fim&&c.fim!=c.ini?' a '+fd(c.fim):''}</span><span class="ch">${esc(String(c.ch).replace('.',','))}h</span><span class="ch gr">emitido em ${fd(c.em)}</span>${chips(c.loc)}</div><div class="ac"><button onclick="ctBaixar(${c.id})">Baixar PDF</button><button onclick="ctUsar(${c.id})">Usar dados</button><button onclick="del('certificados',${c.id})">Excluir</button></div></div>`).join('')||'<p class="mut">Nenhum certificado emitido ainda.</p>'}
