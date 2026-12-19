'use strict';
/* ===== Padrões (depois do primeiro uso, tudo isto se edita em "Ajustes") ===== */
const CEL=['Liga','Vidro da tela','Imagem da tela','Toque (touch)','Carcaça / tampa','Botões','Carregamento','Câmeras','Som / microfone','Sinal / Wi-Fi'];
const TIPOS=[
 {n:'Celular',ck:CEL,ac:['Carregador','Cabo','Capinha','Chip','Cartão de memória','Caixa']},
 {n:'Tablet',ck:CEL,ac:['Carregador','Cabo','Capa','Caneta','Chip','Cartão de memória']},
 {n:'Notebook',ck:['Liga','Tela','Carcaça / dobradiças','Teclado','Touchpad','Entradas USB / HDMI','Carregamento / bateria','Som / câmera','Wi-Fi','Inicia o sistema'],ac:['Fonte / carregador','Cabo de força','Bolsa / case','Mouse','Pen drive']},
 {n:'Computador',ck:['Liga','Dá vídeo','Gabinete / tampas','Entradas USB','Fonte / alimentação','Ventoinhas','Som','Rede / Wi-Fi','HD / SSD reconhecido','Inicia o sistema'],ac:['Cabo de força','Monitor','Teclado','Mouse','Cabo de vídeo','Antena Wi-Fi']},
 {n:'TV',ck:['Liga','Tela sem trinca','Imagem','Som','Carcaça / moldura','Botões','Entradas HDMI / AV','Wi-Fi / Smart','Responde ao controle','Tampa / parafusos'],ac:['Controle remoto','Cabo de força','Base / pés','Suporte de parede','Cabo HDMI','Pilhas']},
 {n:'Monitor',ck:['Liga','Tela sem trinca','Imagem','Manchas / pixels','Carcaça / moldura','Botões','Entradas de vídeo','Som','Base / ajuste','Tampa / parafusos'],ac:['Cabo de força','Fonte externa','Cabo HDMI','Cabo VGA / DP','Base / pés']},
 {n:'Micro-ondas',ck:['Liga','Aquece','Prato gira','Porta / trava','Vidro da porta','Painel / teclas','Visor','Luz interna','Carcaça / pintura','Cabo de força'],ac:['Prato de vidro','Aro giratório','Acoplador do prato','Grelha']},
 {n:'Placa',ck:['Liga','Componentes queimados','Trilhas','Conectores','Capacitores','Fusível','Solda / retrabalho','Oxidação','Integridade da placa','Dissipadores / parafusos'],ac:['Cabo','Fonte','Suporte / carcaça','Embalagem']},
 {n:'Outro',ck:['Liga','Tela / visor','Imagem','Som','Carcaça / gabinete','Botões / teclas','Entradas / conectores','Cabo de força','Wi-Fi / rede','Tampa / parafusos'],ac:['Cabo','Fonte / carregador','Controle remoto','Suporte / base','Caixa']}];
const ANTIGOS={'Celular / tablet':'Celular','TV / monitor':'TV','Placa / outro':'Placa','Geral':'Outro'};
const STATUS=['Recebido','Em análise','Aguardando aprovação','Aguardando peça','Em conserto','Pronto','Entregue','Devolvido sem conserto'];
const FIM=['Entregue','Devolvido sem conserto'];
const PADRAO={id:'config',alterado:0,next:1,prazo:120,tipos:TIPOS,nome:'Botazzo.Net',ramo:'Assistência técnica: celular, computador, TV e eletrônicos',fone:'(13) 99136-6128',email:'botazzonet.vitor@hotmail.com',site:'www.botazzo.net',end:'Mongaguá - SP',tecnicos:['Vitor','Edson'],
tgarantia:`A garantia cobre, por {dias} dias a contar da entrega, o serviço descrito neste termo e as peças trocadas nele.
Se o mesmo problema voltar dentro do prazo, o aparelho será reavaliado e o reparo refeito sem custo.
Não cobre queda, quebra, contato com líquido, oxidação, mau uso, dano elétrico ou defeito diferente do reparado.
Em serviços de sistema, não cobre vírus, aplicativos ou configurações instalados depois da entrega.
Não cobre problema causado por abertura ou reparo feito por outra pessoa depois da entrega.
Para usar a garantia, fale com a loja pelo WhatsApp {fone} e apresente este termo ou o número da ordem.
Esta garantia não reduz os direitos previstos no Código de Defesa do Consumidor.`,
termos:`O conserto só começa depois que o cliente aprovar o orçamento, que vale por 10 dias.
Garantia de 90 dias, a contar da entrega, sobre o serviço feito e as peças trocadas. Não cobre queda, líquido, mau uso ou defeito diferente do reparado.
O estado do aparelho e os acessórios deixados são os marcados nesta ordem de serviço. Confira antes de assinar.
Item "não testado" ou aparelho "recebido sem testar" não pôde ser verificado na entrada e será avaliado na análise técnica.
Faça cópia dos seus dados antes do conserto: alguns reparos podem exigir apagar o aparelho.
Retire o aparelho em até {prazo} dias após o aviso. Depois disso, a loja poderá notificar você e tomar as medidas legais para dar destino ao aparelho e cobrar o que for devido.`};

