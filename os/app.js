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
 {n:'Impressora',ck:['Liga','Puxa papel','Imprime','Qualidade da impressão','Scanner / cópia','Cartuchos / tanques','Carcaça / tampas','Botões / painel','Wi-Fi / USB','Cabo de força'],ac:['Cabo de força','Cabo USB','Fonte','Cartuchos','Bandeja']},
 {n:'Outro',ck:['Liga','Tela / visor','Imagem','Som','Carcaça / gabinete','Botões / teclas','Entradas / conectores','Cabo de força','Wi-Fi / rede','Tampa / parafusos'],ac:['Cabo','Fonte / carregador','Controle remoto','Suporte / base','Caixa']}];
const ANTIGOS={'Celular / tablet':'Celular','TV / monitor':'TV','Placa / outro':'Placa','Geral':'Outro'};
const STATUS=['Recebido','Em análise','Aguardando aprovação','Aguardando peça','Em conserto','Pronto','Entregue','Devolvido sem conserto'];
const FIM=['Entregue','Devolvido sem conserto'];
const statuses=()=>[...STATUS.slice(0,5),...(cfg.stExtra||[]).filter(x=>!STATUS.includes(x)),...STATUS.slice(5)];
const PADRAO={id:'config',alterado:0,next:1,prazo:120,tipos:TIPOS,nome:'Botazzo.Net',ramo:'Assistência técnica: celular, computador, TV e eletrônicos',fone:'(13) 99136-6128',email:'botazzonet.vitor@hotmail.com',site:'www.botazzo.net',end:'Mongaguá - SP',tecnicos:['Vitor','Edson'],
tgarantia:`A garantia cobre, por {dias} dias a contar da entrega, o serviço descrito neste termo e as peças trocadas nele.
Se o mesmo problema voltar dentro do prazo, o aparelho será reavaliado e o reparo refeito sem custo.
Não cobre queda, quebra, contato com líquido, oxidação, mau uso, dano elétrico ou defeito diferente do reparado.
Em serviços de sistema, não cobre vírus, aplicativos ou configurações instalados depois da entrega.
Não cobre problema causado por abertura ou reparo feito por outra pessoa depois da entrega.
Para usar a garantia, fale com a loja pelo WhatsApp {fone} e apresente este termo ou o número da ordem.
Esta garantia não reduz os direitos previstos no Código de Defesa do Consumidor.`,
taxa:'',garPad:90,valOrc:10,obrig:[],stExtra:[],
msgPronto:'Olá, {nome}! Aqui é da {empresa}. Seu aparelho ({aparelho}), ordem {ordem}, está pronto para retirada.{valor} O prazo para retirar é de {prazo} dias após o aviso.',
msgSit:'Olá, {nome}! Aqui é da {empresa}. Sobre a ordem {ordem} ({aparelho}): a situação atual é "{situacao}".',
msgOrc:'Olá, {nome}! Aqui é da {empresa}. Orçamento da ordem {ordem} ({aparelho}):\n\n{orcamento}\n\nO orçamento vale por {validade} dias. Para autorizar o conserto, responda *APROVO*.',
termos:`O conserto só começa depois que o cliente aprovar o serviço e o valor. Todo orçamento vale por {validade} dias.
Se aparecer outro defeito ou o valor mudar, o cliente é avisado e só é feito o que ele aprovar de novo.
Se o orçamento for recusado, é cobrada a taxa de análise de R$ {taxa}, informada antes da entrega do aparelho.
Se o orçamento for recusado, o aparelho é devolvido como chegou.
Peça usada, recondicionada ou fora da especificação do fabricante só é colocada com autorização do cliente.
Garantia de 90 dias, a contar da entrega, sobre o serviço feito e as peças trocadas. Não cobre queda, líquido, mau uso ou defeito diferente do reparado.
O estado do aparelho e os acessórios deixados são os descritos nesta ordem. Item "não testado" não pôde ser verificado na entrada.
Aparelho que molhou, caiu ou já foi aberto pode apresentar outros defeitos durante a análise. Se isso acontecer, o cliente é avisado.
Faça cópia dos seus dados antes do conserto: alguns reparos podem exigir apagar o aparelho. Dados pessoais são usados só para este atendimento.
O aparelho é entregue ao cliente ou a quem ele autorizar. Retire em até {prazo} dias após o aviso. Depois disso, a loja poderá notificar você e tomar as medidas legais para dar destino ao aparelho e cobrar o que for devido.`};

/* ===== Estado e utilidades ===== */
const VERSAO='10';
/* Todos os tipos cadastrados em Ajustes, mais os nomes escritos em "Outro" */
const listaTipos=l=>{const c=cfg.tipos.map(t=>t.n);return [...c,...[...new Set(l.flatMap(o=>[o.tipo,tipoTxt(o)]))].filter(x=>x&&!c.includes(x)).sort()]};
const tipoCasa=(o,f)=>!f||o.tipo===f||tipoTxt(o)===f;
const $=q=>document.querySelector(q),app=$('#app'),dlg=$('#dlg');
let cfg={...PADRAO},oss=[],vista='lista',atual=null,rapida=false,filtro='abertas',busca='',timer=null,tipoEd=0,pdfPronto=null,aba='',abertos=new Set,passo=1,abaF='resumo',tecF='',tipoF='',movs=[],cxP='hoje',sess=null;
const hoje=()=>{const d=new Date;return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const vivas=()=>oss.filter(o=>!o.apagada);
const prox=()=>Math.max(cfg.next||1,...oss.map(o=>(o.num||0)+1));
const acha=n=>cfg.tipos.find(t=>t.n===n)||cfg.tipos[0]||TIPOS[8];
/* Cada ordem guarda a própria lista de itens: mudar o checklist depois não altera as antigas. */
function completa(o){o=structuredClone(o);o.tipo=ANTIGOS[o.tipo]||o.tipo;for(const k of ['check','veio','voltou','sinais'])o[k]??={};
 const t=TIPOS.find(t=>t.n===o.tipo)||acha(o.tipo);o.itens??=[...t.ck];o.acs??=[...t.ac];return migraValor(o)}
const prazo=()=>parseInt(cfg.prazo,10)||120;
const vencida=o=>o.status==='Pronto'&&o.prontoEm&&(Date.now()-o.prontoEm)/864e5>prazo();
const casa=(o,f)=>f==='todas'||(f==='abertas'?!FIM.includes(o.status):f==='vencidas'?vencida(o):f==='incompletas'?incompleta(o):f==='fechadas'?fechada(o):f==='receber'?fechada(o)&&saldo(o)>0:o.status===f);
const fechada=o=>FIM.includes(o.status),incompleta=o=>!fechada(o)&&faltaObr(o).length>0;
const ROT={abertas:'Em aberto',todas:'Todas',incompletas:'Incompletas',receber:'A receber',fechadas:'Fechadas',Pronto:'Prontas para retirar',vencidas:'Prazo de retirada vencido'};
const diz=t=>{const e=$('#saved');if(e)e.textContent=t};
let tAviso;const avisa=t=>{const e=$('#aviso');e.textContent=t;e.hidden=false;clearTimeout(tAviso);tAviso=setTimeout(()=>e.hidden=true,5000)};
/* ===== Conferência dos dados ===== */
const soNum=v=>String(v||'').replace(/\D/g,'');
const foneDe=v=>{let n=soNum(v).replace(/^0+/,'');if(n.length>11&&n.startsWith('55'))n=n.slice(2);return n};
const DDDS='11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ');
/* Diz o que está errado no telefone, ou '' se está certo */
function foneErro(v){const n=foneDe(v);if(!n)return 'digite o telefone com DDD';if(/[a-z]/i.test(String(v)))return 'use só números';if(n.length<10)return 'faltam números: DDD + 8 ou 9 dígitos';if(n.length>11)return 'tem números a mais';
 const ddd=n.slice(0,2),l=n.slice(2),u=l.slice(-8);if(!DDDS.includes(ddd))return `o DDD ${ddd} não existe`;
 if(n.length===11&&l[0]!=='9')return 'celular com 9 dígitos começa com 9';if(n.length===10&&!/[2-5]/.test(l[0]))return /[6-9]/.test(l[0])?'parece celular sem o 9 na frente':'número fixo começa com 2, 3, 4 ou 5';
 if(/^(\d)\1+$/.test(u)||'0123456789'.includes(u)||'9876543210'.includes(u))return 'número parece inventado';return ''}
const foneOk=v=>!foneErro(v),foneBase=v=>/^[1-9][1-9]\d{8,9}$/.test(foneDe(v));
/* Telefone antigo já salvo que não passa nas regras novas: só avisa, não trava */
const foneLegado=o=>!foneOk(o.fone)&&foneBase(o.fone)&&oss.some(y=>y.id===o.id&&y.fone===o.fone);
function mascara(v){let d=soNum(v);if(d.length>11&&d.startsWith('55'))d=d.slice(2);d=d.slice(0,11);if(!d)return '';if(d.length<=2)return '('+d;const r=d.slice(2),c=d.length===11?5:4;return `(${d.slice(0,2)}) `+(r.length>c?r.slice(0,c)+'-'+r.slice(c):r)}
const mostraFone=v=>{const n=foneDe(v);return foneOk(v)?`(${n.slice(0,2)}) ${n.slice(2,-4)}-${n.slice(-4)}`:String(v||'').trim()};
const cpfOk=v=>{const n=soNum(v);if(n.length!==11)return true;if(/^(\d)\1+$/.test(n))return false;const dv=q=>{let t=0;for(let i=0;i<q;i++)t+=n[i]*(q+1-i);return t*10%11%10};return dv(9)===+n[9]&&dv(10)===+n[10]};
const imeiOk=v=>{const n=soNum(v);if(n.length!==15||/[a-z]/i.test(v))return true;let t=0;for(let i=0;i<15;i++){let x=+n[i];if(i%2)x=x*2>9?x*2-9:x*2;t+=x}return t%10===0};
const OBR_OP=[['doc','CPF ou RG'],['end','endereço'],['email','e-mail'],['marca','marca'],['modelo','modelo'],['serie','número de série ou IMEI'],['defeito','problema relatado'],['tecnico','técnico']];
const obr=()=>['nome','fone',...(cfg.obrig||[])];
const faltaObr=o=>[String(o.nome||'').trim().length<2&&['nome','nome do cliente','nome'],!foneOk(o.fone)&&!foneLegado(o)&&['fone',String(o.fone||'').trim()?`telefone (${foneErro(o.fone)})`:'telefone com DDD','telefone'],
 ...(o.assEntrada?[]:OBR_OP.filter(([k])=>(cfg.obrig||[]).includes(k)&&!String(o[k]||'').trim()).map(([k,n])=>[k,n,n]))].filter(Boolean);
const faltaOpc=o=>[['doc','CPF ou RG'],['end','endereço'],['marca','marca'],['modelo','modelo'],['cor','cor'],['serie','número de série ou IMEI'],['defeito','problema relatado'],['tecnico','técnico']].filter(([c])=>!String(o[c]||'').trim()).map(x=>x[1]).concat(o.acOutro||Object.values(o.veio).some(Boolean)?[]:['o que veio junto']);
const suspeitas=o=>[foneLegado(o)&&`o telefone parece errado (${foneErro(o.fone)})`,!cpfOk(o.doc)&&'o CPF parece ter um número errado',!imeiOk(o.serie)&&'o IMEI parece ter um número errado',o.saida&&o.data&&o.saida<o.data&&'a data de saída é antes da entrada'].filter(Boolean);
const abre=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal()};

/* ===== Lista ===== */
const textoDe=o=>norm([n4(o.num),o.num,o.nome,o.fone,o.email,o.doc,o.end,o.tipo,o.tipoOutro,nomeAp(o),o.serie,o.defeito,o.estado,o.acOutro,...o.acs.filter(i=>o.veio[i]),...Object.keys(o.sinais).filter(i=>o.sinais[i]),o.servico,o.laudo,...o.orc.map(i=>i.d),formasDe(o),situPg(o),o.notas,o.tecnico,o.status,br(o.data),br(o.saida),o.valor].join(' '));
const passa=o=>{if(tecF&&o.tecnico!==tecF)return false;if(!tipoCasa(o,tipoF))return false;if(!busca)return casa(o,filtro);
 const t=textoDe(o),d=soNum(busca),so=d.length>3&&!/[a-z]/i.test(busca);
 return norm(busca).split(/\s+/).every(p=>t.includes(p))||(so&&[foneDe(o.fone),soNum(o.doc),soNum(o.serie)].some(n=>n.includes(d)))};
