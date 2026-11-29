/* =====================================================================
   main.js — Menu lateral, ícones, função render() que desenha a tela atual e inicialização do sistema.
   ===================================================================== */
const GEAR='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={painel:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 agenda:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 passagens:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
 verbas:'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',
 carros:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H6.3a2 2 0 0 0-1.6.9L3 10l-.6.2C1.6 10.4 1 11.2 1 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/>',
 certificados:'<circle cx="12" cy="8" r="6"/><path d="M15.5 13.3 17 22l-5-3-5 3 1.5-8.7"/>',
 relatorios:'<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-7"/>',
 tecnicos:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 hospitais:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M12 6v4M10 8h4"/>'};
const MENU=[['Operação',[['painel','Painel'],['agenda','Agenda'],['passagens','Passagens'],['verbas','Verbas'],['carros','Carros']]],['Documentos',[['certificados','Certificados'],['relatorios','Relatórios']]],['Cadastros',[['tecnicos','Técnicos'],['hospitais','Hospitais']]]];
function render(){
 const bt=(p,t,ic)=>`<button class="${p==page?'on':''}" ${p==page?'aria-current="page"':''} onclick="go('${p}')">${ic}<span>${t}</span></button>`;
 $('#nav').innerHTML='<div class="brand"><span class="logo" aria-hidden="true">GT</span><b>Gerenciador<small>de Técnicos</small></b></div><div class="menu">'+MENU.map(([g,it])=>`<span class="grp">${g}</span>`+it.map(([p,t])=>bt(p,t,ico(IC[p]))).join('')).join('')+'</div><span class="sp"></span>'+bt('ajustes','Ajustes',GEAR);
 const dl=(id,a)=>$('#'+id).innerHTML=a.map(o=>`<option value="${esc(o)}">`).join('');
 dl('dl-h',S.hospitais.map(h=>h.nome));dl('dl-m',mots());dl('dl-t',S.tecnicos.map(t=>t.nome));
 $('#app').innerHTML=({painel,agenda,passagens:()=>lista('passagens'),verbas:()=>lista('verbas'),carros:pgCarros,certificados,relatorios,tecnicos,hospitais,ajustes})[page]();
 {const o=$('#nav .on'),n=$('#nav');if(o&&n.scrollWidth>n.clientWidth)n.scrollLeft=o.offsetLeft-n.clientWidth/2+o.offsetWidth/2}
 if(page=='passagens'||page=='verbas')fl(page);if(page=='hospitais')hl();if(page=='relatorios')rpL();if(page=='certificados')ctInit();if(page=='agenda'){agL();agC()}tick()}
function tick(){const c=$('#clk');if(c)c.textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
setInterval(tick,15000);render();
bkInit().finally(()=>{if(BK.st=='off'&&S.passagens.length+S.verbas.length&&(Date.now()-S.cfg.backup)/864e5>7)setTimeout(()=>toast('Faz mais de 7 dias do último backup. Ative o backup automático no Painel.'),900)});