/* ===== Estado e utilidades ===== */
const $=q=>document.querySelector(q),app=$('#app'),dlg=$('#dlg');
let cfg={...PADRAO},oss=[],vista='lista',atual=null,rapida=false,filtro='abertas',busca='',timer=null,tipoEd=0,pdfPronto=null;
const hoje=()=>{const d=new Date;return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const vivas=()=>oss.filter(o=>!o.apagada);
const prox=()=>Math.max(cfg.next||1,...oss.map(o=>(o.num||0)+1));
const acha=n=>cfg.tipos.find(t=>t.n===n)||cfg.tipos[0]||TIPOS[8];
/* Cada ordem guarda a própria lista de itens: mudar o checklist depois não altera as antigas. */
function completa(o){o=structuredClone(o);o.tipo=ANTIGOS[o.tipo]||o.tipo;for(const k of ['check','veio','voltou','sinais'])o[k]??={};
 const t=TIPOS.find(t=>t.n===o.tipo)||acha(o.tipo);o.itens??=[...t.ck];o.acs??=[...t.ac];return o}
const prazo=()=>parseInt(cfg.prazo,10)||120;
const vencida=o=>o.status==='Pronto'&&o.prontoEm&&(Date.now()-o.prontoEm)/864e5>prazo();
const casa=(o,f)=>f==='todas'||(f==='abertas'?!FIM.includes(o.status):f==='vencidas'?vencida(o):o.status===f);
const ROT={abertas:'Em aberto',todas:'Todas',vencidas:'Prazo de retirada vencido'};
const diz=t=>{const e=$('#saved');if(e)e.textContent=t};

/* ===== Lista ===== */
const passa=o=>{if(!busca)return casa(o,filtro);
 const t=norm([n4(o.num),o.nome,o.fone,o.tipo,nomeAp(o),o.serie,o.defeito,o.tecnico].join(' ')),d=busca.replace(/\D/g,'');
 return norm(busca).split(/\s+/).every(p=>t.includes(p))||(d.length>3&&String(o.fone||'').replace(/\D/g,'').includes(d))};
function linhas(){const l=vivas().filter(passa).sort((a,b)=>b.num-a.num);
 $('#linhas').innerHTML=l.slice(0,300).map(o=>`<button class="os" data-abrir="${esc(o.id)}"><b>${esc(n4(o.num))}</b><span><b>${esc(o.nome||'Sem nome')}</b><small>${esc(o.fone)}</small></span><span><b>${esc([o.tipo,nomeAp(o)].filter(Boolean).join(' '))}</b><small>${esc(o.defeito)}</small></span><span class="st ${vencida(o)?'venc':esc(o.status)}">${esc(vencida(o)?'Prazo vencido':o.status)}${o.tecnico?`<small>Técnico: ${esc(o.tecnico)}</small>`:''}</span><small>${esc(br(o.data))}</small></button>`).join('')+(l.length>300?`<p>Mostrando as 300 mais recentes de ${l.length}. Use a busca para achar as outras.</p>`:'')||'<p style="padding:20px 8px">Nenhuma ordem encontrada aqui.</p>'}
function lista(){const v=vivas(),c=f=>v.filter(o=>casa(o,f)).length,cont={};v.forEach(o=>cont[o.num]=(cont[o.num]||0)+1);const rep=Object.keys(cont).filter(n=>cont[n]>1);
 app.innerHTML=`<div class="top"><h1>Ordens de serviço</h1><span id="saved" role="status"></span><button class="pri" id="rapida">Coleta rápida</button><button id="nova">Ordem completa</button></div>
 ${rep.length?`<p class="note bad">Número repetido: ${esc(rep.map(n4).join(', '))}. Abra uma delas e troque o número.</p>`:''}<div id="avisoPasta"></div>
 ${v.length?`<input id="busca" type="search" aria-label="Buscar" placeholder="Buscar por nome, telefone, aparelho ou número" value="${esc(busca)}">
 <div class="chips">${['abertas','vencidas',...STATUS,'todas'].filter(f=>['abertas','todas',filtro].includes(f)||c(f)).map(f=>`<button data-f="${f}" aria-pressed="${f===filtro}">${ROT[f]||f} (${c(f)})</button>`).join('')}</div><div class="list" id="linhas"></div>`
 :`<div class="empty"><h2>Nenhuma ordem cadastrada</h2><p>Na rua, use a coleta rápida: dados, fotos, assinatura na tela e envio do PDF para o cliente.</p></div>`}`;
 if(v.length)linhas();avisoPasta()}

/* ===== Ficha ===== */
const E=()=>!!atual.assEntrada,S=()=>!!atual.assSaida;
const TRAVA_E=['num','data','nome','doc','end','tipo','marca','modelo','cor','serie','defeito','acOutro','estado'],TRAVA_S=['servico','valor','garantia','saida'];
const dis=p=>(TRAVA_E.includes(p)&&E())||(TRAVA_S.includes(p)&&S())?'disabled':'';
const campo=(l,p,cls='',x='')=>`<label class="${cls}"><span>${l}</span><input id="c-${p}" data-p="${p}" value="${esc(atual[p])}" ${x} ${dis(p)}></label>`;
const area=(l,p)=>`<label class="w12"><span>${l}</span><textarea id="c-${p}" data-p="${p}" ${dis(p)}>${esc(atual[p])}</textarea></label>`;
const sel=(l,p,ops,cls='w3')=>`<label class="${cls}"><span>${l}</span><select id="c-${p}" data-p="${p}" ${dis(p)}>${ops.map(s=>`<option ${s===atual[p]?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`;
const seg=(i,q,rot)=>`<td data-l="${rot}"><span class="seg" role="group" aria-label="${esc(i)}, ${rot}">${Object.entries(NOMES).map(([k,t])=>`<button type="button" class="${k}" data-ck="${esc(i)}" data-q="${q}" data-e="${k}" aria-pressed="${atual.check[i]?.[q]===k}" ${(q==='e'?E():S())?'disabled':''}>${t}</button>`).join('')}</span></td>`;
const tick=(g,i,t=i)=>`<label class="tick"><input type="checkbox" data-g="${g}" data-i="${esc(i)}" ${atual[g][i]?'checked':''} ${(g==='voltou'?S():E())?'disabled':''}>${esc(t)}</label>`;
const upFoto=(q,d)=>d?'':`<div class="row"><span class="btn up">Tirar foto<input type="file" id="cam-${q}" aria-label="Tirar foto da ${q}" data-foto="${q}" accept="image/*" capture="environment"></span><span class="btn up">Escolher da galeria<input type="file" id="gal-${q}" aria-label="Escolher foto da ${q}" data-foto="${q}" accept="image/*" multiple></span></div>`;
const blocoAss=(k,rot)=>{const a=atual[k];return `<div class="ass">${a?`<div><img src="${esc(a.img)}" alt="${rot}"><p>${rot}: ${esc(a.nome)}, ${esc(quando(a.em))}</p></div><button data-reabre="${k}">Corrigir (exige nova assinatura)</button>`:`<p>${rot}: ainda sem assinatura.</p><button data-assina="${k}">Cliente assinar na tela</button>`}</div>`};
function alertas(o){const a=[];
 for(const i of o.itens){const c=o.check[i];if(c?.e==='ok'&&c?.s==='def')a.push(`"${i}" entrou OK e está saindo com defeito`)}
 if(FIM.includes(o.status))for(const i of o.acs)if(o.veio[i]&&!o.voltou[i])a.push(`"${i}" não foi marcado como devolvido`);return a}
function pintaAlertas(){const a=alertas(atual),e=$('#alertas');if(e){e.hidden=!a.length;e.textContent='Confira antes de entregar: '+a.join('; ')+'.'}}
function ficha(){const o=atual,R=rapida,tecs=[...new Set(['',...cfg.tecnicos,o.tecnico||''])],tipos=[...new Set([...cfg.tipos.map(t=>t.n),o.tipo])];
 app.innerHTML=`<div class="top"><h1>${R?'Coleta rápida':'Ordem'} ${esc(n4(o.num))}</h1><span id="saved" role="status"></span><button data-v="lista">Voltar</button></div>
 <p class="note bad" id="alertas" hidden></p>${E()?'<p class="note">Entrada assinada pelo cliente. Para proteger a assinatura, os dados da entrada ficaram travados.</p>':''}
 ${R?'':`<section><div class="g">${campo('Número','num','w3 m6','type="number" min="1" inputmode="numeric"')}${campo('Data de entrada','data','w3 m6','type="date"')}${sel('Situação','status',STATUS)}<div class="w3" style="align-self:end"><button id="zap" style="width:100%">Avisar no WhatsApp</button></div></div>${o.avisos?.length?`<p style="margin-bottom:0">Avisos abertos no WhatsApp: ${esc(o.avisos.map(quando).join('; '))}</p>`:''}</section>`}
 <section><div class="g"><label class="w12"><span>Técnico responsável por este aparelho</span><select id="c-tecnico" data-p="tecnico">${tecs.map(x=>`<option value="${esc(x)}" ${x===(o.tecnico||'')?'selected':''}>${esc(x||'Escolher')}</option>`).join('')}</select></label></div></section>
 <section><h2>Cliente</h2><div class="g">${campo('Nome','nome','w8','autocomplete="off"')}${campo('Telefone com DDD','fone','','type="tel" autocomplete="off"')}${campo('Endereço','end','w8','autocomplete="off"')}${campo('CPF ou RG','doc','','autocomplete="off"')}</div></section>
 <section><h2>Aparelho</h2><div class="g">${sel('Tipo','tipo',tipos,'w6')}${campo('Marca','marca','w6')}${campo('Modelo','modelo','w6 m6')}${campo('Cor','cor','w6 m6')}${campo('Número de série ou IMEI','serie','w6')}${campo('Senha do aparelho (apagada na entrega)','senha','w6','autocomplete="off"')}${area('O que o cliente relatou','defeito')}</div></section>
 <section><h2>O que veio junto</h2><div class="row">${o.acs.map(i=>tick('veio',i)).join('')}${tick('veio','nenhum','Só o aparelho, sem acessório')}</div>${campo('Outros acessórios','acOutro')}</section>
 <section><h2>Estado na entrada</h2><div class="row">${SINAIS.map(i=>tick('sinais',i)).join('')}</div>${area('Detalhes (onde está o risco, a trinca etc.)','estado')}
 <div class="row" style="margin-top:12px"><button id="semteste" aria-pressed="${!!o.semTeste}" class="${o.semTeste?'pri':''}" ${E()?'disabled':''}>${o.semTeste?'Recebido sem testar (marcado)':'Marcar: recebido sem testar'}</button></div></section>
 ${R?`<section><details ${o.itens.some(i=>o.check[i]?.e)?'open':''}><summary>Checklist de entrada</summary><table class="ck"><tbody>${o.itens.map(i=>`<tr><td><b>${esc(i)}</b></td>${seg(i,'e','Entrada')}</tr>`).join('')}</tbody></table></details></section>`:''}
 <section><h2>Fotos da entrada</h2>${upFoto('entrada',E())}<div class="fotos" data-fotos="entrada"></div></section>
 ${R?'':`<section><h2>Checklist: como chegou e como saiu</h2><table class="ck"><thead><tr><th>Item</th><th>Entrada</th><th>Saída</th></tr></thead><tbody>${o.itens.map(i=>`<tr><td><b>${esc(i)}</b></td>${seg(i,'e','Entrada')}${seg(i,'s','Saída')}</tr>`).join('')}</tbody></table>
 <div class="row" style="margin-top:12px"><button data-resto="e" ${E()?'disabled':''}>Entrada: resto não testado</button><button data-resto="s" ${S()?'disabled':''}>Saída: resto não testado</button></div></section>
 <section><h2>Serviço e entrega</h2><div class="g">${area('Serviço feito e peças trocadas','servico')}${campo('Valor total (R$)','valor','w3 m6','inputmode="decimal"')}${sel('Pagamento','pago',['Pendente','Pago em dinheiro','Pago no Pix','Pago no cartão'],'w3 m6')}${campo('Garantia (dias)','garantia','w3 m6','type="number" min="0"')}${campo('Data de saída','saida','w3 m6','type="date"')}</div>
 <h2 style="margin-top:18px">Devolvido ao cliente</h2><div class="row">${o.acs.map(i=>tick('voltou',i)).join('')}</div><h2 style="margin-top:12px">Fotos da saída</h2>${upFoto('saída',S())}<div class="fotos" data-fotos="saída"></div>
 <div class="g" style="margin-top:14px">${area('Anotações internas (não saem no PDF nem na impressão)','notas')}</div></section>`}
 <section><h2>Assinatura</h2>${blocoAss('assEntrada','Cliente na entrada')}${R?'':blocoAss('assSaida','Cliente na retirada')}</section>
 ${R?'<button id="completa">Abrir a ordem completa</button>':'<button class="danger" id="apagar">Mover para a lixeira</button>'}
 <div class="barra"><button class="pri" id="enviar">Enviar ordem ao cliente</button>${R?'':'<button id="garantia">Termo de garantia</button>'}<button id="imp">Imprimir</button></div>`;
 pintaAlertas();pintaFotos()}
async function pintaFotos(){const id=atual?.id;if(!id)return;const l=await fotosDe(id);if(atual?.id!==id)return;
 document.querySelectorAll('[data-fotos]').forEach(e=>{const q=e.dataset.fotos,tr=q==='entrada'?E():S();
  e.innerHTML=l.filter(f=>f.quando===q).map(f=>`<figure>${/^data:image\//.test(f.data||'')?`<img src="${esc(f.data)}" alt="Foto da ${esc(q)}">`:'<p>Foto na nuvem. Conecte para ver.</p>'}${tr?'':`<button data-xfoto="${esc(f.id)}">Remover</button>`}</figure>`).join('')})}
const temAlgo=o=>o.nome||o.marca||o.fone||o.defeito||oss.some(x=>x.id===o.id);
async function salva(){clearTimeout(timer);timer=null;const o=atual;if(!o||!temAlgo(o))return true;
 const n=parseInt(o.num,10);if(!(n>0)){diz('Não salvo: informe o número');return false}
 if(vivas().some(x=>x.id!==o.id&&x.num===n)){diz(`Não salvo: já existe a ordem ${n4(n)}`);return false}
 try{const c=structuredClone(o);c.num=n;await grava('os',c);o.alterado=c.alterado;const i=oss.findIndex(x=>x.id===c.id);i<0?oss.push(c):oss[i]=c;diz('Salvo');agendaPasta();return true}
 catch(e){diz('Não foi possível salvar: '+(e?.message||'erro no navegador'));return false}}
const mudou=()=>{diz('Salvando…');clearTimeout(timer);timer=setTimeout(salva,400);pintaAlertas()};
const refaz=()=>{const y=scrollY;ficha();scrollTo(0,y)};
function nova(r){const t=cfg.tipos[0]||TIPOS[0],tec=loc.get('tec','');atual={tecnico:cfg.tecnicos.includes(tec)?tec:'',id:uid(),num:prox(),data:hoje(),status:'Recebido',tipo:t.n,itens:[...t.ck],acs:[...t.ac],pago:'Pendente',garantia:90,check:{},veio:{},voltou:{},sinais:{}};rapida=r;vista='ficha';mostra();scrollTo(0,0)}

/* ===== Assinatura na tela ===== */
/* Trocar o tipo mantém o que existe nos dois checklists */
function trocaTipo(n){const x=acha(n),a=atual,fica=(g,l)=>Object.fromEntries(Object.entries(a[g]).filter(([i])=>i==='nenhum'||l.includes(i)));
 Object.assign(a,{tipo:n,itens:[...x.ck],acs:[...x.ac],check:fica('check',x.ck),veio:fica('veio',x.ac),voltou:fica('voltou',x.ac)});if(a.semTeste)for(const i of a.itens)(a.check[i]??={}).e??='nt';refaz();mudou()}
function pedeTipo(n){const x=acha(n),a=atual,some=[...Object.keys(a.veio).filter(i=>a.veio[i]&&i!=='nenhum'&&!x.ac.includes(i)),...Object.keys(a.check).filter(i=>(a.check[i].s||(a.check[i].e&&!(a.semTeste&&a.check[i].e==='nt')))&&!x.ck.includes(i))];
 if(!some.length)return trocaTipo(n);$('#c-tipo').value=a.tipo;dlg.innerHTML=`<h2>Trocar para ${esc(n)}?</h2><p>Estes itens marcados não existem nesse tipo e vão sair: ${esc(some.join(', '))}.</p><div class="row"><button class="pri" data-troca="${esc(n)}">Trocar</button><button data-fecha>Cancelar</button></div>`;dlg.showModal()}
function assinar(k){const ent=k==='assEntrada',vz=[['fone','telefone'],['doc','CPF/RG'],['end','endereço'],['marca','marca'],['modelo','modelo'],['cor','cor'],['serie','série/IMEI'],['defeito','problema relatado'],['tecnico','técnico']].filter(([c])=>!atual[c]).map(x=>x[1]),nt=ent&&atual.semTeste?' O aparelho foi recebido sem testar.':'';
 dlg.innerHTML=`<h2>${ent?'Assinatura na entrada':'Assinatura na retirada'}</h2>${ent?`${vz.length?`<p class="falta">Ainda em branco: ${esc(vz.join(', '))}. Depois de assinar, os dados travam.</p>`:''}<p><b>Condições do serviço</b></p><ol class="cond" tabindex="0">${termos(cfg).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}<p>${esc(ent?DECL.entrada+nt:DECL.saida)}</p>
 <label><span>Nome de quem assina</span><input id="a-nome" value="${esc(atual.nome)}" autocomplete="off"></label><p style="margin:12px 0 6px">Assine com o dedo no quadro:</p><canvas id="quadro"></canvas>
 <div class="row" style="margin-top:12px"><button class="pri" id="a-ok" data-k="${k}">Confirmar assinatura</button><button id="a-limpa">Limpar</button><button data-fecha>Cancelar</button></div><p id="a-msg" role="status" style="margin:10px 0 0"></p>`;
 dlg.showModal();const c=$('#quadro'),x=c.getContext('2d'),r=devicePixelRatio||1;c.width=c.clientWidth*r;c.height=c.clientHeight*r;
 const est=()=>{x.setTransform(r,0,0,r,0,0);x.lineWidth=2.6;x.lineCap=x.lineJoin='round';x.strokeStyle='#000'};est();c.tracos=0;let p=null;
 const pos=e=>{const b=c.getBoundingClientRect();return [e.clientX-b.left-c.clientLeft,e.clientY-b.top-c.clientTop]};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);p=pos(e)};
 c.onpointermove=e=>{if(!p)return;const q=pos(e);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke();c.tracos+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q};
 c.onpointerup=c.onpointercancel=()=>{p=null};c.limpa=()=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);est();c.tracos=0}}
function recorta(c){const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=0,f=0;
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>20){a=Math.min(a,i);b=Math.min(b,j);e=Math.max(e,i);f=Math.max(f,j)}
 const w=e-a+1,h=f-b+1,k=Math.min(1,600/w),s=document.createElement('canvas');s.width=Math.max(1,w*k);s.height=Math.max(1,h*k);s.getContext('2d').drawImage(c,a,b,w,h,0,0,s.width,s.height);return s.toDataURL('image/png')}

/* ===== PDF, WhatsApp e impressão ===== */
const foneZap=o=>{let n=String(o.fone||'').replace(/\D/g,'');return n.length<10?'':n.length<12?'55'+n:n};
const abreZap=(o,m)=>window.open(`https://wa.me/${foneZap(o)}?text=${encodeURIComponent(m)}`,'_blank','noopener');
const ola=o=>`Olá${o.nome?', '+o.nome.split(' ')[0]:''}! Aqui é da ${cfg.nome}`;
function baixa(blob,nome){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
async function preparaEnvio(gar){if(!await salva())return scrollTo(0,0);
 const o=completa(atual),falta=gar?faltaGarantia(o):[];if(falta.length){dlg.innerHTML=`<h2>Falta preencher</h2><p>Para gerar o termo de garantia, preencha: ${esc(falta.join(', '))}.</p><button data-fecha>Fechar</button>`;return dlg.showModal()}
 const b=gar?pdfGarantia(cfg,o):pdfOS(cfg,o,await fotosDe(o.id));pdfPronto=new File([b],gar?nomeGarantia(o):nomePdf(o),{type:'application/pdf'});const pode=navigator.canShare?.({files:[pdfPronto]});
 dlg.innerHTML=`<h2>${gar?'Termo de garantia':'Ordem'} ${esc(n4(o.num))} em PDF</h2><p>${gar?`Garantia de ${esc(o.garantia)} dias, válida até ${esc(br(somaDias(o.saida,parseInt(o.garantia,10))))}.`:o.assEntrada?'Com a assinatura do cliente, as fotos e as condições.':'Atenção: o cliente ainda não assinou a entrada.'} A senha do aparelho e suas anotações não vão no arquivo.</p>
 <div class="row">${pode?'<button class="pri" id="p-share">Compartilhar (escolha o WhatsApp)</button>':''}<button id="p-baixa" class="${pode?'':'pri'}">Baixar PDF</button>${!pode&&foneZap(o)?'<button id="p-zap">Abrir conversa no WhatsApp</button>':''}<button data-fecha>Fechar</button></div>${pode?'':'<p style="margin:12px 0 0">Neste navegador, baixe o PDF e anexe na conversa.</p>'}`;dlg.showModal()}
async function imprime(h){$('#print').innerHTML=h;await Promise.all([...document.querySelectorAll('#print img')].map(i=>i.decode().catch(()=>{})));window.print()}
function branco(){app.innerHTML=`<div class="top"><h1>Imprimir em branco</h1></div><section><div class="g">
 <label><span>Modelo do checklist</span><select id="b-tipo">${cfg.tipos.map(t=>`<option>${esc(t.n)}</option>`).join('')}</select></label>
 <label><span>Quantidade de folhas</span><input id="b-qtd" type="number" min="1" max="100" value="10"></label><label><span>Começar do número</span><input id="b-num" type="number" min="1" value="${prox()}"></label></div>
 <label class="tick" style="margin:12px 0"><input type="checkbox" id="b-sem">Imprimir sem número (escrevo à mão)</label><div><button class="pri" id="b-go">Imprimir</button></div></section>
 <p>Cada folha A4 traz as duas vias do mesmo número. Os números impressos ficam reservados: ao passar a folha para cá, digite o número dela na ordem completa.</p>`}

/* ===== Ajustes ===== */
async function config(){const c=(l,k,x='w6',a='')=>`<label class="${x}"><span>${l}</span><input id="k-${k}" data-k="${k}" value="${esc(cfg[k])}" ${a}></label>`,lix=oss.filter(o=>o.apagada);tipoEd=Math.min(tipoEd,cfg.tipos.length-1);const t=cfg.tipos[tipoEd];
 app.innerHTML=`<div class="top"><h1>Ajustes</h1><span id="saved" role="status"></span></div>
 <section><h2>Técnicos</h2>${cfg.tecnicos.map(x=>`<div class="ass"><p><b>${esc(x)}</b></p><button data-tecx="${esc(x)}">Remover</button></div>`).join('')||'<p>Nenhum técnico cadastrado.</p>'}<div class="row" style="margin-top:12px"><input id="tec-novo" aria-label="Nome do novo técnico" placeholder="Nome do novo técnico" autocomplete="off" style="flex:1 1 200px;width:auto"><button class="pri" id="tec-add">Cadastrar técnico</button></div></section>
 <section><h2>Tipos de aparelho e checklist</h2><p>Mudanças valem para as próximas ordens. As antigas continuam como foram assinadas.</p><div class="chips">${cfg.tipos.map((x,i)=>`<button data-te="${i}" aria-pressed="${i===tipoEd}">${esc(x.n)}</button>`).join('')}<button id="t-novo">+ Novo tipo</button></div>
 <div class="g"><label class="w12"><span>Nome do tipo</span><input id="t-n" data-t="n" value="${esc(t.n)}"></label><label class="w6"><span>Itens do checklist, um por linha (até 12)</span><textarea id="t-ck" data-t="ck" style="min-height:270px">${esc(t.ck.join('\n'))}</textarea></label><label class="w6"><span>Acessórios, um por linha (até 8)</span><textarea id="t-ac" data-t="ac" style="min-height:270px">${esc(t.ac.join('\n'))}</textarea></label></div>
 <div class="row" style="margin-top:12px">${tipoEd?'<button id="t-sobe">Mover para o começo</button>':''}${cfg.tipos.length>1?'<button class="danger" id="t-apaga">Apagar este tipo</button>':''}</div></section>
 <section><h2>Prazo, empresa e condições</h2><div class="g">${c('Prazo para retirar o aparelho (dias)','prazo','w12','type="number" min="1" inputmode="numeric"')}${c('Nome','nome')}${c('Descrição','ramo')}${c('Telefone / WhatsApp','fone')}${c('E-mail','email')}${c('Endereço','end')}${c('Site','site')}
 <label class="w12"><span>Condições, uma por linha. Onde estiver {prazo}, entra o número de dias acima</span><textarea id="k-termos" data-k="termos" style="min-height:280px">${esc(cfg.termos)}</textarea></label><label class="w12"><span>Condições do termo de garantia, uma por linha. {dias} e {fone} são preenchidos sozinhos</span><textarea id="k-tgarantia" data-k="tgarantia" style="min-height:280px">${esc(cfg.tgarantia)}</textarea></label></div></section>
 <section><h2>Backup</h2><div id="pasta"></div><div class="g"><label class="w6"><span>Baixar sozinho uma cópia das ordens (sem fotos)</span><select id="b-dias">${[[1,'Todo dia'],[7,'Toda semana'],[30,'Todo mês'],[0,'Desligado']].map(([v,r])=>`<option value="${v}" ${v===loc.get('dias',7)?'selected':''}>${r}</option>`).join('')}</select></label><div class="w6" style="align-self:end"><button id="bkp">Baixar backup completo, com fotos</button></div></div>
 <label style="display:block;margin-top:16px"><span>Restaurar (arquivo de backup, ou ordens.json junto com as fotos da pasta). Nunca troca uma ordem mais nova por uma antiga</span><input type="file" id="rest" accept=".json,.jpg" multiple></label></section>
 <section><h2>Lixeira</h2>${lix.length?lix.map(o=>`<div class="ass"><p><b>${esc(n4(o.num))}</b> ${esc(o.nome||'Sem nome')}</p><button data-volta="${esc(o.id)}">Restaurar</button></div>`).join(''):'<p>Vazia. Ordens apagadas ficam aqui e podem voltar.</p>'}</section>
 <section><h2>Conta</h2><p>${loc.get('conta')?'Entrou como '+esc(loc.get('conta'))+'.':'Usando só neste aparelho, sem cópia na nuvem.'}</p>${loc.get('conta')?'<button id="sair">Sair e limpar este aparelho</button>':'<button class="pri" id="entrar">Entrar na conta</button>'}</section>`;pintaPasta()}
const salvaCfg=async()=>{try{await grava('config',cfg);diz('Salvo');agendaPasta()}catch{diz('Não foi possível salvar')}};

/* ===== Backup ===== */
const pacote=async comFotos=>{const fs=(await todos('fotos'));const p=['{"app":"os-botazzo","v":2,"cfg":',JSON.stringify(cfg),',"os":',JSON.stringify(oss),',"fotos":['];
 for(let i=0;i<fs.length;i++){let f=fs[i];if(comFotos&&!f.apagada)f=await comImagem(f);if(!comFotos){f={...f};delete f.data}p.push((i?',':'')+JSON.stringify(f))}p.push(']}');return new Blob(p,{type:'application/json'})};
async function autoBaixa(){const d=loc.get('dias',7),b=loc.get('backup',0);if(!d||!vivas().length||Date.now()-b<d*864e5||(loc.get('mudou',0)<=b))return;
 if((await um('misc','pasta'))&&loc.get('pastaOk',0)>Date.now()-d*864e5)return;
 const b2=await pacote(false);loc.set('backup',Date.now());baixa(b2,`ordens-${hoje()}.json`);diz('Backup baixado')}
/* Pasta do computador (pode ser a do Google Drive): grava sozinho ordens, fotos e um PDF por ordem */
let tPasta=null,gravando=false;const agendaPasta=(ms=15000)=>{clearTimeout(tPasta);tPasta=setTimeout(salvaPasta,ms)};
const permPasta=async p=>{const m=await um('misc','pasta');if(!m)return null;try{return (p?await m.h.requestPermission({mode:'readwrite'}):await m.h.queryPermission({mode:'readwrite'}))==='granted'?m.h:false}catch{return false}};
async function escreve(dir,nome,blob){const w=await(await dir.getFileHandle(nome,{create:true})).createWritable();await w.write(blob);await w.close()}
async function salvaPasta(){if(gravando||!oss.length)return;const h=await permPasta();if(!h)return;gravando=true;
 try{const m=await um('misc','feitos')||{id:'feitos',v:{}},v=m.v,jf=await h.getDirectoryHandle('fotos',{create:true}),jp=await h.getDirectoryHandle('pdfs',{create:true}),jc=await h.getDirectoryHandle('copias-diarias',{create:true});
  const b=await pacote(false);await escreve(h,'ordens.json',b);await escreve(jc,`ordens-${hoje()}.json`,b);let falta=0;
  for(let f of await todos('fotos')){if(f.apagada||v[f.id])continue;f=await comImagem(f);if(!f.data){falta++;continue}await escreve(jf,f.id+'.jpg',blobDe(f.data));v[f.id]=1;await por('misc',m)}
  for(const o of vivas()){const fs=await fotosDe(o.id),mk=o.alterado+':'+fs.filter(f=>f.data).length;if(v[o.id]===mk)continue;await escreve(jp,nomePdf(o),pdfOS(cfg,completa(o),fs));if(!faltaGarantia(o).length)await escreve(jp,nomeGarantia(o),pdfGarantia(cfg,completa(o)));v[o.id]=mk;await por('misc',m)}
  loc.set('pastaOk',Date.now());if(!falta)loc.set('pastaErro',null);else loc.set('pastaErro',`${falta} foto(s) ainda não baixaram da nuvem`)
 }catch(e){loc.set('pastaErro',e?.message||'erro ao gravar')}gravando=false;pintaPasta()}
async function pintaPasta(){const e=$('#pasta');if(!e)return;if(!window.showDirectoryPicker){e.innerHTML='<p>Para o backup automático numa pasta (como a do Google Drive), abra este sistema no Chrome ou Edge do computador.</p>';return}
 const m=await um('misc','pasta'),ok=m&&await permPasta(),er=loc.get('pastaErro');
 e.innerHTML=`<p>${!m?'Escolha uma pasta do computador. Se for a pasta do Google Drive, a cópia sobe sozinha para a nuvem.':ok?`Gravando sozinho na pasta "${esc(m.h.name)}". Última cópia: ${esc(quando(loc.get('pastaOk'))||'ainda não feita')}.${er?' Atenção: '+esc(er)+'.':''}`:`O navegador pediu para liberar de novo a pasta "${esc(m.h.name)}".`}</p><div class="row" style="margin-bottom:16px">${m&&!ok?'<button class="pri" id="pasta-ok">Liberar a pasta</button>':''}<button id="pasta-nova" class="${m?'':'pri'}">${m?'Trocar de pasta':'Escolher pasta do backup'}</button></div>`}
async function avisoPasta(){const m=await um('misc','pasta'),e=$('#avisoPasta');if(e&&m&&!await permPasta())e.innerHTML='<div class="note bad"><span>O backup na pasta está parado.</span><button id="pasta-ok">Liberar a pasta</button></div>'}
async function restaura(arqs){try{const j=arqs.find(a=>/\.json$/i.test(a.name));if(!j)throw Error('escolha também o arquivo .json');
 const d=JSON.parse(await j.text());if(d.app!=='os-botazzo'||!Array.isArray(d.os))throw Error('este arquivo não é um backup deste sistema');const jpg=new Map(arqs.filter(a=>/\.jpg$/i.test(a.name)).map(a=>[a.name.slice(0,-4),a]));
 let n=0,pulo=0;for(const x of d.os){if(!x||typeof x.id!=='string'||!Number.isInteger(x.num))continue;const l=oss.find(o=>o.id===x.id);if(l&&l.alterado>=(x.alterado||0)){pulo++;continue}
  const o=completa(x),a=x.alterado;await grava('os',o);if(a){o.alterado=a;await por('os',o)}n++}
 for(const x of d.fotos||[]){if(!x||typeof x.id!=='string')continue;const l=await um('fotos',x.id);if(l?.data||(l&&l.alterado>=(x.alterado||0)&&!x.data&&!jpg.has(x.id)))continue;
  const f={criado:parseInt(x.id.slice(0,8),36)||0,...x,...l};delete f.enviado;if(jpg.has(x.id))f.data=await urlDe(new Blob([jpg.get(x.id)],{type:'image/jpeg'}));if(f.data&&!/^data:image\/jpeg/.test(f.data))continue;await grava('foto',f)}
 const reserva=Math.max(cfg.next||1,d.cfg?.next||1);if(d.cfg&&!cfg.alterado&&d.v===2)cfg={...cfg,...d.cfg};cfg.next=reserva;await grava('config',cfg);
 await carrega();await config();diz(`${n} ordens restauradas${pulo?`, ${pulo} já estavam atualizadas`:''}`)}catch(e){diz('Não restaurado: '+e.message)}}
const reduz=arq=>new Promise((ok,no)=>{const u=URL.createObjectURL(arq),i=new Image;i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.72))};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('imagem não reconhecida'))};i.src=u});