const DES={cel:'<rect x="15" y="6" width="18" height="36" rx="3"/><path d="M22 37h4"/>',note:'<rect x="10" y="11" width="28" height="19" rx="2"/><path d="M5 36h38"/>',tela:'<rect x="5" y="9" width="38" height="24" rx="2"/><path d="M17 40h14M24 33v7"/>',micro:'<rect x="5" y="11" width="38" height="26" rx="2"/><rect x="10" y="16" width="20" height="16"/><path d="M36 18v1M36 24v1M36 30v1"/>',pc:'<rect x="14" y="6" width="20" height="36" rx="2"/><path d="M19 13h10M19 18h10M24 34v1"/>',outro:'<rect x="11" y="11" width="26" height="26" rx="2"/><path d="M18 18h12v12H18zM17 5v6M24 5v6M31 5v6M17 37v6M24 37v6M31 37v6"/>'};
const icone=t=>{const n=norm(t);return `<svg viewBox="0 0 48 48" aria-hidden="true">${DES[/celular|tablet/.test(n)?'cel':/note/.test(n)?'note':/tv|monitor/.test(n)?'tela':/micro/.test(n)?'micro':/comput/.test(n)?'pc':'outro']}</svg>`};
const minis=new Map,miniDe=o=>o.mini||minis.get(o.id);
const figura=o=>{const m=miniDe(o);return /^data:image\/jpeg/.test(m||'')?`<img src="${esc(m)}" alt="">`:icone(o.tipo)};
function cartao(o){const inc=incompleta(o),v=vencida(o),st=inc?'Incompleta':v?'Prazo vencido':o.status;
 return `<button class="os" data-abrir="${esc(o.id)}"><span class="fig" data-fig="${esc(o.id)}">${figura(o)}</span><span class="meio"><b>${esc(o.nome||'Sem nome')}</b><span>${esc([tipoTxt(o),nomeAp(o)].filter(Boolean).join(' '))}</span><small>${esc(inc?'Falta '+faltaObr(o).map(x=>x[2]).join(', '):semCusto(o)&&!total(o)?`Garantia da ordem ${o.retorno}`:total(o)?`${rs(total(o))}, ${aprovado(o)||fechada(o)?situPg(o).toLowerCase():situOrc(o).toLowerCase()}`:o.defeito||mostraFone(o.fone))}</small></span><span class="fimc"><b>${esc(n4(o.num))}</b><span class="st ${inc||v?'venc':fechada(o)?'fec':o.status==='Pronto'?'Pronto':''}">${esc(st)}</span><small>${esc([br(o.data).slice(0,5),o.tecnico].filter(Boolean).join(', '))}</small></span></button>`}
function linhas(){const l=vivas().filter(passa).sort((a,b)=>(busca?0:incompleta(b)-incompleta(a))||b.num-a.num),ver=l.slice(0,200);
 $('#linhas').innerHTML=(busca?`<p class="qtd">${l.length} encontrada(s) em todas as ordens, abertas e fechadas</p>`:'')+ver.map(cartao).join('')+(l.length>200?`<p class="qtd">Mostrando as 200 mais recentes de ${l.length}. Use a busca para achar as outras.</p>`:'')||'<p class="qtd">Nenhuma ordem aqui.</p>';buscaMinis(ver)}
