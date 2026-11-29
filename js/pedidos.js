/* =====================================================================
   pedidos.js — Pedidos por e-mail para Compras e Financeiro: monta o texto, preenche a planilha de verba (xlsx) e gera o rascunho .eml do Outlook.
   ===================================================================== */
/* ---------- Pedidos por e-mail (Compras / Financeiro), planilha de verba e .eml ---------- */
const sauda=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
const diasTxt=(a,b)=>{b=b&&b>a?b:a;const[,ma,da]=a.split('-'),[,mb,db]=b.split('-');if(a==b)return `o dia **${da}/${ma}**`;
 if(ma==mb)return `os dias **${da}${dias(a,b)==2?' e ':' a '}${db}/${mb}**`;return `os dias **${da}/${ma} a ${db}/${mb}**`};
const juntar=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const carroEmp=p=>p&&tp(p).includes('Carro')&&p.carro&&p.carro!='Locação';
const itensC=p=>{const t=tp(p),a=[];if(t.includes('Carro')&&!carroEmp(p))a.push('locação de carro');if(t.includes('Hotel'))a.push('hospedagem');if(t.includes('Avião'))a.push('compra de passagem aérea');if(t.includes('Rodoviária'))a.push('compra de passagem rodoviária');return a};
let JZ=null;const jz=()=>JZ||(JZ=new Promise((ok,no)=>{if(window.JSZip)return ok();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=ok;s.onerror=()=>{JZ=null;s.remove();no()};document.head.appendChild(s)}));
const xSer=d=>{const[y,m,dd]=d.split('-').map(Number);return(Date.UTC(y,m-1,dd)-Date.UTC(1899,11,30))/864e5};
const xHora=t=>{if(!t)return '';const[h,m]=t.split(':').map(Number);return(h*60+m)/1440};
const dm=d=>fd(d).slice(0,5).replace('/','-');
const arqVerba=o=>`${o.tec} ${dm(o.ida)}${o.volta&&o.volta>o.ida?' a '+dm(o.volta):''} ${o.local}`.replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim()+'.xlsx';
/* Preenche o modelo: nome, datas, horários, transporte, departamento e cliente. O resto são as fórmulas do próprio Excel. */
async function planilhaVerba(o){await jz();const z=await JSZip.loadAsync(MODELO_VERBA,{base64:true}),P='xl/worksheets/sheet1.xml',W='xl/workbook.xml';let s=await z.file(P).async('string');
 const setF=(r,f)=>{const re=new RegExp('<c r="'+r+'"( s="\\d+")?[^>]*?(/>|>[\\s\\S]*?</c>)');s=s.replace(re,(m0,st)=>`<c r="${r}"${st||''}><f>${esc(f)}</f></c>`)};
 const set=(r,val)=>{const re=new RegExp('<c r="'+r+'"( s="\\d+")?[^>]*?(/>|>[\\s\\S]*?</c>)');if(!re.test(s))throw new Error('Célula '+r+' não encontrada no modelo');
  s=s.replace(re,(m0,st)=>{st=st||'';return val===''||val==null?`<c r="${r}"${st}/>`:typeof val=='number'?`<c r="${r}"${st}><v>${val}</v></c>`:`<c r="${r}"${st} t="inlineStr"><is><t xml:space="preserve">${esc(val)}</t></is></c>`})};
 const t=o.tipo||[],tr=t.includes('Avião')?'D21':t.includes('Rodoviária')?'D22':'D20',c=S.cfg;
 set('C8',o.tec);set('D17',xSer(o.ida));set('D18',xSer(o.volta&&o.volta>o.ida?o.volta:o.ida));set('F17',xHora(o.hIda));set('F18',xHora(o.hVolta));
 ['D20','D21','D22'].forEach(r=>set(r,r==tr?'x':''));set('E24',o.motivo||'');set('E25',o.local||'');
 set('D29',+c.cafeAero||0);set('D30',+(tr=='D20'?c.cafeCarro:c.cafeRodo)||0);set('D31',+c.almoco||0);set('D32',+c.janta||0);set('D33',+c.almocoFds||0);
 {const wd=new Date(o.ida+'T12:00').getDay();['D','E','F','G','H','I','J'].forEach((L,ci)=>setF(L+'11',`IF(AND(ISNUMBER($D$17),ISNUMBER($D$18),MOD((COLUMN()-COLUMN($C$8))-WEEKDAY($D$17),7)<=$D$18-$D$17),${almFds(somaD(o.ida,ci-wd))?'$D$33':'$D$31'},"")`));set('C33','ALMOÇO FDS/FERIADO')}
 if(o.semJanta)set('DEFGHIJ'[new Date(o.volta+'T12:00').getDay()]+'12','');
 if(o.semCafe)['D','E','F','G','H','I','J','K'].forEach(L=>{set(L+'9','');set(L+'10','')});
 s=s.replace(/(<f[^>]*\/>|<f[^>]*>[\s\S]*?<\/f>)<v>[\s\S]*?<\/v>/g,'$1');z.file(P,s);
 let w=await z.file(W).async('string');if(!/fullCalcOnLoad/.test(w))w=w.replace('<calcPr','<calcPr fullCalcOnLoad="1"');z.file(W,w);z.remove('xl/calcChain.xml');
 let ct=await z.file('[Content_Types].xml').async('string');z.file('[Content_Types].xml',ct.replace(/<Override PartName="\/xl\/calcChain.xml"[^>]*\/>/,''));
 let rl=await z.file('xl/_rels/workbook.xml.rels').async('string');z.file('xl/_rels/workbook.xml.rels',rl.replace(/<Relationship [^>]*calcChain[^>]*\/>/,''));
 return{nome:arqVerba(o),b64:await z.generateAsync({type:'base64',compression:'DEFLATE'})}}