/* ===== Login ===== */
function login(){app.innerHTML=`<div id="login"><h1>Entrar</h1><p>Área de uso interno da Botazzo.Net.</p><form id="f-login"><label><span>E-mail</span><input id="l-email" type="email" autocomplete="username" required></label><label><span>Senha</span><input id="l-senha" type="password" autocomplete="current-password" required></label><button class="pri">Entrar</button></form><p id="saved" role="status"></p>${loc.get('conta')||loc.get('local')?'<button data-v="lista">Voltar</button>':'<button id="local">Testar sem conta, só neste aparelho</button>'}</div>`}
document.addEventListener('submit',async e=>{if(e.target.id!=='f-login')return;e.preventDefault();diz('Entrando…');
 const {data,error}=await sb.auth.signInWithPassword({email:$('#l-email').value.trim(),password:$('#l-senha').value});
 if(error)return diz(/invalid/i.test(error.message)?'E-mail ou senha incorretos.':'Não foi possível entrar: '+error.message);
 sessao=data.session;loc.set('conta',data.user.email);loc.set('cursor',null);vista='lista';mostra();sincroniza()});

/* ===== Navegação e eventos ===== */
function mostra(){if(!loc.get('conta')&&!loc.get('local'))vista='login';$('#nav').hidden=$('#nuvem').hidden=vista==='login';({lista,ficha,branco,config,login})[vista]();
 document.querySelectorAll('#nav button').forEach(b=>b.dataset.v===vista?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
const certeza=(b,t)=>{if(b.dataset.certeza)return true;b.dataset.certeza=1;b.textContent=t;return false};
const C={
 rapida:()=>nova(true),nova:()=>nova(false),completa:()=>{rapida=false;ficha();scrollTo(0,0)},
 semteste(){atual.semTeste=!atual.semTeste;for(const i of atual.itens){const c=atual.check[i]??={};if(atual.semTeste)c.e??='nt';else if(c.e==='nt')delete c.e}refaz();mudou()},
 enviar:()=>preparaEnvio(false),garantia:()=>preparaEnvio(true),
 async imp(){if(await salva()){const o=completa(atual);imprime(folha(cfg,o,{n:o.tipo,ck:o.itens,ac:o.acs},o.num))}else scrollTo(0,0)},
 async zap(){const o=atual;if(!foneZap(o))return diz('Preencha o telefone com DDD');const ap=[o.tipo,nomeAp(o)].filter(Boolean).join(' ');
  abreZap(o,`${ola(o)}, ${o.status==='Pronto'?`seu aparelho (${ap}), ordem ${n4(o.num)}, está pronto para retirada${o.valor?`. Valor: R$ ${o.valor}`:''}. O prazo para retirar é de ${prazo()} dias após o aviso.`:`sobre a ordem ${n4(o.num)} (${ap}): situação atual é "${o.status}".`}`);(o.avisos??=[]).push(Date.now());refaz();mudou()},
 async apagar(b){if(!certeza(b,'Clique de novo para mover à lixeira'))return;clearTimeout(timer);const i=oss.findIndex(x=>x.id===atual.id);if(i>=0){oss[i]={...oss[i],apagada:true};await grava('os',oss[i])}atual=null;vista='lista';mostra()},
 async 'a-ok'(b){const c=$('#quadro'),n=$('#a-nome').value.trim();if(!n)return $('#a-msg').textContent='Escreva o nome de quem assina.';if(c.tracos<40)return $('#a-msg').textContent='Assine dentro do quadro.';
  const k=b.dataset.k;atual[k]={img:recorta(c),nome:n,em:Date.now(),...(k==='assEntrada'?{cond:termos(cfg)}:{})};if(k==='assSaida'&&!atual.saida)atual.saida=hoje();dlg.close();refaz();await salva()},
 'a-limpa':()=>$('#quadro').limpa(),
 async 'p-share'(){try{await navigator.share({files:[pdfPronto],title:pdfPronto.name});dlg.close()}catch(e){if(e.name!=='AbortError')baixa(pdfPronto,pdfPronto.name)}},
 'p-baixa':()=>baixa(pdfPronto,pdfPronto.name),'p-zap':()=>abreZap(atual,`${ola(atual)}, segue a sua ordem de serviço ${n4(atual.num)}.`),
 async 'b-go'(){const sem=$('#b-sem').checked,qt=Math.min(100,Math.max(1,parseInt($('#b-qtd').value,10)||1)),ini=Math.max(1,parseInt($('#b-num').value,10)||1),t=acha($('#b-tipo').value);if(!sem){cfg.next=Math.max(prox(),ini+qt);await salvaCfg();$('#b-num').value=cfg.next}await imprime(Array.from({length:qt},(_,i)=>folha(cfg,null,t,sem?0:ini+i)).join(''))},
 'tec-add'(){const n=$('#tec-novo').value.trim();if(!n)return diz('Escreva o nome do técnico');if(cfg.tecnicos.some(x=>norm(x)===norm(n)))return diz('Esse técnico já está cadastrado');cfg.tecnicos=[...cfg.tecnicos,n];config();salvaCfg()},
 't-novo'(){cfg.tipos=[...cfg.tipos,{n:'Novo tipo',ck:['Liga'],ac:['Cabo']}];tipoEd=cfg.tipos.length-1;config();salvaCfg()},
 't-sobe'(){cfg.tipos=[cfg.tipos[tipoEd],...cfg.tipos.filter((_,i)=>i!==tipoEd)];tipoEd=0;config();salvaCfg()},
 't-apaga'(b){if(!certeza(b,'Clique de novo para apagar o tipo'))return;cfg.tipos=cfg.tipos.filter((_,i)=>i!==tipoEd);tipoEd=0;config();salvaCfg()},
 async bkp(){diz('Preparando…');baixa(await pacote(true),`backup-completo-os-${hoje()}.json`);loc.set('backup',Date.now());diz('Backup baixado')},
 async 'pasta-nova'(){try{const h=await showDirectoryPicker({id:'os-backup',mode:'readwrite'});await por('misc',{id:'pasta',h});await tirar('misc','feitos');loc.set('pastaOk',null);loc.set('pastaErro',null);pintaPasta();salvaPasta()}catch(e){if(e.name!=='AbortError')diz('Pasta não escolhida: '+e.message)}},
 async 'pasta-ok'(){if(await permPasta(true)){salvaPasta();mostra()}},
 entrar(){vista='login';mostra()},local(){loc.set('local',true);vista='lista';mostra()},
 async sair(b){const n=(await todos('fila')).length;if(!certeza(b,n?`${n} item(ns) ainda não foram para a nuvem e vão se perder. Sair mesmo assim?`:'Clique de novo para sair'))return;await sb.auth.signOut({scope:'local'});sessao=null;await limpaAparelho();await carrega();vista='login';mostra()},
 nuvem(){if(!sessao){vista='login';atual=null;mostra()}else sincroniza()}};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.v){if(vista==='ficha'&&!await salva())return scrollTo(0,0);atual=null;vista=d.v;mostra();scrollTo(0,0)}
 else if('fecha' in d)dlg.close();
 else if(d.abrir){atual=completa(oss.find(x=>x.id===d.abrir));rapida=false;vista='ficha';mostra();scrollTo(0,0)}
 else if(d.f){filtro=d.f;busca='';lista()}
 else if(d.ck){const c=atual.check[d.ck]??={};c[d.q]===d.e?delete c[d.q]:c[d.q]=d.e;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(c[d.q]===x.dataset.e)));mudou()}
 else if(d.resto){for(const i of atual.itens)(atual.check[i]??={})[d.resto]??='nt';refaz();mudou()}
 else if(d.assina){if(!await salva())return scrollTo(0,0);if(d.assina==='assEntrada'&&!atual.acOutro&&!Object.values(atual.veio).some(Boolean)){dlg.innerHTML='<h2>Falta marcar os acessórios</h2><p>Antes de o cliente assinar, marque o que veio junto ou "Só o aparelho, sem acessório".</p><button data-fecha>Voltar e marcar</button>';return dlg.showModal()}assinar(d.assina)}
 else if(d.troca!=null){dlg.close();trocaTipo(d.troca)}
 else if(d.tecx){if(certeza(b,'Clique de novo para remover')){cfg.tecnicos=cfg.tecnicos.filter(x=>x!==d.tecx);config();salvaCfg()}}
 else if(d.reabre){if(certeza(b,'Clique de novo: a assinatura atual será removida')){delete atual[d.reabre];refaz();mudou()}}
 else if(d.xfoto){if(certeza(b,'Remover mesmo?')){const f=await um('fotos',d.xfoto);await grava('foto',{...f,apagada:true});pintaFotos()}}
 else if(d.te){tipoEd=+d.te;config()}
 else if(d.volta){const o=oss.find(x=>x.id===d.volta);if(vivas().some(x=>x.num===o.num))return diz(`Já existe outra ordem ${n4(o.num)}. Troque o número dela antes.`);delete o.apagada;await grava('os',o);config()}
 else C[b.id]?.(b)});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='busca'){busca=t.value.trim();linhas()}
 else if(t.id==='b-dias')loc.set('dias',+t.value);
 else if(d.k){cfg[d.k]=t.value;salvaCfg()}
 else if(d.t){const x=cfg.tipos=structuredClone(cfg.tipos),v=t.value.split('\n').map(s=>s.trim()).filter(Boolean);if(d.t==='n'){if(!t.value.trim()||x.some((y,i)=>i!==tipoEd&&y.n===t.value.trim()))return diz('Use um nome que ainda não exista');x[tipoEd].n=t.value.trim();$(`[data-te="${tipoEd}"]`).textContent=t.value.trim()}
  else{const m=d.t==='ck'?12:8;x[tipoEd][d.t]=[...new Set(v)].slice(0,m);if(v.length>m){salvaCfg().then(()=>diz(`Salvo só até ${m} linhas, o que cabe na folha`));return}}salvaCfg()}
 else if(d.g){atual[d.g][d.i]=t.checked;if(d.g==='veio'&&t.checked){for(const e2 of document.querySelectorAll('[data-g=veio]'))if((d.i==='nenhum')!==(e2.dataset.i==='nenhum')){e2.checked=false;atual.veio[e2.dataset.i]=false}if(d.i==='nenhum'&&atual.acOutro){atual.acOutro='';$('#c-acOutro').value=''}}mudou()}
 else if(d.p==='tipo')pedeTipo(t.value);
 else if(d.p){atual[d.p]=t.value;
  if(d.p==='tecnico')loc.set('tec',t.value);if(d.p==='acOutro'&&t.value.trim()&&atual.veio.nenhum){atual.veio.nenhum=false;$('[data-i=nenhum]').checked=false}
  if(d.p==='status'){if(t.value==='Pronto')atual.prontoEm??=Date.now();if(FIM.includes(t.value)){atual.senha='';if(!atual.saida)atual.saida=hoje();refaz()}}mudou()}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='rest'&&t.files.length)restaura([...t.files]);
 else if(t.dataset.foto){const q=t.dataset.foto,os=atual.id,l=[...t.files];t.value='';if(!temAlgo(atual)){scrollTo(0,0);return diz('Preencha o nome do cliente antes das fotos')}if(!await salva())return;
  try{for(const a of l)await grava('foto',{id:uid(),os,quando:q,criado:Date.now(),data:await reduz(a)});diz('Foto salva');agendaPasta()}catch(x){diz('Foto não salva: '+x.message)}pintaFotos()}});