/* Miniatura das ordens antigas, feita uma vez e guardada no aparelho */
let fazendoMini=false;async function buscaMinis(l){if(fazendoMini)return;fazendoMini=true;try{const fs=await todos('fotos');
 for(const o of l){if(miniDe(o))continue;let f=fs.filter(x=>x.os===o.id&&!x.apagada).sort((a,b)=>(a.quando!=='entrada')-(b.quando!=='entrada')||a.criado-b.criado)[0];if(!f)continue;f=await comImagem(f);if(!/^data:image\//.test(f.data||''))continue;
  const m=await encolhe(f.data,150,.7);minis.set(o.id,m);await por('misc',{id:'mini-'+o.id,m});const e=document.querySelector(`[data-fig="${CSS.escape(o.id)}"]`);if(e)e.innerHTML=figura(o)}}catch(e){console.warn('mini',e)}fazendoMini=false}
const abas=v=>`<nav class="abas"><button data-v="lista" ${v==='lista'?'aria-current="page"':''}>Ordens</button><button data-v="clientes" ${v==='clientes'?'aria-current="page"':''}>Clientes</button><button data-v="caixa" ${v==='caixa'?'aria-current="page"':''}>Caixa</button><button data-v="relatorio" ${v==='relatorio'?'aria-current="page"':''}>Relatórios</button></nav>`;
function lista(){const v=vivas(),c=f=>v.filter(o=>casa(o,f)&&tipoCasa(o,tipoF)&&(!tecF||o.tecnico===tecF)).length,cont={};v.forEach(o=>cont[o.num]=(cont[o.num]||0)+1);const rep=Object.keys(cont).filter(n=>cont[n]>1),tecs=[...new Set([...cfg.tecnicos,...v.map(o=>o.tecnico)].filter(Boolean))];
 const fs=['abertas',...(c('incompletas')?['incompletas']:[]),...(c('vencidas')?['vencidas']:[]),...(c('receber')?['receber']:[]),'Pronto','fechadas','todas',...statuses().filter(x=>x!=='Pronto'&&!FIM.includes(x)&&c(x))];if(!fs.includes(filtro))filtro='abertas';
 app.innerHTML=`${abas('lista')}<div class="top"><h1>Ordens de serviço</h1><span id="saved" role="status"></span><button class="pri nova" id="nova">Nova ordem</button></div>
 ${rep.length?`<p class="note bad">Número repetido: ${esc(rep.map(n4).join(', '))}. Abra uma delas e troque o número.</p>`:''}<div id="avisoPasta"></div>
 ${v.length?`<div class="proc"><input id="busca" type="search" aria-label="Buscar" placeholder="Nome, telefone, CPF, aparelho, IMEI, número..." value="${esc(busca)}"><select id="f-tipo" aria-label="Filtrar por aparelho"><option value="">Todos os aparelhos</option>${listaTipos(v).map(x=>`<option ${x===tipoF?'selected':''}>${esc(x)}</option>`).join('')}</select>${tecs.length>1?`<select id="f-tec" aria-label="Filtrar por técnico"><option value="">Todos os técnicos</option>${tecs.map(x=>`<option ${x===tecF?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}</div>
 <div class="chips rola">${fs.map(f=>`<button data-f="${f}" aria-pressed="${f===filtro}">${ROT[f]||f} <i>${c(f)}</i></button>`).join('')}</div><div class="list" id="linhas"></div>`
 :`<div class="empty"><h2>Nenhuma ordem cadastrada</h2><p>Toque em "Nova ordem" para registrar os dados, as fotos e a assinatura do cliente.</p></div>`}`;
 if(v.length)linhas();avisoPasta()}

/* ===== Ficha ===== */
const E=()=>!!atual.assEntrada,S=()=>!!atual.assSaida;
const TRAVA_E=['num','data','nome','doc','end','email','tipo','tipoOutro','marca','modelo','cor','serie','defeito','acOutro','estado','local','dados','retorno'],TRAVA_S=['servico','garantia','saida'];
const dis=p=>(TRAVA_E.includes(p)&&E())||(TRAVA_S.includes(p)&&S())?'disabled':'';
const campo=(l,p,cls='',x='')=>`<label class="${cls}"><span>${l}${obr().includes(p)?' <em>obrigatório</em>':''}</span><input id="c-${p}" data-p="${p}" value="${esc(atual[p])}" ${x} ${dis(p)}></label>`;
const area=(l,p)=>`<label class="w12"><span>${l}</span><textarea id="c-${p}" data-p="${p}" ${dis(p)}>${esc(atual[p])}</textarea></label>`;
const sel=(l,p,ops,cls='w3')=>`<label class="${cls}"><span>${l}</span><select id="c-${p}" data-p="${p}" ${dis(p)}>${ops.map(s=>`<option value="${esc(s)}" ${s===(atual[p]||'')?'selected':''}>${esc(s||'Escolher')}</option>`).join('')}</select></label>`;
const seg=(i,q,rot)=>`<td data-l="${rot}"><span class="seg" role="group" aria-label="${esc(i)}, ${rot}">${Object.entries(NOMES).map(([k,t])=>`<button type="button" class="${k}" data-ck="${esc(i)}" data-q="${q}" data-e="${k}" aria-pressed="${atual.check[i]?.[q]===k}" ${(q==='e'?E():S())?'disabled':''}>${t}</button>`).join('')}</span></td>`;
const tick=(g,i,t=i)=>`<label class="tick"><input type="checkbox" data-g="${g}" data-i="${esc(i)}" ${atual[g][i]?'checked':''} ${(g==='voltou'?S():E())?'disabled':''}>${esc(t)}</label>`;
const upFoto=(q,d)=>d?'':`<div class="row"><span class="btn up">Tirar foto<input type="file" id="cam-${q}" aria-label="Tirar foto da ${q}" data-foto="${q}" accept="image/*" capture="environment"></span><span class="btn up">Escolher da galeria<input type="file" id="gal-${q}" aria-label="Escolher foto da ${q}" data-foto="${q}" accept="image/*" multiple></span></div>`;
const blocoAss=(k,rot)=>{const a=atual[k];return `<div class="ass">${a?`<div><img src="${esc(a.img)}" alt="${rot}"><p>${rot}: ${esc(a.nome)}, ${esc(quando(a.em))}</p></div><button data-reabre="${k}">Corrigir (exige nova assinatura)</button>`:`<p>${rot}: ainda sem assinatura.</p><button data-assina="${k}">Cliente assinar na tela</button>`}</div>`};
function alertas(o){const a=[];
 for(const i of o.itens){const c=o.check[i];if(c?.e==='ok'&&c?.s==='def')a.push(`"${i}" entrou OK e está saindo com defeito`)}
 if(FIM.includes(o.status))for(const i of o.acs)if(o.veio[i]&&!o.voltou[i])a.push(`"${i}" não foi marcado como devolvido`);
 if(['Em conserto','Pronto'].includes(o.status)&&total(o)&&!aprovado(o))a.push(`o cliente ainda não aprovou o valor de ${rs(total(o))}`);
 if(saldo(o)<0&&total(o))a.push(`o cliente pagou ${rs(-saldo(o))} a mais`);
 return [...a,...alertaRet(o)]}
function pintaAlertas(){const a=[...alertas(atual),...suspeitas(atual)],e=$('#alertas'),l=$('#lembrete');if(e){e.hidden=!a.length;e.textContent='Confira: '+a.join('; ')+'.'}
 if(l){const f=faltaOpc(atual);l.hidden=!f.length||E();l.textContent='Ainda em branco: '+f.join(', ')+'.'}
 for(const [p,ok] of [['nome',String(atual.nome||'').trim().length>1],['fone',foneOk(atual.fone)||foneLegado(atual)]]){const c=$('#c-'+p);if(c){c.closest('label').classList.toggle('falta1',!ok);const m=c.closest('label').querySelector('em');if(m&&p==='fone')m.textContent=!ok&&String(atual.fone||'').trim()?foneErro(atual.fone):'obrigatório'}}}
/* ===== Tela da ordem: abertura em 4 passos, e ordem aberta em abas ===== */
const PASSOS=['Cliente','Aparelho','Como chegou','Valor e assinatura'];
const temSaida=o=>['Pronto',...FIM].includes(o.status)||!!o.assSaida||!!o.servico||!!o.saida;
const tipoBtns=o=>`<div class="tipos">${[...new Set([...cfg.tipos.map(t=>t.n),o.tipo])].map(n=>`<button type="button" data-tipobtn="${esc(n)}" aria-pressed="${n===o.tipo}" ${E()?'disabled':''}>${icone(n)}<span>${esc(n)}</span></button>`).join('')}</div>`;
function bAparelho(wiz){const o=atual,tecs=[...new Set(['',...cfg.tecnicos,o.tecnico||''])],ext=`${sel('Como recebeu','local',['','Retirado com o cliente','Entregue pelo cliente','Atendimento no local'],'w6')}${sel('Dados do aparelho','dados',['','Cliente já fez cópia','Pode apagar os dados','Não pode apagar os dados','Não se aplica'],'w6')}${o.retId?'':campo('É retorno de garantia? Número da ordem anterior','retorno','w12','inputmode="numeric"')}`;
 return `<section><h2>Aparelho</h2>${chipsAp()}<p class="dica" style="margin-bottom:6px">Tipo</p>${tipoBtns(o)}<div class="g" style="margin-top:12px">${o.tipo==='Outro'?campo('Qual aparelho? (ex.: impressora, videogame)','tipoOutro','w12','autocomplete="off"'):''}${campo('Marca','marca','w6')}${campo('Modelo','modelo','w6 m6')}${campo('Cor','cor','w6 m6')}${campo('Número de série ou IMEI','serie','w6')}${campo('Senha do aparelho (apagada na entrega)','senha','w6','autocomplete="off"')}${area('O que o cliente relatou','defeito')}
 <label class="w12"><span>Técnico responsável${obr().includes('tecnico')?' <em>obrigatório</em>':''}</span><select id="c-tecnico" data-p="tecnico">${tecs.map(x=>`<option value="${esc(x)}" ${x===(o.tecnico||'')?'selected':''}>${esc(x||'Escolher')}</option>`).join('')}</select></label></div>
 ${wiz?`<details class="mais"><summary>Mais opções (como recebeu, dados, retorno de garantia)</summary><div class="g">${ext}</div></details>`:`<div class="g" style="margin-top:12px">${ext}</div>`}</section>`}
const bVeio=()=>{const o=atual;return `<section><h2>O que veio junto</h2><div class="row">${o.acs.map(i=>tick('veio',i)).join('')}${tick('veio','nenhum','Só o aparelho, sem acessório')}</div>${campo('Outros acessórios','acOutro')}</section>`};
const bEstado=()=>{const o=atual;return `<section><h2>Estado na entrada</h2><div class="row">${SINAIS.map(i=>tick('sinais',i)).join('')}</div>${area('Detalhes (onde está o risco, a trinca etc.)','estado')}
 <div class="row" style="margin-top:12px"><button id="semteste" aria-pressed="${!!o.semTeste}" class="${o.semTeste?'pri':''}" ${E()?'disabled':''}>${o.semTeste?'Recebido sem testar (marcado)':'Marcar: recebido sem testar'}</button></div></section>`};
const bCk=(q,fechado)=>{const o=atual,t=`<table class="ck"><tbody>${o.itens.map(i=>`<tr><td><b>${esc(i)}</b></td>${seg(i,q,q==='e'?'Entrada':'Saída')}</tr>`).join('')}</tbody></table><div class="row" style="margin-top:12px"><button data-resto="${q}" ${(q==='e'?E():S())?'disabled':''}>Marcar o resto como não testado</button></div>`,n=q==='e'?'Checklist de entrada':'Checklist de saída';
 return fechado?`<section><details ${o.itens.some(i=>o.check[i]?.[q])?'open':''}><summary>${n} (opcional)</summary>${t}</details></section>`:`<section><h2>${n}</h2>${t}</section>`};
const bFotos=q=>`<section><h2>Fotos da ${q}</h2>${upFoto(q,q==='entrada'?E():S())}<div class="fotos" data-fotos="${q}"></div></section>`;
function cartao2(o){const t=total(o),st=vencida(o)?'Prazo vencido':o.status;
 return `<section class="resumo"><div class="rs1"><span class="st grande ${vencida(o)?'venc':fechada(o)?'fec':o.status==='Pronto'?'Pronto':''}">${esc(st)}</span><small>Entrada ${esc(br(o.data))}${o.tecnico?', técnico '+esc(o.tecnico):''}</small></div>
 <p class="rsn">${esc(o.nome||'Sem nome')}</p><p>${esc(mostraFone(o.fone)||'Sem telefone')}</p><p><b>${esc([tipoTxt(o),nomeAp(o)].filter(Boolean).join(' '))}</b></p>${o.defeito?`<p>Problema: ${esc(o.defeito)}</p>`:''}
 <p>Valor: <b>${t?esc(rs(t)):semCusto(o)?'sem custo (garantia)':'a definir'}</b>${t?` <small>${esc(aprovado(o)||fechada(o)?situPg(o):situOrc(o))}</small>`:''}</p>${o.prev&&!fechada(o)?`<p>Previsão de entrega: ${esc(br(o.prev))}</p>`:''}</section>`}
/* O botão grande muda conforme a situação da ordem */
function proximo(o){const b=(t,a,c='pri')=>`<button class="${c} gb" ${a}>${t}</button>`,t=total(o),ok=aprovado(o)||semCusto(o);
 if(o.status==='Entregue')return b('Enviar termo de garantia','id="garantia"')+b('Retorno de garantia','id="retorno"','')+b('Reabrir ordem','id="reabrir"','');
 if(o.status==='Devolvido sem conserto')return b('Reabrir ordem','id="reabrir"','');
 if(o.status==='Pronto')return b('Entregar e fechar','id="entregar"')+b('Avisar no WhatsApp que está pronto','id="zap"','');
 if(recusado(o))return b('Devolver e fechar','id="entregar"')+b('Lançar outro orçamento','data-abaf="valor"','');
 if(o.status==='Recebido')return b('Começar análise','data-st="Em análise"')+(t&&!ok?b('Registrar resposta do orçamento','id="orc-resp"',''):'');
 if(!t&&!semCusto(o))return b('Lançar orçamento','data-abaf="valor"');
 if(!ok)return b('Registrar resposta do cliente','id="orc-resp"')+b('Enviar orçamento no WhatsApp','id="orc-zap"','');
 if(o.status!=='Em conserto')return b('Começar conserto','data-st="Em conserto"')+b('Marcar como pronto','data-st="Pronto"','');
 return b('Marcar como pronto','data-st="Pronto"')}
const histHtml=o=>`<ol class="hist">${[...o.hist].reverse().map(h=>`<li><b>${esc(quando(h.em))}</b> ${esc(h.q||'sem identificação')}<ul>${[...(h.e||[]),...(h.c||[])].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')||'<li>Nada registrado ainda.</li>'}</ol>`;
function ficha(){const o=atual,novaOS=!!sess?.nova||!oss.some(x=>x.id===o.id),topo=`<p class="note bad" id="alertas" hidden></p>${E()?'<p class="note">Entrada assinada pelo cliente: os dados da entrada ficaram travados.</p>':''}`;
 if(rapida){passo=Math.min(4,Math.max(1,passo||1));
  const corpo=[,()=>`${blocoRet()}<section>${blocoCli()}</section>`,()=>`${bAparelho(true)}${histAp()}`,()=>`${bVeio()}${bEstado()}${bCk('e',true)}${bFotos('entrada')}`,
   ()=>`<section><h2>Valor</h2><p class="dica">Já passou o valor para o cliente? Lance aqui. Se ainda não sabe, deixe em branco: fica "a definir" e você manda o orçamento depois.</p><div id="orc">${valores()}</div></section><p class="note" id="lembrete" hidden></p><h2>Confira antes de assinar</h2><div id="cartao">${cartao2(o)}</div><section><h2>Assinatura do cliente</h2>${blocoAss('assEntrada','Cliente na entrada')}</section>`][passo]();
  app.innerHTML=`<div class="top"><h1>${novaOS?'Nova ordem':'Editar ordem'} <span id="numt">${esc(n4(o.num))}</span></h1><span id="saved" role="status"></span></div>
  <ol class="passos-os">${PASSOS.map((n,i)=>`<li><button data-passo="${i+1}" ${passo===i+1?'aria-current="step"':''} class="${i+1<passo?'feito':''}"><b>${i+1}</b><span>${n}</span></button></li>`).join('')}</ol>${topo}${corpo}
  <div class="barra">${passo>1?'<button id="p-volta">Voltar</button>':''}${passo<4?'<button class="pri" id="p-prox">Próximo</button>':`<button class="pri" id="salvar">Concluir</button><button id="enviar" class="zap">WhatsApp</button>`}</div>`;
  pintaAlertas();pintaFotos();pintaCliente();return}
 const abas2=[['resumo','Resumo'],['valor','Valor'],['entrada','Entrada'],...(temSaida(o)?[['saida','Saída']]:[]),['hist','Histórico']];if(!abas2.some(x=>x[0]===abaF))abaF='resumo';
 const P={resumo:()=>`${cartao2(o)}<div class="prox">${proximo(o)}</div><p class="note" id="lembrete" hidden></p>${o.assEntrada?'':`<section><h2>Assinatura do cliente</h2>${blocoAss('assEntrada','Cliente na entrada')}</section>`}
   <section><details><summary>Número, data e situação</summary><div class="g">${campo('Número','num','w3 m6','type="number" min="1" inputmode="numeric"')}${campo('Data de entrada','data','w3 m6','type="date"')}${sel('Situação','status',[...new Set([...statuses(),o.status])],'w6')}</div>${o.avisos?.length?`<p>Avisos abertos no WhatsApp: ${esc(o.avisos.map(quando).join('; '))}</p>`:''}</details></section>
   <section><div class="g">${area('Anotações internas (não saem no PDF)','notas')}</div></section>${E()?'':'<button id="edita-passos" style="width:100%">Editar a entrada em passos</button>'}`,
  valor:()=>`<section><div class="g">${area('Diagnóstico do técnico (sai no PDF)','laudo')}</div></section><section><h2>Orçamento e pagamento</h2><div id="orc">${valores()}</div></section>`,
  entrada:()=>`${blocoRet()}<section>${blocoCli()}</section>${bAparelho(false)}${bVeio()}${bEstado()}${bCk('e')}${bFotos('entrada')}<section><h2>Assinatura</h2>${blocoAss('assEntrada','Cliente na entrada')}</section>`,
  saida:()=>`<section><h2>Serviço feito</h2><div class="g">${area('Serviço feito e peças trocadas','servico')}${campo('Garantia (dias)','garantia','w6 m6','type="number" min="0"')}${campo('Data de saída','saida','w6 m6','type="date"')}</div><h2 style="margin-top:16px">Devolvido ao cliente</h2><div class="row">${o.acs.map(i=>tick('voltou',i)).join('')}</div></section>${bCk('s')}${bFotos('saída')}<section><h2>Assinatura na retirada</h2>${blocoAss('assSaida','Cliente na retirada')}</section>${fechada(o)?'':'<button class="pri gb" id="entregar">Entregar e fechar</button>'}`,
  hist:()=>`${histAp()}<section><h2>Alterações desta ordem</h2><p class="dica">Só aparece aqui no sistema. Não sai no PDF.</p>${histHtml(o)}</section>`};
 app.innerHTML=`<div class="top"><h1>Ordem <span id="numt">${esc(n4(o.num))}</span></h1><span id="saved" role="status"></span></div>
 <nav class="abas abasf">${abas2.map(([k,n])=>`<button data-abaf="${k}" ${k===abaF?'aria-current="page"':''}>${n}</button>`).join('')}</nav>${topo}${P[abaF]()}
 <div class="barra"><button class="pri" id="salvar">Salvar e fechar</button><button id="enviar" class="zap">WhatsApp</button><button id="mais">Mais</button></div>`;
 pintaAlertas();pintaFotos();pintaCliente()}
/* Onde fica cada campo, para levar até ele quando falta preencher */
const ONDE={nome:1,fone:1,doc:1,end:1,email:1,tipoOutro:2,marca:2,modelo:2,cor:2,serie:2,senha:2,defeito:2,tecnico:2,acOutro:3,estado:3};
/* Passos: o 1 só segue com nome e telefone certos */
async function irPasso(n){if(n>passo&&passo===1){const f=faltaObr(atual).filter(x=>['nome','fone'].includes(x[0]));if(f.length)return pedeObr(f);if(!cliDe(atual.cli))await vincula(atual)}
 if(n>passo&&temAlgo(atual)&&!await salva())return;passo=n;ficha();scrollTo(0,0)}
function mudaSt(st){const o=atual;o.status=st;if(st==='Pronto')o.prontoEm??=Date.now();ficha();scrollTo(0,0);mudou();
 if(st==='Pronto'&&foneOk(o.fone))abre(`<h2>Ordem ${esc(n4(o.num))} pronta</h2><p>Quer avisar o cliente agora pelo WhatsApp?</p><div class="row"><button class="pri zap" id="zap">Avisar no WhatsApp</button><button data-fecha>Agora não</button></div>`)}
function vaiCampo(k){const c0=$('#c-'+k);if(!c0&&ONDE[k]){if(ONDE[k]===1&&cliDe(atual?.cli))return editaCli(cliDe(atual.cli),'os');if(rapida)passo=ONDE[k];else abaF='entrada';ficha()}const c=$('#c-'+k);c?.focus();c?.scrollIntoView({block:'center'})}
async function pintaFotos(){const id=atual?.id;if(!id)return;const l=await fotosDe(id);if(atual?.id!==id)return;
 document.querySelectorAll('[data-fotos]').forEach(e=>{const q=e.dataset.fotos,tr=q==='entrada'?E():S();
  e.innerHTML=l.filter(f=>f.quando===q).map(f=>`<figure>${/^data:image\//.test(f.data||'')?`<img src="${esc(f.data)}" alt="Foto da ${esc(q)}">`:'<p>Foto na nuvem. Conecte para ver.</p>'}${tr?'':`<button data-xfoto="${esc(f.id)}">Remover</button>`}</figure>`).join('')})}
const temAlgo=o=>o.retId||o.nome||o.marca||o.fone||o.defeito||oss.some(x=>x.id===o.id);
async function salva(){clearTimeout(timer);timer=null;const o=atual;if(!o||!temAlgo(o))return true;
 const n=parseInt(o.num,10);if(!(n>0)){diz('Não salvo: informe o número');return false}
 if(vivas().some(x=>x.id!==o.id&&x.num===n)){if(o.numAuto&&!o.assEntrada){o.num=prox();const t=$('#numt'),c=$('#c-num');if(t)t.textContent=n4(o.num);if(c)c.value=o.num;return salva()}diz(`Não salvo: já existe a ordem ${n4(n)}`);return false}
 try{o.valor=total(o)?reais(total(o)):'';anota(o);const c=structuredClone(o);c.num=n;c.fone=mostraFone(c.fone);const ant=oss.find(x=>x.id===c.id);if(ant&&igual(ant,c)){diz('Salvo');return true}await grava('os',c);o.alterado=c.alterado;const i=oss.findIndex(x=>x.id===c.id);i<0?oss.push(c):oss[i]=c;diz('Salvo');agendaPasta();return true}
 catch(e){diz('Não foi possível salvar: '+(e?.message||'erro no navegador'));return false}}
const mudou=()=>{diz('Salvando…');clearTimeout(timer);timer=setTimeout(salva,400);pintaAlertas()};
const refaz=()=>{const y=scrollY;ficha();scrollTo(0,y)};
function novaPara(c,ret){nova(c,ret)}
function nova(c,ret){const r=true;sincroniza();if(!c?.id)c=null;const t=cfg.tipos[0]||TIPOS[0],tec=loc.get('tec','');atual={numAuto:true,tecnico:cfg.tecnicos.includes(tec)?tec:'',id:uid(),num:prox(),data:hoje(),status:'Recebido',tipo:t.n,itens:[...t.ck],acs:[...t.ac],garantia:cfg.garPad??90,check:{},veio:{},voltou:{},sinais:{}};if(c){atual.cli=c.id;for(const k of DC)atual[k]=c[k]||''}
 if(ret){const x=acha(ret.tipo),n=x.n===ret.tipo;Object.assign(atual,{tipo:ret.tipo,marca:ret.marca,modelo:ret.modelo,cor:ret.cor,serie:ret.serie,itens:n?[...x.ck]:[...ret.itens],acs:n?[...x.ac]:[...ret.acs],retId:ret.id,retorno:n4(ret.num),cob:COBRE[0]})}
 rapida=r;passo=1;usa(completa(atual),true);if(ret)ev(`Retorno de garantia da ordem ${n4(ret.num)}`);vai('ficha')}

/* ===== Histórico de alterações ===== */
const quem=()=>loc.get('quem','');
const igual=(a,b)=>{const j=x=>JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k,v])=>k!=='alterado'&&v!==undefined).sort((p,q)=>p[0]<q[0]?-1:1)));return j(a)===j(b)};
/* Cada vez que a ordem é aberta vira um registro só, com o antes e o depois */
function usa(o,nova){atual=o;sess=o&&{id:uid(),base:structuredClone(o),e:nova?['Ordem criada']:[],nova:!!nova}}
const ev=t=>{if(sess)sess.e.push(t)};
function anota(o){if(!sess||o!==atual)return;const c=sess.nova?[]:diferencas(sess.base,o),i=o.hist.findIndex(h=>h.id===sess.id);
 if(!c.length&&!sess.e.length){if(i>=0)o.hist.splice(i,1);return}
 const ant=o.hist[i],novo={id:sess.id,em:Date.now(),q:quem(),e:[...sess.e],c};if(ant&&JSON.stringify([ant.e,ant.c])===JSON.stringify([novo.e,novo.c])&&!sess.nova)return;
 if(i>=0)o.hist[i]=sess.nova&&JSON.stringify(ant.e)===JSON.stringify(novo.e)?{...ant,em:ant.em}:novo;else o.hist.push(novo);if(o.hist.length>300)o.hist.splice(1,o.hist.length-300)}