const somaD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
/* Uma planilha por semana do calendário (domingo a sábado, como as colunas do modelo). Café só na primeira; horário de ida na primeira e de volta na última. */
const blocosVerba=(ida,volta)=>{const fim=volta&&volta>ida?volta:ida,r=[];for(let a=ida;a<=fim;){const b=somaD(a,6-new Date(a+'T12:00').getDay());r.push([a,b<fim?b:fim]);a=somaD(b,1)}return r};
async function planilhasVerba(o){const bl=blocosVerba(o.ida,o.volta),r=[];
 for(let i=0;i<bl.length;i++)r.push(await planilhaVerba({...o,ida:bl[i][0],volta:bl[i][1],hIda:i?'':o.hIda,hVolta:i<bl.length-1?'':o.hVolta,semCafe:i>0||semCafeH(o.hIda),semJanta:i==bl.length-1&&semJantaH(o.hVolta)}));return r}
const b64u=s=>{const b=new TextEncoder().encode(s);let r='';for(let i=0;i<b.length;i+=0x8000)r+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(r)};
const hdr=s=>/^[\x20-\x7e]*$/.test(s)?s:'=?UTF-8?B?'+b64u(s)+'?=';
const l76=s=>s.replace(/.{1,76}/g,'$&\r\n');
/* .eml com X-Unsent: o Outlook clássico abre como rascunho pronto para enviar */
function eml({para,cc,ass,html,anexos=[]}){const bd='----=_gt_'+Date.now();
 let m=['X-Unsent: 1','To: '+para,cc?'Cc: '+cc:'','Subject: '+hdr(ass),'MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+bd+'"'].filter(Boolean).join('\r\n')+'\r\n\r\n';
 m+=`--${bd}\r\nContent-Type: text/html; charset="utf-8"\r\nContent-Transfer-Encoding: base64\r\n\r\n${l76(b64u(html))}`;
 for(const anexo of anexos)m+=`--${bd}\r\nContent-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; name="${hdr(anexo.nome)}"\r\nContent-Disposition: attachment; filename="${hdr(anexo.nome)}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${l76(anexo.b64)}`;
 return m+`--${bd}--\r\n`}
const baixar=(blob,n)=>{const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
const PD={};
function pedido(k,id){const x=S[k].find(y=>y.id==id);if(!x)return;
 const p=k=='passagens'?x:S.passagens.find(y=>y.id==x.passagemId)||null,vb=k=='verbas'?x:verbaDe(x)||null,it=p?itensC(p):[];
 Object.assign(PD,{k,p,vb,x:p||x,modo:k=='verbas'?'verba':it.length?(vb?'ambos':'compras'):vb?'verba':'tec'});
 fechaM();const d=document.createElement('div');d.id='em';d.onclick=e=>{if(e.target==d)fechaM()};
 const md=[['compras','Compras: carro, hotel, passagem'],['verba','Financeiro: verba'],['ambos','Compras + verba no mesmo e-mail'],['tec','Resumo para o técnico']];
 d.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Pedido por e-mail"><h2>Pedido por e-mail</h2><div class="fm">
 <label>Tipo de pedido<select id="em-m" onchange="PD.modo=this.value;pdMonta()">${md.map(([v,l])=>`<option value="${v}" ${v==PD.modo?'selected':''}>${l}</option>`).join('')}</select></label>
 <div class="row"><label>Para<input id="em-p"></label><label>Cc<input id="em-cc"></label></div>
 <label>Assunto<input id="em-a"></label>
 <label>Corpo (o que estiver entre **asteriscos** sai em negrito)<textarea id="em-c" rows="11"></textarea></label>
 <div class="row"><label>Horário de ida<input type="time" id="em-hi" value="${esc(PD.x.horaIda||(vb&&vb.horaIda)||'')}"></label><label>Horário de volta<input type="time" id="em-hv" value="${esc((vb&&vb.retorno)||PD.x.retorno||'')}"></label></div>
 <label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input type="checkbox" id="em-x" style="width:auto">Anexar a(s) planilha(s) de verba</label>
 <p id="em-w" style="font-size:12px;color:var(--or)"></p>
 <div class="row"><button class="b" onclick="pdOutlook()">Abrir no Outlook</button><button class="b g" onclick="pdPlan()">Baixar planilha</button><button class="b g" onclick="copM()">Copiar texto</button><button class="b g" onclick="fechaM()">Fechar</button></div></div></div>`;
 document.body.appendChild(d);pdMonta()}
function pdMonta(){const{p,vb,x}=PD,m=PD.modo,c=S.cfg,T=x.nomeTecnico||x.tecnico,a=x.dataViagem||x.data,b=x.dataVolta||a,
 h=S.hospitais.find(y=>nome(y.nome)==nome(x.local))||{},t=S.tecnicos.find(y=>nome(y.nome)==nome(T))||{},dz=diasTxt(a,b),it=p?itensC(p):[],
 oi=n=>`${sauda()}${n?', '+n:''}.`,ativ=`**Atividade:** ${x.motivo||'(motivo)'}.\n**Local:** ${x.local}${h.cidade?' - '+h.cidade:''}.`,w=[];
 let para='',cc=[],corpo='';
 if(m=='tec'){para=t.email||'';corpo=resumoTec(p||x);if(!para)w.push('Técnico sem e-mail cadastrado (aba Técnicos).')}
 else if(m=='verba'){para=c.finEmail;corpo=`${oi(c.finNome)}\n\nPor favor, programar verba para o técnico **${T}** para ${dz}.\n\n${ativ}\n\n${c.assin}`;if(!vb)w.push('Esta viagem não tem verba cadastrada.')}
 else{para=c.comprasEmail;if(m=='ambos'&&c.finEmail)cc.push(c.finEmail);if(!it.length)w.push('Marque Carro (locação), Hotel, Avião ou Rodoviária na passagem.');
  corpo=`${oi(c.comprasNome)}\n\nPor favor, realizar a **${juntar(it)||'(o que precisa)'}** para o técnico **${T}** para ${dz}.\n\n${ativ}`+(carroEmp(p)?`\n\nO técnico vai com o carro da empresa (${p.carro}).`:'')+(m=='ambos'?`\n\n**${c.finNome||'Financeiro'}**, por favor, programar verba para o técnico **${T}** para ${dz}.`:'')+`\n\n${c.assin}`}
 if(m!='tec'&&!para)w.push('Cadastre o e-mail em Ajustes > Contatos dos pedidos.');
 if(c.ccFixo)cc.push(c.ccFixo);{const bl=blocosVerba(a,b);if(bl.length>1)w.push(`A viagem passa de uma semana para outra: vão ${bl.length} planilhas de verba (${bl.map(([i,f])=>fd(i).slice(0,5)+(f>i?' a '+fd(f).slice(0,5):'')).join(', ')}).`)}
 $('#em-p').value=para;$('#em-cc').value=cc.join('; ');$('#em-a').value=x.tituloEmail||tituloPad(T,a,b,x.local);$('#em-c').value=corpo;
 $('#em-x').checked=m=='verba'||m=='ambos';$('#em-w').textContent=w.join(' ')}
function pdDados(){const{p,vb,x}=PD,hi=$('#em-hi').value,hv=$('#em-hv').value;
 [p,vb].filter(Boolean).forEach(r=>{r.horaIda=hi;r.retorno=hv});save();
 return{tec:x.nomeTecnico||x.tecnico,ida:x.dataViagem||x.data,volta:x.dataVolta,hIda:hi,hVolta:hv,tipo:tp(p||x),motivo:x.motivo,local:x.local}}
async function pdPlan(){try{const L=await planilhasVerba(pdDados());for(const r of L){baixar(new Blob([Uint8Array.from(atob(r.b64),c=>c.charCodeAt(0))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),r.nome);await new Promise(z=>setTimeout(z,400))}toast(L.length>1?L.length+' planilhas baixadas':'Planilha baixada')}
 catch(e){console.error(e);toast('Não consegui montar a planilha. Verifique a internet.')}}
async function pdOutlook(){const o=pdDados();let anexos=[];
 if($('#em-x').checked){try{anexos=await planilhasVerba(o)}catch(e){console.error(e);return toast('Não consegui montar a planilha. Verifique a internet.')}}
 const html=`<div style="font-family:Aptos,Calibri,Arial,sans-serif;font-size:11pt">${esc($('#em-c').value).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}</div>`;
 baixar(new Blob([eml({para:$('#em-p').value.trim(),cc:$('#em-cc').value.trim(),ass:$('#em-a').value,html,anexos})],{type:'message/rfc822'}),arqVerba(o).replace(/\.xlsx$/,'')+'.eml');
 if(PD.vb&&['verba','ambos'].includes(PD.modo)&&PD.vb.status=='pendente'){PD.vb.status='solicitada';save();render()}
 toast('Abra o arquivo baixado: ele abre como rascunho no Outlook')}
