/* =====================================================================
   backup.js — Backup automático em uma pasta do computador (File System Access API) e cartão de status do backup.
   ===================================================================== */
/* ---------- Backup automático numa pasta do computador (Chrome/Edge) ----------
   viagens-backup.json = sempre a versão mais recente; viagens-auto-AAAA-MM-DD.json = uma cópia por dia (guarda 30 dias). */
var BK={h:null,st:'off',t:null,ult:0,run:0,de:0};
async function bkPasta(escolher){if(!window.showDirectoryPicker)return toast('Este navegador não permite escolher pasta. Use o Chrome ou o Edge.');
 try{let h=escolher?null:(BK.h||await idb('readonly',s=>s.get('bkp')).catch(()=>null));
  if(h&&(await h.requestPermission({mode:'readwrite'}))!='granted')h=null;
  if(!h){h=await showDirectoryPicker({id:'backup-viagens',mode:'readwrite'});idb('readwrite',s=>s.put(h,'bkp')).catch(e=>console.warn('pasta não memorizada',e))}
  BK.h=h;BK.st='ok';S.cfg.bkPasta=h.name;localStorage.setItem('cfg',JSON.stringify(S.cfg));await bkGrava();if(BK.st=='ok')toast('Backup automático ativo na pasta '+h.name)}
 catch(e){if(e.name!='AbortError')toast('Não foi possível usar essa pasta. Escolha outra.')}render()}
async function bkInit(){if(!window.showDirectoryPicker)return;const h=await idb('readonly',s=>s.get('bkp')).catch(()=>null);if(!h)return;BK.h=h;
 try{BK.st=(await h.queryPermission({mode:'readwrite'}))=='granted'?'ok':'perm'}catch(e){BK.st='perm'}
 if(BK.st=='ok')bkGrava();else toast('Clique em "Reativar backup" no Painel para o backup automático continuar.');render()}
async function bkGrava(){if(!BK.h||BK.st!='ok')return;if(BK.run){BK.de=1;return}BK.run=1;
 try{const txt=JSON.stringify({versao:2,...S},null,1),w=async n=>{const f=await BK.h.getFileHandle(n,{create:true}),o=await f.createWritable();await o.write(txt);await o.close()};
  await w('viagens-backup.json');await w('viagens-auto-'+iso(new Date())+'.json');
  const v=[];for await(const n of BK.h.keys())if(/^viagens-auto-\d{4}-\d\d-\d\d\.json$/.test(n))v.push(n);
  for(const n of v.sort().slice(0,-30))await BK.h.removeEntry(n).catch(()=>{});
  BK.ult=Date.now();S.cfg.backup=BK.ult;localStorage.setItem('cfg',JSON.stringify(S.cfg));if(page=='painel'||page=='ajustes'){const c=$('#bk-info');if(c)c.innerHTML=bkInfo()}}
 catch(e){console.error(e);BK.st=e.name=='NotAllowedError'||e.name=='SecurityError'?'perm':'erro';render()}
 finally{BK.run=0;if(BK.de){BK.de=0;bkGrava()}}}
function bkAgenda(){if(BK.st!='ok')return;clearTimeout(BK.t);BK.t=setTimeout(()=>{BK.t=null;bkGrava()},1500)}
async function bkDesliga(){if(!confirm('Desligar o backup automático? Os arquivos já salvos na pasta continuam lá.'))return;await idb('readwrite',s=>s.delete('bkp')).catch(()=>{});
 Object.assign(BK,{h:null,st:'off',ult:0});delete S.cfg.bkPasta;save();render();toast('Backup automático desligado')}
const bkInfo=()=>`Pasta <b>${esc(BK.h?BK.h.name:S.cfg.bkPasta)}</b>. Salva sozinho a cada alteração${BK.ult?`, último às ${new Date(BK.ult).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`:''}.`;
function bkCard(){const d=S.cfg.backup?Math.floor((Date.now()-S.cfg.backup)/864e5):null,nome=esc(BK.h?BK.h.name:S.cfg.bkPasta);
 if(BK.st=='ok')return `<p><span class="ch gr" style="margin:0">Automático ativo</span></p><p class="mut" id="bk-info" style="margin:8px 0 12px">${bkInfo()}</p><div class="row"><button class="b g" onclick="bkPasta(1)">Trocar pasta</button><button class="b g" onclick="bkDesliga()">Desligar</button></div>`;
 if(BK.st=='perm')return `<p><span class="ch or" style="margin:0">Precisa reativar</span></p><p class="mut" style="margin:8px 0 12px">O navegador pede permissão de novo depois que é fechado. Um clique libera a pasta <b>${nome}</b>.</p><div class="row"><button class="b" onclick="bkPasta()">Reativar backup</button><button class="b g" onclick="bkPasta(1)">Trocar pasta</button></div>`;
 if(BK.st=='erro')return `<p><span class="ch rd" style="margin:0">Não consegui salvar na pasta</span></p><p class="mut" style="margin:8px 0 12px">A pasta <b>${nome}</b> pode ter sido movida ou apagada. Escolha a pasta de novo.</p><button class="b" onclick="bkPasta(1)">Escolher pasta</button>`;
 return `<p>${d===null?'Nenhum backup feito ainda.':'Último backup há '+d+' dia(s).'}</p><p class="mut" style="margin:6px 0 12px">${window.showDirectoryPicker?'Escolha uma pasta e o sistema salva uma cópia sozinho a cada alteração.':'Seus dados ficam só neste navegador. Para o backup automático, abra no Chrome ou no Edge.'}</p><div class="row">${window.showDirectoryPicker?'<button class="b" onclick="bkPasta(1)">Ativar backup automático</button>':''}<button class="b g" onclick="exportar()">Salvar backup agora</button></div>`}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&BK.t){clearTimeout(BK.t);BK.t=null;bkGrava()}});