const verHist=o=>abre(`<h2>Histórico da ordem ${esc(n4(o.num))}</h2><p>Só aparece aqui no sistema. Não sai no PDF do cliente.</p><ol class="hist">${[...o.hist].reverse().map(h=>`<li><b>${esc(quando(h.em))}</b> ${esc(h.q||'sem identificação')}<ul>${[...(h.e||[]),...(h.c||[])].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')||'<li>Nada registrado ainda.</li>'}</ol><button data-fecha>Fechar</button>`);
const perguntaQuem=()=>abre(`<h2>Quem está usando este aparelho?</h2><p>O nome fica no histórico de alterações e no caixa. Você muda depois em Ajustes, Técnicos.</p><div class="menu">${cfg.tecnicos.map(x=>`<button data-quem="${esc(x)}"><b>${esc(x)}</b></button>`).join('')}</div>`);


/* ===== Serviço, valor e aprovação ===== */
function valores(){const o=atual,tr=S();
 return `${o.orc.map((i,n)=>`<div class="li"><select data-ot="${n}" id="ot-${n}" aria-label="Tipo" ${tr?'disabled':''}>${['Serviço','Peça'].map(x=>`<option ${x===i.t?'selected':''}>${x}</option>`).join('')}</select><input data-od="${n}" id="od-${n}" aria-label="Descrição" placeholder="${i.t==='Peça'?'Ex.: tela nova':'Ex.: troca de tela'}" value="${esc(i.d)}" ${tr?'disabled':''}><input data-ov="${n}" id="ov-${n}" aria-label="Valor em reais" inputmode="decimal" placeholder="0,00" value="${i.v?esc(reais(i.v)):''}" ${tr?'disabled':''}>${tr?'':`<button data-ox="${n}" aria-label="Remover linha">×</button>`}</div>`).join('')}
 ${tr?'':'<div class="row"><button id="mais-s">+ Serviço</button><button id="mais-p">+ Peça</button></div>'}
 ${o.orc.length?`<div class="g" style="margin-top:12px"><label class="w6 m6"><span>Desconto (R$)</span><input id="o-desc" inputmode="decimal" placeholder="0,00" value="${o.desc?esc(reais(o.desc)):''}" ${tr?'disabled':''}></label>${campo('Previsão de entrega','prev','w6 m6','type="date"')}</div>`:''}
 <div id="o-ac">${acoes()}</div>`}
/* Total, aprovação e pagamento: redesenha enquanto se digita, sem mexer nos campos */
function acoes(){const o=atual,t=total(o),si=situOrc(o),pg=o.pgs||[];
 return `<div class="tot"><span>Total</span><b id="o-total">${esc(rs(t))}</b></div><p id="o-sit" class="sit ${aprovado(o)?'bom':recusado(o)?'mau':''}">${esc(si)}${aprovado(o)?`: ${esc(o.aprov.como.toLowerCase())}, ${esc(quando(o.aprov.em))}`:''}</p>
 ${t?'':semCusto(o)?'<p class="dica">Sem custo: coberto pela garantia.</p>':'<p class="dica">Ainda sem valor? Pode deixar assim. A ordem sai como "valor a definir" e você manda o orçamento depois.</p>'}
 ${t&&!aprovado(o)&&!fechada(o)?`${!E()?'<p class="dica">Se o cliente assinar a entrada com este valor, ele já fica aprovado.</p>':''}<div class="row"><button class="zap" id="orc-zap">Enviar orçamento no WhatsApp</button><button id="orc-resp">Registrar resposta do cliente</button></div>`:''}
 ${t||pg.length?`<h2 style="margin-top:18px">Pagamento</h2>${pg.map(x=>`<div class="pg ${x.estorno?'est':''}"><span><b>${esc(rs(x.v))}</b> ${esc(x.f)}<small>${esc(quando(x.em))}${x.q?', '+esc(x.q):''}${x.estorno?', estornado':''}</small></span>${x.estorno?'':`<button data-est="${esc(x.id)}">Estornar</button>`}</div>`).join('')}<div class="tot"><span>${saldo(o)>0?'Falta receber':'Situação'}</span><b>${esc(saldo(o)>0?rs(saldo(o)):situPg(o))}</b></div>${saldo(o)>0?'<button class="pri" id="receber">Receber pagamento</button>':''}`:''}`}
const pintaOrc=()=>{const e=$('#orc');if(e)e.innerHTML=valores()};
function somaOrc(){$('#o-ac').innerHTML=acoes();const c=$('#cartao');if(c)c.innerHTML=cartao2(atual)}
function aprova(ok,como,x={}){const o=atual;o.aprov={ok,valor:total(o),como,em:Date.now(),q:quem(),...x};ev(`${ok?'Cliente aprovou':'Cliente recusou'} ${rs(total(o))} (${como.toLowerCase()})`);if(ok&&['Recebido','Em análise','Aguardando aprovação'].includes(o.status)&&como!=='Assinatura na entrada')o.status='Em conserto'}
function recebe(){const o=atual,f=Math.max(0,saldo(o));abre(`<h2>Receber pagamento</h2><p>Ordem ${esc(n4(o.num))}, ${esc(o.nome)}. Total ${esc(rs(total(o)))}, falta ${esc(rs(f))}.</p><div class="g"><label class="w12"><span>Valor recebido (R$)</span><input id="r-v" inputmode="decimal" value="${f?esc(reais(f)):''}"></label><label class="w12"><span>Forma</span><select id="r-f"><option value="">Escolher</option>${formas().map(x=>`<option>${x}</option>`).join('')}</select></label></div><p id="a-msg" role="status" class="falta"></p><div class="row"><button class="pri" id="r-ok">Confirmar recebimento</button><button data-fecha>Cancelar</button></div>`)}
const paga=(v,f)=>{(atual.pgs??=[]).push({id:uid(),v,f,em:Date.now(),q:quem()});ev(`Recebeu ${rs(v)} (${f})`)};

/* ===== Caixa ===== */
const iniDia=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();
function periodo(){const d=new Date,h=iniDia(d),m=(a)=>new Date(d.getFullYear(),d.getMonth()+a,1).getTime();return {hoje:[h,Infinity],semana:[new Date(d.getFullYear(),d.getMonth(),d.getDate()-6).getTime(),Infinity],mes:[m(0),Infinity],anterior:[m(-1),m(0)],tudo:[0,Infinity]}[cxP]}
const lancs=()=>[...vivas().flatMap(o=>pagos(o).map(p=>({em:p.em,v:p.v,f:p.f,q:p.q,d:`Ordem ${n4(o.num)}, ${o.nome||'sem nome'}`,os:o.id}))),...movs.filter(m=>!m.apagada).map(m=>({em:m.em,v:m.t==='saida'?-m.v:m.v,f:m.f,q:m.q,d:m.d,mov:m.id}))].sort((a,b)=>b.em-a.em);
const noPeriodo=()=>{const [a,b]=periodo();return lancs().filter(x=>x.em>=a&&x.em<b)};
function caixa(){document.title='OS Botazzo.Net';const l=noPeriodo(),ent=l.filter(x=>x.v>0).reduce((a,x)=>a+x.v,0),sai=-l.filter(x=>x.v<0).reduce((a,x)=>a+x.v,0),dev=vivas().filter(o=>fechada(o)&&saldo(o)>0),prevs=vivas().filter(o=>!fechada(o)&&aprovado(o)&&saldo(o)>0),sm=a=>a.reduce((t,o)=>t+saldo(o),0),pf={};l.forEach(x=>pf[x.f]=(pf[x.f]||0)+x.v);let dia='';
 app.innerHTML=`${abas('caixa')}<div class="top"><h1>Caixa</h1><span id="saved" role="status"></span></div>
 <div class="chips rola">${[['hoje','Hoje'],['semana','7 dias'],['mes','Este mês'],['anterior','Mês passado'],['tudo','Tudo']].map(([k,n])=>`<button data-cx="${k}" aria-pressed="${k===cxP}">${n}</button>`).join('')}</div>
 <div class="cxs"><div><small>Entrou</small><b>${esc(rs(ent))}</b></div><div><small>Saiu</small><b>${esc(rs(sai))}</b></div><div class="forte"><small>Saldo do período</small><b>${esc(rs(ent-sai))}</b></div></div>
 <div class="cxs dois"><button data-f="receber" data-lista="1"><small>A receber de ordens fechadas (${dev.length})</small><b>${esc(rs(sm(dev)))}</b></button><div><small>Aprovado em aberto (${prevs.length})</small><b>${esc(rs(sm(prevs)))}</b></div></div>
 ${Object.keys(pf).length?`<p class="dica">Por forma: ${esc(Object.entries(pf).map(([k,v])=>`${k} ${rs(v)}`).join('; '))}</p>`:''}
 <div class="row" style="margin:14px 0"><button id="cx-sai">Lançar saída</button><button id="cx-ent">Lançar outra entrada</button>${l.length?'<button id="cx-csv">Baixar planilha</button>':''}</div>
 <div id="lancs">${l.slice(0,400).map(x=>{const k=new Date(x.em).toLocaleDateString('pt-BR'),c=k!==dia?`<h2 class="dia">${esc(k)}</h2>`:'';dia=k;return `${c}<div class="pg"><span>${x.os?`<button class="lk" data-abrir="${esc(x.os)}">${esc(x.d)}</button>`:`<b>${esc(x.d)}</b>`}<small>${esc([x.f,x.q,new Date(x.em).toLocaleTimeString('pt-BR',{timeStyle:'short'})].filter(Boolean).join(', '))}</small></span><b class="${x.v<0?'neg':'posi'}">${esc(rs(x.v))}</b>${x.mov?`<button data-xmov="${esc(x.mov)}">Apagar</button>`:''}</div>`}).join('')||'<p class="qtd">Nenhum lançamento neste período.</p>'}</div>`}
const lanca=t=>abre(`<h2>${t==='saida'?'Lançar saída':'Lançar entrada'}</h2><p>${t==='saida'?'Compra de peça, transporte, ferramenta e outros gastos.':'Só para dinheiro que não é de uma ordem. Pagamento de cliente se registra dentro da ordem.'}</p><div class="g"><label class="w12"><span>Descrição</span><input id="m-d" autocomplete="off"></label><label class="w6 m6"><span>Valor (R$)</span><input id="m-v" inputmode="decimal"></label><label class="w6 m6"><span>Forma</span><select id="m-f">${formas().map(x=>`<option>${x}</option>`).join('')}</select></label></div><p id="a-msg" role="status" class="falta"></p><div class="row"><button class="pri" id="m-ok" data-tp="${t}">Lançar</button><button data-fecha>Cancelar</button></div>`);
const csv=l=>{const c=v=>{let t=String(v??'');if(/^[=+\-@\t]/.test(t)&&!/^-?[\d.,]+$/.test(t))t="'"+t;return `"${t.replace(/"/g,'""')}"`};return '\ufeff'+[['Data','Descrição','Forma','Quem','Valor'],...l.map(x=>[new Date(x.em).toLocaleString('pt-BR'),x.d,x.f,x.q,(x.v<0?'-':'')+reais(Math.abs(x.v))])].map(r=>r.map(c).join(';')).join('\r\n')};

/* ===== Assinatura na tela ===== */
/* Trocar o tipo mantém o que existe nos dois checklists */
function trocaTipo(n){const x=acha(n),a=atual,fica=(g,l)=>Object.fromEntries(Object.entries(a[g]).filter(([i])=>i==='nenhum'||l.includes(i)));
 Object.assign(a,{tipo:n,itens:[...x.ck],acs:[...x.ac],check:fica('check',x.ck),veio:fica('veio',x.ac),voltou:fica('voltou',x.ac)});if(a.semTeste)for(const i of a.itens)(a.check[i]??={}).e??='nt';refaz();mudou()}
function pedeTipo(n){const x=acha(n),a=atual,some=[...Object.keys(a.veio).filter(i=>a.veio[i]&&i!=='nenhum'&&!x.ac.includes(i)),...Object.keys(a.check).filter(i=>(a.check[i].s||(a.check[i].e&&!(a.semTeste&&a.check[i].e==='nt')))&&!x.ck.includes(i))];
 if(!some.length)return trocaTipo(n);{const sl=$('#c-tipo');if(sl)sl.value=a.tipo}dlg.innerHTML=`<h2>Trocar para ${esc(n)}?</h2><p>Estes itens marcados não existem nesse tipo e vão sair: ${esc(some.join(', '))}.</p><div class="row"><button class="pri" data-troca="${esc(n)}">Trocar</button><button data-fecha>Cancelar</button></div>`;dlg.showModal()}
const fraseDe=k=>k==='assEntrada'?declEntrada(atual):k==='assOrc'?`Aprovo o orçamento da ordem ${n4(atual.num)}, no valor de ${rs(total(atual))}, e autorizo o conserto.`:DECL.saida+(total(atual)?` Estou de acordo com o valor de ${rs(total(atual))}.`:'');
const resumoOrc=o=>total(o)?`<div class="res">${o.orc.map(i=>`<div><span>${esc(i.t)}: ${esc(i.d||'sem descrição')}</span><b>${esc(rs(i.v||0))}</b></div>`).join('')}${o.desc?`<div><span>Desconto</span><b>${esc(rs(-o.desc))}</b></div>`:''}<div class="t"><span>Total</span><b>${esc(rs(total(o)))}</b></div></div>`:'';
function assinar(k){const ent=k==='assEntrada',vz=faltaOpc(atual);
 dlg.innerHTML=`<h2>${ent?'Assinatura na entrada':k==='assOrc'?'Aprovação do orçamento':'Assinatura na retirada'}</h2>${ent?`${vz.length?`<p class="falta">Ainda em branco: ${esc(vz.join(', '))}. Depois de assinar, os dados travam.</p>`:''}<p><b>Condições do serviço</b></p><ol class="cond" tabindex="0">${termos(cfg).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${resumoOrc(atual)}<p>${esc(fraseDe(k))}</p>
 <label><span>Nome de quem assina</span><input id="a-nome" value="${esc(atual.nome)}" autocomplete="off"></label><p style="margin:12px 0 6px">Assine com o dedo no quadro:</p><canvas id="quadro"></canvas>
 <div class="row" style="margin-top:12px"><button class="pri" id="a-ok" data-k="${k}">Confirmar assinatura</button><button id="a-limpa">Limpar</button><button data-fecha>Cancelar</button></div><p id="a-msg" role="status" style="margin:10px 0 0"></p>`;
 if(!dlg.open)dlg.showModal();const c=$('#quadro'),x=c.getContext('2d'),r=devicePixelRatio||1;c.width=c.clientWidth*r;c.height=c.clientHeight*r;
 const est=()=>{x.setTransform(r,0,0,r,0,0);x.lineWidth=2.6;x.lineCap=x.lineJoin='round';x.strokeStyle='#000'};est();c.tracos=0;let p=null;
 const pos=e=>{const b=c.getBoundingClientRect();return [e.clientX-b.left-c.clientLeft,e.clientY-b.top-c.clientTop]};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);p=pos(e)};
 c.onpointermove=e=>{if(!p)return;const q=pos(e);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke();c.tracos+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q};
 c.onpointerup=c.onpointercancel=()=>{p=null};c.limpa=()=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);est();c.tracos=0}}
function recorta(c){const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=0,f=0;
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>20){a=Math.min(a,i);b=Math.min(b,j);e=Math.max(e,i);f=Math.max(f,j)}
 const w=e-a+1,h=f-b+1,k=Math.min(1,600/w),s=document.createElement('canvas');s.width=Math.max(1,w*k);s.height=Math.max(1,h*k);s.getContext('2d').drawImage(c,a,b,w,h,0,0,s.width,s.height);return s.toDataURL('image/png')}

/* ===== PDF, WhatsApp e impressão ===== */
const foneZap=o=>foneOk(o.fone)?'55'+foneDe(o.fone):'';
const abreZap=(o,m)=>window.open(`https://wa.me/${foneZap(o)}?text=${encodeURIComponent(m)}`,'_blank','noopener');
/* Preenche os textos de mensagem editáveis em Ajustes */
function msg(t,o){const n=String(o.nome||'').trim().split(' ')[0],ap=[tipoTxt(o),nomeAp(o)].filter(Boolean).join(' '),v={empresa:cfg.nome,aparelho:ap,ordem:n4(o.num),situacao:o.status,prazo:prazo(),validade:cfg.valOrc||10,
 valor:total(o)?` Total: ${rs(total(o))}${saldo(o)<=0?', já pago':recebido(o)?`, falta ${rs(saldo(o))}`:''}.`:'',orcamento:[o.laudo&&`Diagnóstico: ${o.laudo}`,textoOrc(o),o.prev&&`Previsão de entrega: ${br(o.prev)}`].filter(Boolean).join('\n\n')};
 return String(t||'').replace(/,\s*\{nome\}/g,n?', '+n:'').replace(/\{(\w+)\}/g,(x,k)=>k==='nome'?n:k in v?v[k]:x)}
const ola=o=>`Olá${o.nome?', '+o.nome.split(' ')[0]:''}! Aqui é da ${cfg.nome}`;
function baixa(blob,nome){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
async function preparaEnvio(gar){
 if(!foneOk(atual.fone))return abre(`<h2>Para qual número?</h2><p>Digite o WhatsApp do cliente com DDD. Não precisa salvar o contato no celular, e o número já fica na ordem.</p><label><span>WhatsApp com DDD</span><input id="z-fone" type="tel" inputmode="tel" autocomplete="off" value="${esc(atual.fone)}" placeholder="(13) 99999-9999"></label><p id="a-msg" role="status" class="falta"></p><div class="row"><button class="pri" id="z-ok" data-gar="${gar?1:''}">Continuar</button><button data-fecha>Cancelar</button></div>`);
 if(!await trava())return;const o=completa(atual),falta=gar?faltaGarantia(o):[];
 if(falta.length)return abre(`<h2>Falta preencher</h2><p>Para gerar o termo de garantia, preencha: ${esc(falta.join(', '))}.</p><button data-fecha>Fechar</button>`);
 const b=gar?pdfGarantia(cfg,o):pdfOS(cfg,o,await fotosDe(o.id));pdfPronto=new File([b],gar?nomeGarantia(o):nomePdf(o),{type:'application/pdf'});const pode=navigator.canShare?.({files:[pdfPronto]});atual.numAuto=false;
 abre(`<h2>${gar?'Termo de garantia':'Ordem'} ${esc(n4(o.num))} no WhatsApp</h2>${!gar&&!o.assEntrada?'<p class="falta">O cliente ainda não assinou a entrada.</p>':''}
 <ol class="passos"><li><b>Abra a conversa com ${esc(mostraFone(o.fone))}</b><p>Funciona mesmo sem o contato salvo. Envie a mensagem que já vai escrita.</p><button class="zap" id="p-zap" data-gar="${gar?1:''}">Abrir conversa</button></li>
 <li><b>Volte aqui e mande o PDF</b><p>${pode?'Escolha o WhatsApp. A conversa que você acabou de abrir aparece entre as primeiras.':'Neste navegador, baixe o PDF e anexe na conversa.'}</p>${pode?'<button class="pri" id="p-share">Enviar PDF</button> ':''}<button id="p-baixa" class="${pode?'':'pri'}">Baixar PDF</button></li></ol><button data-fecha>Fechar</button>`)}
/* Só segue com nome, telefone e número da ordem corretos */
async function trava(){const f=faltaObr(atual);if(f.length){pedeObr(f);return false}if(!cliDe(atual.cli)){await vincula(atual);refaz()}if(!await salva()){const t=$('#saved')?.textContent;abre(`<h2>Ordem não salva</h2><p>${esc(t)}</p><button data-fecha>Corrigir</button>`);return false}return true}
const pedeObr=(f,sair)=>abre(`<h2>Falta o obrigatório</h2><p>Preencha: ${esc(f.map(x=>x[1]).join(' e '))}.</p><div class="row"><button class="pri" data-ir="${f[0][0]}">Preencher agora</button>${sair?'<button id="rascunho">Deixar incompleta e sair</button>':''}</div>`);
async function fechaFicha(){if(!temAlgo(atual))return vai('lista');const f=faltaObr(atual);if(f.length)return pedeObr(f,true);if(!await trava())return;
 const op=E()?[]:faltaOpc(atual),su=suspeitas(atual);if(!op.length&&!su.length){avisa(`Ordem ${n4(atual.num)} salva`);return vai('lista')}
 abre(`<h2>Salvo. Quer completar?</h2>${su.length?`<p class="falta">Confira: ${esc(su.join('; '))}.</p>`:''}${op.length?`<p>Ainda em branco: ${esc(op.join(', '))}.</p>`:''}<div class="row"><button class="pri" data-fecha>Completar agora</button><button id="rascunho">Está certo, sair</button></div>`)}
/* Entrega: reúne num lugar só o que precisa para fechar */
async function entrega(){if(!await trava())return;const o=atual,veio=o.acs.filter(i=>o.veio[i]),f=Math.max(0,saldo(o)),tr=S()?'disabled':'',sv=o.servico||o.orc.map(i=>i.d).filter(Boolean).join(', ');
 abre(`<h2>Entregar e fechar a ordem ${esc(n4(o.num))}</h2><div class="g"><label class="w12"><span>Resultado</span><select id="e-status" ${tr}>${FIM.map(x=>`<option>${x}</option>`).join('')}</select></label>
 <label class="w12 so-e"><span>Serviço feito e peças trocadas</span><textarea id="e-servico" style="min-height:64px" ${tr}>${esc(sv)}</textarea></label>
 ${o.orc.length?`<p class="w12 so-e" style="margin:0"><b>Total ${esc(rs(total(o)))}</b>${recebido(o)?`, já recebido ${esc(rs(recebido(o)))}`:''}</p>`:`<label class="w6 m6 so-e"><span>Valor cobrado (R$)</span><input id="e-valor" inputmode="decimal" ${tr}></label>`}
 <label class="w6 m6 so-d" hidden><span>Taxa de análise, se houver (R$)</span><input id="e-taxa" inputmode="decimal" value="${esc(cfg.taxa)}"></label>
 <label class="w6 m6 so-e"><span>Garantia (dias)</span><input id="e-garantia" type="number" min="0" inputmode="numeric" value="${esc(o.garantia)}" ${tr}></label>
 <label class="w6 m6"><span>Recebendo agora (R$)</span><input id="e-rec" inputmode="decimal" value="${f?esc(reais(f)):''}"></label><label class="w6 m6"><span>Forma</span><select id="e-forma"><option value="">Não recebeu agora</option>${formas().map(x=>`<option>${x}</option>`).join('')}</select></label></div>
 ${veio.length||o.acOutro?`<p style="margin:14px 0 0"><b>Devolva ao cliente:</b>${o.acOutro?' '+esc(o.acOutro):''}</p><div class="row">${veio.map(i=>`<label class="tick"><input type="checkbox" class="e-volta" value="${esc(i)}" ${o.voltou[i]?'checked':''} ${tr}>${esc(i)}</label>`).join('')}</div>`:''}
 <p id="a-msg" role="status" class="falta"></p><div class="row">${S()?'<button class="pri" id="e-fim">Fechar ordem</button>':'<button class="pri" id="e-ass">Cliente assinar e fechar</button><button id="e-fim">Fechar sem assinatura</button>'}<button data-fecha>Cancelar</button></div>`)}
function fechaEntrega(b){const o=atual,st=$('#e-status').value,dv=st!=='Entregue',sv=$('#e-servico').value.trim(),nao=[...document.querySelectorAll('.e-volta')].filter(x=>!x.checked).map(x=>x.value),rec=cent($('#e-rec').value),fo=$('#e-forma').value;
 let orc=o.orc,desc=o.desc;if(!S()){if(dv){const t=cent($('#e-taxa').value);orc=t?[{t:'Serviço',d:'Taxa de análise',v:t}]:[];desc=0}else if(!orc.length&&cent($('#e-valor')?.value))orc=[{t:'Serviço',d:sv||'Serviço',v:cent($('#e-valor').value)}]}
 const n={...o,orc,desc},t=total(n),fica=saldo(n)-(fo?rec:0),pend=[!dv&&!sv&&'o serviço feito está em branco',!dv&&!t&&!semCusto(o)&&'a ordem está sem valor',nao.length&&`falta devolver: ${nao.join(', ')}`,!dv&&t&&!aprovado(n)&&b.id==='e-fim'&&'o cliente não aprovou este valor',fica>0&&`vai ficar faltando receber ${rs(fica)}`,fica<0&&(recebido(n)||fo)&&`o cliente terá pago ${rs(-fica)} a mais`].filter(Boolean),chave=b.id+pend.join();
 if(pend.length&&dlg.dataset.ok!==chave){dlg.dataset.ok=chave;$('#a-msg').textContent=`Atenção: ${pend.join('; ')}. Toque de novo para continuar assim mesmo.`;return false}delete dlg.dataset.ok;
 if(!S()){if(dv&&o.orc.length)o.orcRec={orc:o.orc,desc:o.desc};Object.assign(o,{orc,desc,servico:dv?o.servico:sv,garantia:$('#e-garantia').value});o.saida||=hoje();document.querySelectorAll('.e-volta').forEach(x=>o.voltou[x.value]=x.checked)}
 if(fo&&rec)paga(rec,fo);Object.assign(o,{status:st,senha:''});return true}
function pronta(){abre(`<h2>Ordem ${esc(n4(atual.num))} fechada</h2>${saldo(atual)>0?`<p class="falta">Falta receber ${esc(rs(saldo(atual)))}. Ela aparece em "A receber".</p>`:''}<p>Ela saiu de "Em aberto" e fica em "Fechadas". Você acha pela busca quando precisar.</p><div class="row">${faltaGarantia(atual).length||atual.status!=='Entregue'?'':'<button class="pri" id="garantia">Enviar termo de garantia</button>'}<button id="enviar">Enviar ordem</button><button id="rascunho">Voltar às ordens</button></div>`)}
async function imprime(h){$('#print').innerHTML=h;await Promise.all([...document.querySelectorAll('#print img')].map(i=>i.decode().catch(()=>{})));window.print()}
const brancoP=()=>`<section><div class="g">
 <label><span>Modelo do checklist</span><select id="b-tipo">${cfg.tipos.map(t=>`<option>${esc(t.n)}</option>`).join('')}</select></label>
 <label><span>Quantidade de folhas</span><input id="b-qtd" type="number" min="1" max="100" value="10"></label><label><span>Começar do número</span><input id="b-num" type="number" min="1" value="${prox()}"></label></div>
 <label class="tick" style="margin:12px 0"><input type="checkbox" id="b-sem">Imprimir sem número (escrevo à mão)</label><div><button class="pri" id="b-go">Imprimir</button></div></section>
 <p>Cada folha A4 traz as duas vias do mesmo número. Os números impressos ficam reservados: ao passar a folha para cá, digite o número dela na ordem completa.</p>`;

/* ===== Ajustes ===== */
/* 4 grupos; cada um abre as suas partes como itens que expandem */
const ABAS=[['equipe','Equipe e aparelhos','Técnicos, quem usa este aparelho, tipos e checklist',[['tec','Técnicos'],['tipos','Tipos de aparelho e checklist']]],
 ['ordem','Ordens e WhatsApp','Campos obrigatórios, garantia, numeração, pagamento, situações e mensagens',[['regras','Regras da ordem'],['msgs','Pagamento, situações e mensagens']]],
 ['empresa','Empresa e documentos','Dados da loja, condições, termo de garantia e folhas em branco',[['empresa','Empresa, condições e garantia'],['branco','Folhas em branco para imprimir']]],
 ['dados','Dados e conta','Backup, lixeira, conta e versão',[['backup','Backup'],['lixeira','Lixeira'],['conta','Conta e versão']]]];
const grupoDe=k=>ABAS.find(g=>g[0]===k||g[3].some(x=>x[0]===k));
async function config(){const c=(l,k,x='w6',a='')=>`<label class="${x}"><span>${l}</span><input id="k-${k}" data-k="${k}" value="${esc(cfg[k])}" ${a}></label>`,lix=oss.filter(o=>o.apagada);tipoEd=Math.min(tipoEd,cfg.tipos.length-1);const t=cfg.tipos[tipoEd];
 const G=grupoDe(aba);if(!G){app.innerHTML=`<div class="top"><h1>Ajustes</h1></div><div class="menu">${ABAS.map(([k,n,d])=>`<button data-aba="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`;return}
 if(G[0]!==aba){abertos.add(aba);aba=G[0]}
 const P={tec:()=>`<section><label class="tick"><input type="checkbox" id="letra" ${loc.get('letra')?'checked':''}>Letra grande neste aparelho</label></section><section><label><span>Quem usa este aparelho (sai no histórico e no caixa)</span><select id="quem">${['',...cfg.tecnicos].map(x=>`<option value="${esc(x)}" ${x===quem()?'selected':''}>${esc(x||'Escolher')}</option>`).join('')}</select></label></section><section><h2>Técnicos</h2>${cfg.tecnicos.map(x=>`<div class="ass"><p><b>${esc(x)}</b></p><button data-tecx="${esc(x)}">Remover</button></div>`).join('')||'<p>Nenhum técnico cadastrado.</p>'}<div class="row" style="margin-top:12px"><input id="tec-novo" aria-label="Nome do novo técnico" placeholder="Nome do novo técnico" autocomplete="off" style="flex:1 1 200px;width:auto"><button class="pri" id="tec-add">Cadastrar técnico</button></div></section>`,
 tipos:()=>`<section><h2>Tipos de aparelho e checklist</h2><p>Mudanças valem para as próximas ordens. As antigas continuam como foram assinadas.</p><div class="chips">${cfg.tipos.map((x,i)=>`<button data-te="${i}" aria-pressed="${i===tipoEd}">${esc(x.n)}</button>`).join('')}<button id="t-novo">+ Novo tipo</button></div>
 <div class="g"><label class="w12"><span>Nome do tipo</span><input id="t-n" data-t="n" value="${esc(t.n)}"></label><label class="w6"><span>Itens do checklist, um por linha (até 12)</span><textarea id="t-ck" data-t="ck" style="min-height:270px">${esc(t.ck.join('\n'))}</textarea></label><label class="w6"><span>Acessórios, um por linha (até 8)</span><textarea id="t-ac" data-t="ac" style="min-height:270px">${esc(t.ac.join('\n'))}</textarea></label></div>
 <div class="row" style="margin-top:12px">${tipoEd?'<button id="t-sobe">Mover para o começo</button>':''}${cfg.tipos.length>1?'<button class="danger" id="t-apaga">Apagar este tipo</button>':''}</div></section>`,
 empresa:()=>`<section><h2>Prazo, empresa e condições</h2><div class="g">${c('Prazo para retirar o aparelho (dias)','prazo','w6','type="number" min="1" inputmode="numeric"')}${c('Taxa de análise se recusar o orçamento (R$, vazio = não cobra)','taxa','w6','inputmode="decimal"')}${c('Nome','nome')}${c('Descrição','ramo')}${c('Telefone / WhatsApp','fone')}${c('E-mail','email')}${c('Endereço','end')}${c('Site','site')}
 <label class="w12"><span>Condições, uma por linha. {prazo} e {taxa} são preenchidos com os campos acima. Sem taxa, a linha dela não aparece</span><textarea id="k-termos" data-k="termos" style="min-height:280px">${esc(cfg.termos)}</textarea></label><label class="w12"><span>Condições do termo de garantia, uma por linha. {dias} e {fone} são preenchidos sozinhos</span><textarea id="k-tgarantia" data-k="tgarantia" style="min-height:280px">${esc(cfg.tgarantia)}</textarea></label></div></section>`,
 backup:()=>`<section><h2>Backup</h2><div id="pasta"></div><div class="g"><label class="w6"><span>Baixar sozinho uma cópia das ordens (sem fotos)</span><select id="b-dias">${[[1,'Todo dia'],[7,'Toda semana'],[30,'Todo mês'],[0,'Desligado']].map(([v,r])=>`<option value="${v}" ${v===loc.get('dias',7)?'selected':''}>${r}</option>`).join('')}</select></label><div class="w6" style="align-self:end"><button id="bkp">Baixar backup completo, com fotos</button></div></div>
 <label style="display:block;margin-top:16px"><span>Restaurar (arquivo de backup, ou ordens.json junto com as fotos da pasta). Nunca troca uma ordem mais nova por uma antiga</span><input type="file" id="rest" accept=".json,.jpg" multiple></label></section>`,
 regras:()=>`<section><h2>Campos obrigatórios</h2><p class="dica">Nome e telefone são sempre obrigatórios. Marque os outros que não podem faltar. Vale para ordens ainda não assinadas.</p><div class="row">${OBR_OP.map(([k,n])=>`<label class="tick"><input type="checkbox" data-obr="${k}" ${(cfg.obrig||[]).includes(k)?'checked':''}>${n}</label>`).join('')}</div></section>
 <section><h2>Padrões</h2><div class="g">${c('Garantia padrão (dias)','garPad','w6','type="number" min="0" inputmode="numeric"')}${c('Validade do orçamento (dias)','valOrc','w6','type="number" min="1" inputmode="numeric"')}<label class="w6"><span>Número da próxima ordem</span><input id="k-next" data-k="next" value="${prox()}" type="number" min="${prox()}" inputmode="numeric"></label></div><p class="dica">A próxima ordem nunca fica com número já usado: o menor possível agora é ${Math.max(1,...vivas().map(o=>(o.num||0)+1))}. Use para continuar a numeração do sistema antigo.</p></section>`,
 msgs:()=>`<section><h2>Mensagens do WhatsApp</h2><p class="dica">Palavras entre chaves são trocadas sozinhas: {nome}, {empresa}, {aparelho}, {ordem}, {situacao}, {valor}, {prazo}, {validade} e, no orçamento, {orcamento}.</p><div class="g"><label class="w12"><span>Aparelho pronto para retirar</span><textarea data-k="msgPronto" id="k-msgPronto">${esc(cfg.msgPronto)}</textarea></label><label class="w12"><span>Aviso de situação</span><textarea data-k="msgSit" id="k-msgSit">${esc(cfg.msgSit)}</textarea></label><label class="w12"><span>Orçamento</span><textarea data-k="msgOrc" id="k-msgOrc" style="min-height:130px">${esc(cfg.msgOrc)}</textarea></label></div><button id="msg-pad">Voltar os textos padrão</button></section>
 <section><h2>Formas de pagamento</h2><label><span>Uma por linha</span><textarea data-lst="formas" id="k-formas">${esc(formas().join('\n'))}</textarea></label></section>
 <section><h2>Situações extras</h2><p class="dica">As situações padrão (Recebido, Em análise, Aguardando aprovação, Aguardando peça, Em conserto, Pronto, Entregue, Devolvido sem conserto) controlam o sistema e não mudam. Aqui você cria outras, que entram antes de "Pronto".</p><label><span>Uma por linha, ex.: Aguardando cliente</span><textarea data-lst="stExtra" id="k-stExtra">${esc((cfg.stExtra||[]).join('\n'))}</textarea></label></section>`,
 lixeira:()=>`<section><h2>Lixeira</h2>${lix.length?lix.map(o=>`<div class="ass"><p><b>${esc(n4(o.num))}</b> ${esc(o.nome||'Sem nome')}</p><button data-volta="${esc(o.id)}">Restaurar</button></div>`).join(''):'<p>Vazia. Ordens apagadas ficam aqui e podem voltar.</p>'}</section>`,
 conta:()=>`<section><h2>Conta</h2><p>${loc.get('conta')?'Entrou como '+esc(loc.get('conta'))+'.':'Usando só neste aparelho, sem cópia na nuvem.'}</p><p>Versão ${VERSAO}.</p>${loc.get('conta')?'<button id="sair">Sair e limpar este aparelho</button>':'<button class="pri" id="entrar">Entrar na conta</button>'}</section>`};
 P.branco=brancoP;if(!G[3].some(([k])=>abertos.has(k)))abertos.add(G[3][0][0]);
 app.innerHTML=`<div class="top"><h1>${G[1]}</h1><span id="saved" role="status"></span></div>${G[3].map(([k,n])=>`<details class="sub" data-sub="${k}" ${abertos.has(k)?'open':''}><summary>${n}</summary><div class="subc">${P[k]()}</div></details>`).join('')}`;pintaPasta()}
const salvaCfg=async()=>{try{await grava('config',cfg);diz('Salvo');agendaPasta()}catch{diz('Não foi possível salvar')}};

/* ===== Backup ===== */
const pacote=async comFotos=>{const fs=(await todos('fotos'));const p=['{"app":"os-botazzo","v":2,"cfg":',JSON.stringify(cfg),',"os":',JSON.stringify(oss),',"caixa":',JSON.stringify(movs),',"clientes":',JSON.stringify(clis),',"fotos":['];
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
 for(const m of d.caixa||[]){if(!m||!/^cx-[a-z0-9]+$/.test(m.id)||!Number.isInteger(m.v)||movs.some(x=>x.id===m.id&&(x.alterado||0)>=(m.alterado||0)))continue;await grava('config',m)}
 for(const c of d.clientes||[]){if(!c||!/^cl-[a-z0-9]+$/.test(c.id)||typeof c.nome!=='string'||clis.some(x=>x.id===c.id&&(x.alterado||0)>=(c.alterado||0)))continue;await grava('config',c)}
 const reserva=Math.max(cfg.next||1,d.cfg?.next||1);if(d.cfg&&!cfg.alterado&&d.v===2)cfg={...cfg,...d.cfg};cfg.next=reserva;await grava('config',cfg);
 await carrega();if(!sessao)await migraClientes();await config();diz(`${n} ordens restauradas${pulo?`, ${pulo} já estavam atualizadas`:''}`)}catch(e){diz('Não restaurado: '+e.message)}}
const encolhe=(src,max,q)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))};i.onerror=()=>no(Error('imagem não reconhecida'));i.src=src});
const reduz=arq=>new Promise((ok,no)=>{const u=URL.createObjectURL(arq),i=new Image;i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.72))};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('imagem não reconhecida'))};i.src=u});