addEventListener('beforeunload',e=>{if(timer){salva();e.preventDefault()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(timer)salva()}else sincroniza()});
addEventListener('online',()=>sincroniza());addEventListener('offline',()=>avisaEstado());
setInterval(()=>{if(!document.hidden)sincroniza()},6e4);

/* ===== Início ===== */
async function carrega(){oss=(await todos('os')).map(completa);cfg={...structuredClone(PADRAO),...await um('cfg','config')}}
aoMudarEstado=t=>{$('#nuvem').textContent=t};
aoReceber=async l=>{await carrega();if(vista==='lista')lista();else if(vista==='ficha'&&!timer&&!dlg.open&&l.some(x=>x.id===atual?.id||x.dados?.os===atual?.id)){const o=oss.find(x=>x.id===atual.id);if(o&&!o.apagada&&!(document.activeElement?.dataset?.p)){atual=completa(o);refaz()}}agendaPasta()};
(async()=>{try{idb=await abreBanco()}catch{app.innerHTML='<p class="note bad">Este navegador não deixou gravar dados. Saia da aba anônima e abra no Chrome, Edge ou Safari.</p>';return}
 navigator.storage?.persist?.().catch(()=>{});await carrega();mostra();avisaEstado();
 if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
 sb.auth.onAuthStateChange((ev,s)=>{sessao=s;setTimeout(()=>s?sincroniza():avisaEstado(),0)});
 addEventListener('pointerup',()=>setTimeout(autoBaixa,1500),{once:true});agendaPasta(8000)})();
