/* =====================================================================
   nucleo.js — Núcleo: constantes, estado (S), leitura/gravação no localStorage e funções utilitárias (datas, moeda, escape de HTML).
   ===================================================================== */
const $=s=>document.querySelector(s);
const MOT=['Garantia do fabricante','Garantia própria','Avulso','Contrato','Locação/comodato','Instalação e treinamento','Pós-venda','Service'];
const TIPOS=['Carro','Avião','Rodoviária','Hotel'],CONT=['Preventiva','Comodato','Locação'];
const ST={passagens:['pendente','recebido','enviado'],verbas:['pendente','solicitada','liberada','paga']};
const FIM={passagens:['enviado'],verbas:['liberada','paga']};
const F={passagens:{t:'nomeTecnico',d:'dataViagem',n:'Passagens'},verbas:{t:'tecnico',d:'data',n:'Verbas'}};
const S={passagens:[],verbas:[],tecnicos:[],hospitais:[],motivos:[],certificados:[],cfg:{cafeAero:30,cafeRodo:20,cafeCarro:20,cafeHotel:20,almoco:5,almocoFds:45,janta:45,corte:17,corteCafe:12,horasDia:8,backup:0,comprasNome:'',comprasEmail:'',finNome:'',finEmail:'',ccFixo:'',assin:'Atenciosamente,',carros:['Carro 1','Carro 2'],linkCarros:''}};
const E={};let page='painel',flt={};
for(const k in S){try{const d=JSON.parse(localStorage.getItem(k));if(k=='cfg'&&d)Object.assign(S.cfg,d);else if(Array.isArray(d))S[k]=d.filter(x=>x&&typeof x=='object').map((x,i)=>({...x,id:x.id||Date.now()+i}))}catch(e){}}
['passagens','verbas'].forEach(k=>S[k].forEach(x=>{if(!ST[k].includes(x.status))x.status='pendente';if(k=='verbas')x.valor=+x.valor||0}));
const save=()=>{try{for(const k in S)localStorage.setItem(k,JSON.stringify(S[k]))}catch(e){toast('Não foi possível salvar neste navegador')}bkAgenda()};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoje=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dif=d=>d?Math.round((new Date(d+'T00:00')-hoje())/864e5):NaN;
const per=(x,f)=>fd(x[f.d])+(x.dataVolta&&x.dataVolta!=x[f.d]?' a '+fd(x.dataVolta):'');
const fd=d=>d?d.split('-').reverse().join('/'):'sem data';
const R=n=>(+n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const mots=()=>[...new Set([...MOT,...S.motivos])];
const pv=s=>parseFloat(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s)||0;
const v=id=>(($('#f-'+id)||{}).value||'').trim();
const opt=(a,s)=>a.map(o=>`<option ${o==s?'selected':''}>${esc(o)}</option>`).join('');
const chips=n=>{const h=S.hospitais.find(h=>h.nome.toLowerCase()==String(n||'').trim().toLowerCase());return h&&(h.contratos||[]).length?h.contratos.map(c=>`<span class="ch gr">${c}</span>`).join(''):''};
const tp=x=>(Array.isArray(x.tipo)?x.tipo:x.tipo?[x.tipo]:[]).map(t=>t=='Só hotel'?'Hotel':t);
function toast(m){const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',2800)}
const go=p=>{page=p;flt={};Object.keys(E).forEach(k=>delete E[k]);render();scrollTo(0,0);const a=$('#app');a.classList.remove('in');void a.offsetWidth;a.classList.add('in')};
const ed=(k,id)=>{E[k]=id;render();scrollTo(0,0)};
const del=(k,id)=>{if(!confirm('Excluir este registro?'))return;
 if(k=='passagens'){const l=S.verbas.filter(x=>x.passagemId==id);if(l.length){if(confirm('Esta passagem tem verba ligada. Excluir também a verba?'))S.verbas=S.verbas.filter(x=>x.passagemId!=id);else l.forEach(x=>delete x.passagemId)}}
 S[k]=S[k].filter(x=>x.id!=id);save();render()};
const stt=(k,id,s)=>{S[k].find(x=>x.id==id).status=s;save();render()};
const dup=(k,id)=>{const o=S[k].find(x=>x.id==id),n={...o,id:Date.now(),status:ST[k][0]};if(k=='verbas'){delete n.passagemId;delete n.gasto;delete n.obsPrest}while(S[k].some(x=>x.id==n.id))n.id++;S[k].unshift(n);save();render();toast('Duplicado como pendente')};
function up(k,o){if(E[k]){const i=S[k].findIndex(x=>x.id==E[k]);S[k][i]={...S[k][i],...o}}else S[k].unshift({id:Date.now(),...o});E[k]=0;save();render();toast('Salvo')}
function lembrar(tec,loc,mot){
 const n=(a,x)=>a.some(i=>i.toLowerCase()==x.toLowerCase());
 if(loc&&!n(S.hospitais.map(h=>h.nome),loc))S.hospitais.push({id:Date.now()+1,nome:loc,cidade:'',contratos:[]});
 if(tec&&!n(S.tecnicos.map(t=>t.nome),tec))S.tecnicos.push({id:Date.now()+2,nome:tec,email:'',tel:''});
 if(mot&&!n(mots(),mot))S.motivos.push(mot)}