/* ===== Login ===== */
function login(){app.innerHTML=`<div id="login"><h1>Entrar</h1><p>Área de uso interno da Botazzo.Net.</p><form id="f-login"><label><span>E-mail</span><input id="l-email" type="email" autocomplete="username" required></label><label><span>Senha</span><input id="l-senha" type="password" autocomplete="current-password" required></label><button class="pri">Entrar</button></form><p id="saved" role="status"></p>${loc.get('conta')||loc.get('local')?'<button data-v="lista">Voltar</button>':'<button id="local">Testar sem conta, só neste aparelho</button>'}</div>`}
document.addEventListener('submit',async e=>{if(e.target.id!=='f-login')return;e.preventDefault();diz('Entrando…');
 const {data,error}=await sb.auth.signInWithPassword({email:$('#l-email').value.trim(),password:$('#l-senha').value});
 if(error)return diz(/invalid/i.test(error.message)?'E-mail ou senha incorretos.':'Não foi possível entrar: '+error.message);
 sessao=data.session;loc.set('conta',data.user.email);loc.set('cursor',null);vai('lista');sincroniza();if(!quem()&&cfg.tecnicos.length)setTimeout(perguntaQuem,400)});

/* ===== Navegação e eventos ===== */
const letra=()=>document.documentElement.classList.toggle('grande',!!loc.get('letra'));letra();
const podeEntrar=()=>loc.get('conta')||loc.get('local');
function mostra(){if(!podeEntrar())vista='login';document.body.dataset.vista=vista;$('#nuvem').hidden=$('#ajustes').hidden=vista==='login';$('#voltar').hidden=vista==='login'||vista==='lista';if(vista==='ficha')$('#aviso').hidden=true;({lista,ficha,caixa,clientes,cliente,config,login,relatorio})[vista]()}
/* O botão Voltar do celular anda por estas telas e só sai do sistema na lista */
const tela=()=>({v:vista,aba:vista==='config'?aba:'',id:vista==='ficha'?atual?.id:vista==='cliente'?cliId:'',r:rapida});
function vai(v,a=''){if(v==='lista'){if(history.state?.v&&history.state.v!=='lista')return history.go(-(history.state.n||1));vista='lista';atual=null;return mostra()}
 vista=v;aba=a;history.pushState({...tela(),n:(history.state?.n||0)+1},'');mostra();scrollTo(0,0)}
addEventListener('popstate',async e=>{const st=e.state||{v:'lista'};if(dlg.open)dlg.close();
 if(vista==='ficha'&&atual){const o=atual;if(!faltaObr(o).length&&!cliDe(o.cli))await vincula(o);if(!await salva()){history.pushState({...tela(),n:(st.n||0)+1},'');return abre(`<h2>Ordem não salva</h2><p>${esc($('#saved')?.textContent)}</p><button data-fecha>Corrigir</button>`)}
  if(temAlgo(o)){const f=faltaObr(o);if(f.length)avisa(`Ordem ${n4(o.num)} guardada como incompleta: falta ${f.map(x=>x[2]).join(', ')}`);else if(st.v!=='ficha')avisa(`Ordem ${n4(o.num)} salva`)}}
 const o=st.v==='ficha'&&oss.find(x=>x.id===st.id&&!x.apagada);usa(o?completa(o):null);vista=st.v==='ficha'&&!o?'lista':st.v||'lista';aba=st.aba||'';if(st.v==='cliente')cliId=st.id;rapida=!!(o&&st.r);mostra();scrollTo(0,0)});
const certeza=(b,t)=>{if(b.dataset.certeza)return true;b.dataset.certeza=1;b.textContent=t;return false};
const C={
 nova,salvar:fechaFicha,rascunho(){dlg.close();vai('lista')},voltar:()=>vista==='ficha'?fechaFicha():history.state?.n?history.back():vai('lista'),ajustes:()=>{if(vista==='ficha')return fechaFicha();if(vista!=='config')vai('config')},
 mais(){abre(`<h2>Ordem ${esc(n4(atual.num))}</h2><div class="menu"><button id="imp"><b>Imprimir as duas vias</b></button><button id="garantia"><b>Termo de garantia</b></button><button id="historico"><b>Histórico de alterações</b></button>${rapida?'':'<button id="zap"><b>Avisar a situação no WhatsApp</b></button>'}<button id="apagar" class="danger"><b>Mover para a lixeira</b></button></div><button data-fecha>Fechar</button>`)},
 entregar:entrega,async 'e-fim'(b){if(!fechaEntrega(b))return;refaz();if(await salva())pronta()},async 'e-ass'(b){if(!fechaEntrega(b))return;const st=atual.status;refaz();if(await salva())assinar('assSaida')},
 reabrir(b){if(!certeza(b,'Toque de novo para reabrir'))return;const o=atual;o.status='Em análise';if(o.assSaida){delete o.assSaida;ev('Assinatura da retirada removida')}o.saida='';if(o.orcRec){Object.assign(o,o.orcRec);delete o.orcRec}ev('Ordem reaberta');refaz();mudou()},
 async 'z-ok'(b){const v=$('#z-fone').value;if(!foneOk(v))return $('#a-msg').textContent='Telefone errado: '+foneErro(v)+'.';atual.fone=mostraFone(v);const cl=cliDe(atual.cli);if(cl)await gravaCli({...cl,fone:atual.fone});refaz();dlg.close();await preparaEnvio(!!b.dataset.gar)},recarrega:()=>location.reload(),
 completa:()=>{rapida=false;abaF='resumo';ficha();scrollTo(0,0)},
 'p-prox':()=>irPasso(passo+1),'p-volta':()=>irPasso(passo-1),'edita-passos'(){rapida=true;passo=1;ficha();scrollTo(0,0)},
 semteste(){atual.semTeste=!atual.semTeste;for(const i of atual.itens){const c=atual.check[i]??={};if(atual.semTeste)c.e??='nt';else if(c.e==='nt')delete c.e}refaz();mudou()},
 enviar:()=>preparaEnvio(false),garantia:()=>preparaEnvio(true),
 async imp(){dlg.close();if(await trava()){atual.numAuto=false;const o=completa(atual);imprime(folha(cfg,o,{n:o.tipo,ck:o.itens,ac:o.acs},o.num))}},
 async zap(){if(!await trava())return;dlg.close();const o=atual;const ap=[tipoTxt(o),nomeAp(o)].filter(Boolean).join(' ');
  abreZap(o,msg(o.status==='Pronto'?cfg.msgPronto:cfg.msgSit,o));(o.avisos??=[]).push(Date.now());refaz();mudou()},
 async apagar(b){if(!certeza(b,recebido(atual)?`Tem ${rs(recebido(atual))} no caixa, que também vai sair. Toque de novo`:'Clique de novo para mover à lixeira'))return;clearTimeout(timer);const i=oss.findIndex(x=>x.id===atual.id);if(i>=0){oss[i]={...oss[i],apagada:true};await grava('os',oss[i])}atual=null;dlg.close();vai('lista')},
 async 'a-ok'(b){const c=$('#quadro'),n=$('#a-nome').value.trim();if(!n)return $('#a-msg').textContent='Escreva o nome de quem assina.';if(c.tracos<40)return $('#a-msg').textContent='Assine dentro do quadro.';
  const k=b.dataset.k,a={img:recorta(c),nome:n,em:Date.now(),decl:fraseDe(k)};atual.numAuto=false;
  if(k==='assOrc')aprova(true,'Assinatura na tela',a);else{atual[k]={...a,...(k==='assEntrada'?{cond:termos(cfg)}:{})};ev(`${k==='assEntrada'?'Cliente assinou a entrada':'Cliente assinou a retirada'} (${n})`);if(total(atual)&&!aprovado(atual))aprova(true,k==='assEntrada'?'Assinatura na entrada':'Assinatura na retirada',{nome:n})}
  if(k==='assSaida'&&!atual.saida)atual.saida=hoje();dlg.close();refaz();if(await salva())usa(atual);if(k==='assSaida'&&fechada(atual))pronta()},
 historico:()=>verHist(atual),
 'mais-s'(){atual.orc.push({t:'Serviço',d:'',v:0});pintaOrc();$('#od-'+(atual.orc.length-1)).focus();mudou()},'mais-p'(){atual.orc.push({t:'Peça',d:'',v:0});pintaOrc();$('#od-'+(atual.orc.length-1)).focus();mudou()},
 async 'orc-zap'(){if(!foneOk(atual.fone))return pedeObr(faltaObr(atual));if(!await trava())return;const o=atual;abreZap(o,msg(cfg.msgOrc,o));o.numAuto=false;if(['Recebido','Em análise'].includes(o.status))o.status='Aguardando aprovação';ev(`Abriu o envio do orçamento de ${rs(total(o))} no WhatsApp`);refaz();mudou()},
 async 'orc-resp'(){if(!await trava())return;abre(`<h2>O que o cliente respondeu?</h2>${resumoOrc(atual)}<div class="menu"><button id="ap-ass"><b>Vai assinar agora na tela</b></button><button data-ap="Pelo WhatsApp"><b>Aprovou pelo WhatsApp</b><small>Guarde a conversa: ela é a prova</small></button><button data-ap="Por telefone ou pessoalmente"><b>Aprovou por telefone ou pessoalmente</b></button><button data-ap="" class="danger"><b>Recusou</b></button></div><button data-fecha>Cancelar</button>`)},
 'ap-ass':()=>assinar('assOrc'),receber:recebe,
 async 'r-ok'(){const v=cent($('#r-v').value),f=$('#r-f').value;if(!v)return $('#a-msg').textContent='Digite o valor recebido.';if(!f)return $('#a-msg').textContent='Escolha a forma de pagamento.';if(v>saldo(atual)&&dlg.dataset.ok!=='m'+v){dlg.dataset.ok='m'+v;return $('#a-msg').textContent=`É ${rs(v-saldo(atual))} a mais do que falta. Toque de novo se estiver certo.`}delete dlg.dataset.ok;paga(v,f);dlg.close();refaz();await salva()},
 'cx-sai':()=>lanca('saida'),'cx-ent':()=>lanca('entrada'),'cx-csv':()=>baixa(new Blob([csv(noPeriodo())],{type:'text/csv'}),`caixa-${cxP}-${hoje()}.csv`),
 async 'm-ok'(b){const d=$('#m-d').value.trim(),v=cent($('#m-v').value);if(!d||!v)return $('#a-msg').textContent='Preencha a descrição e o valor.';const m={id:'cx-'+uid(),t:b.dataset.tp,d,v,f:$('#m-f').value,q:quem(),em:Date.now()};await grava('config',m);movs.push(m);dlg.close();caixa();agendaPasta()},
 'cli-novo':()=>editaCli(null),'cli-esc':()=>escolhe('os'),'cli-troca'(){atual.cli='';for(const k of DC)atual[k]='';refaz();escolhe('os')},'cli-junta':()=>escolhe('junta'),'n-ok':salvaCli,'ret-ok'(){const o=atual;dlg.close();novaPara(cliDe(o.cli),o)},retorno:async()=>{if(await trava())pedeRetorno()},
 'cli-os':()=>novaPara(cliDe(cliId)),'cli-zap'(){const c=cliDe(cliId);abreZap(c,`${ola(c)}. `)},async 'cli-apaga'(b){if(!certeza(b,'Toque de novo para apagar'))return;await gravaCli({...cliDe(cliId),apagada:true});history.back()},
 'rel-csv':()=>baixa(new Blob([csvRel()],{type:'text/csv'}),`ordens-${relP}${relT?'-'+norm(relT).replace(/[^a-z0-9]+/g,'-'):''}-${hoje()}.csv`),
 'msg-pad'(){for(const k of ['msgPronto','msgSit','msgOrc'])cfg[k]=PADRAO[k];config();salvaCfg()},
 'a-limpa':()=>$('#quadro').limpa(),
 async 'p-share'(){try{await navigator.share({files:[pdfPronto],title:pdfPronto.name});dlg.close()}catch(e){if(e.name!=='AbortError')baixa(pdfPronto,pdfPronto.name)}},
 'p-baixa':()=>baixa(pdfPronto,pdfPronto.name),'p-zap':b=>abreZap(atual,`${ola(atual)}, segue ${b.dataset.gar?'o termo de garantia da':'a'} sua ordem de serviço ${n4(atual.num)}.`),
 async 'b-go'(){const sem=$('#b-sem').checked,qt=Math.min(100,Math.max(1,parseInt($('#b-qtd').value,10)||1)),ini=Math.max(1,parseInt($('#b-num').value,10)||1),t=acha($('#b-tipo').value);if(!sem){cfg.next=Math.max(prox(),ini+qt);await salvaCfg();$('#b-num').value=cfg.next}await imprime(Array.from({length:qt},(_,i)=>folha(cfg,null,t,sem?0:ini+i)).join(''))},
 'tec-add'(){const n=$('#tec-novo').value.trim();if(!n)return diz('Escreva o nome do técnico');if(cfg.tecnicos.some(x=>norm(x)===norm(n)))return diz('Esse técnico já está cadastrado');cfg.tecnicos=[...cfg.tecnicos,n];config();salvaCfg()},
 't-novo'(){cfg.tipos=[...cfg.tipos,{n:'Novo tipo',ck:['Liga'],ac:['Cabo']}];tipoEd=cfg.tipos.length-1;config();salvaCfg()},
 't-sobe'(){cfg.tipos=[cfg.tipos[tipoEd],...cfg.tipos.filter((_,i)=>i!==tipoEd)];tipoEd=0;config();salvaCfg()},
 't-apaga'(b){if(!certeza(b,'Clique de novo para apagar o tipo'))return;cfg.tipos=cfg.tipos.filter((_,i)=>i!==tipoEd);tipoEd=0;config();salvaCfg()},
 async bkp(){diz('Preparando…');baixa(await pacote(true),`backup-completo-os-${hoje()}.json`);loc.set('backup',Date.now());diz('Backup baixado')},
 async 'pasta-nova'(){try{const h=await showDirectoryPicker({id:'os-backup',mode:'readwrite'});await por('misc',{id:'pasta',h});await tirar('misc','feitos');loc.set('pastaOk',null);loc.set('pastaErro',null);pintaPasta();salvaPasta()}catch(e){if(e.name!=='AbortError')diz('Pasta não escolhida: '+e.message)}},
 async 'pasta-ok'(){if(await permPasta(true)){salvaPasta();mostra()}},
 entrar(){vai('login')},local(){loc.set('local',true);vista='lista';mostra()},
 async sair(b){const n=(await todos('fila')).length;if(!certeza(b,n?`${n} item(ns) ainda não foram para a nuvem e vão se perder. Sair mesmo assim?`:'Clique de novo para sair'))return;await sb.auth.signOut({scope:'local'});sessao=null;await limpaAparelho();await carrega();history.replaceState({v:'lista',n:0},'');vista='login';mostra()},
 nuvem(){if(!sessao){if(vista==='ficha')return fechaFicha();vai('login')}else sincroniza()}};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.v){if(d.v!==vista)vai(d.v)}
 else if(d.lista){filtro=d.f;vai('lista')}
 else if(d.cx){cxP=d.cx;caixa()}
 else if(d.quem!=null){loc.set('quem',d.quem);dlg.close()}
 else if(d.ox!=null){atual.orc.splice(+d.ox,1);if(!atual.orc.length)atual.desc=0;pintaOrc();mudou()}
 else if(d.ap!=null){dlg.close();aprova(!!d.ap,d.ap||'Recusado pelo cliente');refaz();await salva()}
 else if(d.est){if(certeza(b,'Toque de novo para estornar')){const x=atual.pgs.find(x=>x.id===d.est);x.estorno=Date.now();ev(`Estornou ${rs(x.v)} (${x.f})`);refaz();await salva()}}
 else if(d.xmov){if(certeza(b,'Toque de novo')){const m=movs.find(x=>x.id===d.xmov);m.apagada=true;await grava('config',m);caixa()}}
 else if('fecha' in d)dlg.close();
 else if(d.ir){dlg.close();vaiCampo(d.ir)}
 else if(d.aba)vai('config',d.aba);
 else if(d.relt!=null){relT=d.relt;relatorio();scrollTo(0,0)}
 else if(d.relp){relP=d.relp;relatorio();scrollTo(0,0)}
 else if(d.vercli){if(vista==='ficha'&&!await trava())return;cliId=d.vercli;vai('cliente')}
 else if(d.edcli){if(vista==='ficha'&&!await salva())return;editaCli(cliDe(d.edcli),vista==='ficha'?'os':'')}
 else if(d.pega){const c=cliDe(d.pega);if(dlg.open&&dlg.dataset.modo==='junta'){if(certeza(b,`Toque de novo para juntar ${c.nome}`))await juntaCli(d.pega)}else{if(dlg.open)dlg.close();poeCli(c)}}
 else if(d.usaap)usaAp(d.usaap);
 else if(d.abrir){if(dlg.open)dlg.close();if(vista==='ficha'&&!await salva())return;usa(completa(oss.find(x=>x.id===d.abrir)));rapida=false;abaF='resumo';vai('ficha')}
 else if(d.passo){irPasso(+d.passo)}
 else if(d.tipobtn){if(d.tipobtn!==atual.tipo)pedeTipo(d.tipobtn)}
 else if(d.abaf){abaF=d.abaf;if(dlg.open)dlg.close();ficha();scrollTo(0,0)}
 else if(d.st){mudaSt(d.st)}
 else if(d.f){filtro=d.f;busca='';lista()}
 else if(d.ck){const c=atual.check[d.ck]??={};c[d.q]===d.e?delete c[d.q]:c[d.q]=d.e;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(c[d.q]===x.dataset.e)));mudou()}
 else if(d.resto){for(const i of atual.itens)(atual.check[i]??={})[d.resto]??='nt';refaz();mudou()}
 else if(d.assina){if(!await trava())return;if(d.assina==='assEntrada'&&!atual.acOutro&&!Object.values(atual.veio).some(Boolean)){abre('<h2>Falta marcar os acessórios</h2><p>Antes de o cliente assinar, marque o que veio junto ou "Só o aparelho, sem acessório".</p><button data-fecha>Voltar e marcar</button>');return}assinar(d.assina)}
 else if(d.troca!=null){dlg.close();trocaTipo(d.troca)}
 else if(d.tecx){if(certeza(b,'Clique de novo para remover')){cfg.tecnicos=cfg.tecnicos.filter(x=>x!==d.tecx);config();salvaCfg()}}
 else if(d.reabre){if(certeza(b,'Clique de novo: a assinatura atual será removida')){delete atual[d.reabre];const como=d.reabre==='assEntrada'?'Assinatura na entrada':'Assinatura na retirada';if(atual.aprov?.como===como)delete atual.aprov;ev(`${como} removida para correção`);refaz();mudou()}}
 else if(d.xfoto){if(certeza(b,'Remover mesmo?')){const f=await um('fotos',d.xfoto);await grava('foto',{...f,apagada:true});const r1=(await fotosDe(atual.id)).find(x=>x.data);atual.mini=r1?await encolhe(r1.data,150,.7):undefined;minis.delete(atual.id);await tirar('misc','mini-'+atual.id);await salva();pintaFotos()}}
 else if(d.te){tipoEd=+d.te;config()}
 else if(d.volta){const o=oss.find(x=>x.id===d.volta);if(vivas().some(x=>x.num===o.num))return diz(`Já existe outra ordem ${n4(o.num)}. Troque o número dela antes.`);delete o.apagada;await grava('os',o);config()}
 else C[b.id]?.(b)});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='busca-c'){buscaC=t.value.trim();pintaC()}
 else if(t.id==='q-cli')pintaEsc(t.value.trim())
 else if(t.id==='mesmo'){atual.mesmo=t.checked;mudou()}
 else if(t.id==='busca'){busca=t.value.trim();linhas()}
 else if(t.id==='f-tec'){tecF=t.value;lista()}
 else if(t.id==='f-tipo'){tipoF=t.value;lista()}
 else if(t.id==='rel-p'){relP=t.value;relatorio()}
 else if(t.id==='rel-t'){relT=t.value;relatorio()}
 else if(d.od!=null){atual.orc[d.od].d=t.value;mudou()}
 else if(d.ov!=null){atual.orc[d.ov].v=cent(t.value);somaOrc();mudou()}
 else if(d.ot!=null){atual.orc[d.ot].t=t.value;mudou()}
 else if(t.id==='o-desc'){atual.desc=Math.min(cent(t.value),bruto(atual));somaOrc();mudou()}
 else if(t.id==='e-status'){const dv=t.value!=='Entregue';document.querySelectorAll('.so-e').forEach(x=>x.hidden=dv);document.querySelectorAll('.so-d').forEach(x=>x.hidden=!dv);$('#e-rec').value=dv?$('#e-taxa').value:saldo(atual)>0?reais(saldo(atual)):''}
 else if(t.id==='quem')loc.set('quem',t.value)
 else if(t.id==='letra'){loc.set('letra',t.checked);letra()}
 else if(t.id==='b-dias')loc.set('dias',+t.value);
 else if(d.k){cfg[d.k]=['next','prazo','garPad','valOrc'].includes(d.k)?(parseInt(t.value,10)||(d.k==='garPad'&&t.value!==''?0:'')):t.value;salvaCfg()}
 else if(d.lst){cfg[d.lst]=[...new Set(t.value.split('\n').map(x=>x.trim()).filter(Boolean))];salvaCfg()}
 else if(d.obr){const l=new Set(cfg.obrig||[]);t.checked?l.add(d.obr):l.delete(d.obr);cfg.obrig=[...l];salvaCfg()}
 else if(d.t){const x=cfg.tipos=structuredClone(cfg.tipos),v=t.value.split('\n').map(s=>s.trim()).filter(Boolean);if(d.t==='n'){if(!t.value.trim()||x.some((y,i)=>i!==tipoEd&&y.n===t.value.trim()))return diz('Use um nome que ainda não exista');x[tipoEd].n=t.value.trim();$(`[data-te="${tipoEd}"]`).textContent=t.value.trim()}
  else{const m=d.t==='ck'?12:8;x[tipoEd][d.t]=[...new Set(v)].slice(0,m);if(v.length>m){salvaCfg().then(()=>diz(`Salvo só até ${m} linhas, o que cabe na folha`));return}}salvaCfg()}
 else if(d.g){atual[d.g][d.i]=t.checked;if(d.g==='veio'&&t.checked){for(const e2 of document.querySelectorAll('[data-g=veio]'))if((d.i==='nenhum')!==(e2.dataset.i==='nenhum')){e2.checked=false;atual.veio[e2.dataset.i]=false}if(d.i==='nenhum'&&atual.acOutro){atual.acOutro='';$('#c-acOutro').value=''}}mudou()}
 else if(d.p==='tipo')pedeTipo(t.value);
 else if(d.p){atual[d.p]=t.value;if(['nome','fone'].includes(d.p))pintaCliente();if(d.p==='cob')pintaOrc();
  if(d.p==='num')atual.numAuto=false;if(d.p==='tecnico')loc.set('tec',t.value);if(d.p==='acOutro'&&t.value.trim()&&atual.veio.nenhum){atual.veio.nenhum=false;$('[data-i=nenhum]').checked=false}
  if(d.p==='status'){if(t.value==='Pronto')atual.prontoEm??=Date.now();if(FIM.includes(t.value)){atual.senha='';if(!atual.saida)atual.saida=hoje();refaz()}}mudou()}});
document.addEventListener('input',e=>{const t=e.target;if(['c-fone','z-fone','n-fone'].includes(t.id)){const m=mascara(t.value);if(m!==t.value)t.value=m}},true);
document.addEventListener('toggle',e=>{const k=e.target.dataset?.sub;if(k)e.target.open?abertos.add(k):abertos.delete(k)},true);
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='c-fone'&&atual){t.value=atual.fone=mostraFone(t.value);mudou()}if(t.id==='c-retorno'&&atual){const n=parseInt(t.value,10),x=vivas().find(o=>o.num===n&&o.id!==atual.id);if(x){Object.assign(atual,{retId:x.id,retorno:n4(n),cob:COBRE[0]});refaz();mudou();if(x.cli&&atual.cli&&x.cli!==atual.cli)avisa(`Atenção: a ordem ${n4(n)} é de ${x.nome}`)}else if(n)avisa(`Não existe a ordem ${n4(n)}`)}if((t.dataset.ov!=null||t.id==='o-desc')&&atual){const v=t.id==='o-desc'?atual.desc:atual.orc[t.dataset.ov].v;t.value=v?reais(v):''}
 if(t.id==='rest'&&t.files.length)restaura([...t.files]);
 else if(t.dataset.foto){const q=t.dataset.foto,os=atual.id,l=[...t.files];t.value='';if(!temAlgo(atual)){scrollTo(0,0);return diz('Preencha o nome do cliente antes das fotos')}if(!await salva())return;
  try{for(const a of l){const data=await reduz(a);await grava('foto',{id:uid(),os,quando:q,criado:Date.now(),data});if(atual?.id===os&&!atual.mini){atual.mini=await encolhe(data,150,.7);await salva()}}diz('Foto salva');agendaPasta()}catch(x){diz('Foto não salva: '+x.message)}pintaFotos()}});
addEventListener('beforeunload',e=>{if(timer){salva();e.preventDefault()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(timer)salva()}else sincroniza()});
addEventListener('online',()=>sincroniza());addEventListener('offline',()=>avisaEstado());
setInterval(()=>{if(!document.hidden)sincroniza()},3e4);

/* ===== Início ===== */
async function carrega(){oss=(await todos('os')).map(completa);cfg={...structuredClone(PADRAO),...await um('cfg','config')};const reg=await todos('cfg');movs=reg.filter(m=>m.id.startsWith('cx-'));clis=reg.filter(m=>m.id.startsWith('cl-'))}
/* Coloca o tipo Impressora nas configurações já salvas, uma vez só, depois de receber a nuvem */
async function migraCfg(){if(cfg.impOk||!(await um('cfg','config')))return;if(!cfg.tipos.some(t=>t.n==='Impressora')){const i=cfg.tipos.findIndex(t=>t.n==='Outro'),x=TIPOS.find(t=>t.n==='Impressora');cfg.tipos=[...cfg.tipos];cfg.tipos.splice(i<0?cfg.tipos.length:i,0,structuredClone(x))}cfg.impOk=true;await salvaCfg()}
aposSync=async()=>{await migraClientes();await migraCfg()};
aoMudarEstado=t=>{const e=$('#nuvem');e.textContent=t;e.dataset.e=t==='Sincronizado'?'ok':/Sincronizando|a enviar/.test(t)&&!/Sem/.test(t)?'indo':'ruim'};
aoReceber=async l=>{await carrega();if(vista==='lista')lista();else if(vista==='ficha'&&!timer&&!dlg.open&&l.some(x=>x.id===atual?.id||x.dados?.os===atual?.id)){const o=oss.find(x=>x.id===atual.id);if(o&&!o.apagada&&!document.activeElement?.matches?.('input,textarea')){usa(completa(o));refaz()}}else if(['caixa','clientes','cliente','relatorio'].includes(vista)&&!dlg.open&&!document.activeElement?.matches?.('input'))mostra();
 if(vista==='ficha'&&atual?.numAuto&&!dlg.open&&vivas().some(x=>x.id!==atual.id&&x.num===+atual.num)){if(temAlgo(atual))salva();else{atual.num=prox();$('#numt').textContent=n4(atual.num)}}agendaPasta()};
(async()=>{try{idb=await abreBanco()}catch{app.innerHTML='<p class="note bad">Este navegador não deixou gravar dados. Saia da aba anônima e abra no Chrome, Edge ou Safari.</p>';return}
 navigator.storage?.persist?.().catch(()=>{});await carrega();for(const m of await todos('misc'))if(m.id.startsWith('mini-'))minis.set(m.id.slice(5),m.m);history.replaceState({v:'lista',n:0},'');mostra();avisaEstado();if(!loc.get('conta')&&loc.get('local')){migraClientes();migraCfg()}if(podeEntrar()&&!quem()&&cfg.tecnicos.length)perguntaQuem();
 if('serviceWorker' in navigator&&location.protocol.startsWith('http')){const tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!tinha)return;if(vista==='lista'&&!dlg.open&&!busca)location.reload();else $('#recarrega').hidden=false});navigator.serviceWorker.register('sw.js').then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(()=>{})}
 sb.auth.onAuthStateChange((ev,s)=>{sessao=s;setTimeout(()=>s?sincroniza():avisaEstado(),0)});
 addEventListener('pointerup',()=>setTimeout(autoBaixa,1500),{once:true});agendaPasta(8000)})();
