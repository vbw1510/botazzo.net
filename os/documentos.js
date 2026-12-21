/* Documentos: folha A4 de duas vias (impressão) e PDF para WhatsApp e backup */
const SINAIS=['Riscos','Trinca / quebrado','Amassado / queda','Líquido / oxidação','Já foi aberto','Falta peça'];
const NOMES={ok:'OK',def:'Defeito',nt:'Não testado'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n4=n=>String(n).padStart(4,'0');
const br=s=>s?String(s).split('-').reverse().join('/'):'';
const quando=ms=>ms?new Date(ms).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'';
const tipoTxt=o=>o.tipo==='Outro'&&String(o.tipoOutro||'').trim()?'Outro: '+o.tipoOutro.trim():o.tipo;
const termos=cfg=>cfg.termos.replace(/vale por \d+ dias/g,'vale por {validade} dias').replaceAll('{validade}',cfg.valOrc||10).split('\n').filter(x=>cent(cfg.taxa)||!x.includes('{taxa}')).join('\n').replaceAll('{prazo}',cfg.prazo||120).replaceAll('{taxa}',reais(cent(cfg.taxa))).split('\n').map(x=>x.trim()).filter(Boolean);

function folha(cfg,o,t,num){
 const f=(l,v,x=1)=>`<div class="f" style="flex:${x}"><i>${l}</i><u>${esc(v)}</u></div>`;
 const q=(on,s)=>`<span class="bx"><span class="q">${on?'X':''}</span>${esc(s)}</span>`;
 const cx=(l,v,h)=>`<div class="tx" style="height:${h}mm"><i>${l}</i><b>${esc(v)}</b></div>`;
 const b=!o;o=o||{};const no=num?n4(num):'________',dt=b?'____/____/______':br(o.data);
 const itens=(b?[...t.ck,'','']:[...t.ck]).slice(0,12),acs=t.ac.slice(0,8),met=Math.ceil(itens.length/2);
 const tab=l=>`<table><tr><th>Item</th><th colspan="3">Entrada</th><th colspan="3">Saída</th></tr>${l.map(i=>`<tr><td>${esc(i)}</td>${['e','s'].map(k=>['ok','def','nt'].map((s,n)=>`<td><span class="q" style="margin-right:.6mm">${o.check?.[i]?.[k]===s?'X':''}</span>${['OK','D','N/T'][n]}</td>`).join('')).join('')}</tr>`).join('')}</table>`;
 const ac=g=>acs.map(i=>q(o[g]?.[i],i)).join('');
 const ap=b?(t.n==='Outro'?'':t.n+': '):[o.tipo==='Outro'?(o.tipoOutro||''):o.tipo,nomeAp(o)].filter(Boolean).join(': ');
 const outro=o.acOutro?esc(o.acOutro):b?'<span class="bx">Outro: ______________________</span>':'';
 const sinais=SINAIS.map(i=>q(o.sinais?.[i],i)).join(''),estado=[o.semTeste?'Recebido sem testar.':'',o.estado].filter(Boolean).join(' ');
 const gar=b?'90 dias':(o.garantia??'')===''?'':o.garantia+' dias';
 const img=a=>a&&/^data:image\/png/.test(a.img)?`<img src="${esc(a.img)}" alt="">`:'';
 return `<div class="a4"><div class="v1">
 <div class="hd"><div><img class="lg" src="${LOGO}" alt="${esc(cfg.nome)}"><br>Ordem de serviço, via da loja</div><div><span class="num">Nº ${no}</span><br>Entrada: ${dt}</div></div>
 <div class="ln">${f('Cliente',o.nome,2)}${f('Telefone',o.fone)}</div>
 <div class="ln">${f('Endereço',o.end,2)}${f('CPF/RG',o.doc)}</div>
 <div class="ln">${f('Aparelho, marca, modelo e cor',ap)}</div>
 <div class="ln">${f('Nº de série / IMEI',o.serie,1.5)}${f('Senha',o.senha)}${f('Técnico',o.tecnico)}</div>
 <div class="ln">${f('Serviço combinado',b?'':o.orc.map(i=>i.d).filter(Boolean).join(', '),2)}${f('Valor R$',b?'':o.valor||'a definir')}${f('Previsão',b?'':br(o.prev))}</div>
 ${cx('Defeito relatado:',o.defeito,10)}
 <div style="margin-top:1.4mm"><b>Veio junto:</b> ${ac('veio')}${q(o.veio?.nenhum,'Só o aparelho')}${outro}</div>
 <div class="cols">${tab(itens.slice(0,met))}${tab(itens.slice(met))}</div>
 <p style="margin-top:.4mm">D = defeito. N/T = não testado.${b?' &nbsp; '+q(false,'Recebido sem testar'):''}</p>
 <div style="margin-top:.8mm"><b>Sinais na entrada:</b> ${sinais}</div>
 ${cx('Detalhes do estado:',estado,9)}
 <p>Li as condições da via do cliente, confirmo os dados, o estado e os acessórios acima, autorizo a análise técnica e aprovo o valor escrito acima. Sem valor, aguardo o orçamento.</p>
 <div class="sig" style="margin-top:0"><div>${img(o.assEntrada)}Assinatura do cliente na entrada</div><div>Recebido por</div></div>
 <div class="out"><b>Saída</b> &nbsp; Devolvido: ${ac('voltou')}</div>
 <div class="ln">${f('Serviço feito',o.servico)}</div>
 <div class="ln">${f('Valor R$',o.valor)}${f('Garantia',gar)}${f('Data',br(o.saida))}</div>
 <p>Retirei o aparelho e os acessórios e conferi o checklist de saída.</p>
 <div class="sig"><div>${img(o.assSaida)}Assinatura do cliente na retirada</div></div></div>
 <div class="cut"><span>corte aqui</span></div>
 <div class="v2">
 <div class="hd"><div><img class="lg" src="${LOGO}" alt="${esc(cfg.nome)}"><br>${esc(cfg.ramo)}<br>${esc([cfg.end,cfg.fone&&'WhatsApp '+cfg.fone].filter(Boolean).join(' | '))}<br>${esc([cfg.email,cfg.site].filter(Boolean).join(' | '))}</div><div>Via do cliente<br><span class="num">Nº ${no}</span><br>Entrada: ${dt}</div></div>
 <div class="ln">${f('Cliente',o.nome)}${f('Aparelho',ap,1.3)}</div>
 <div class="ln">${f('Defeito',o.defeito,2)}${f('Valor R$',b?'':o.valor||'a definir')}</div>
 <div style="margin-top:1.4mm"><b>Veio junto:</b> ${ac('veio')}${q(o.veio?.nenhum,'Só o aparelho')}${outro}</div>
 <div style="margin-top:1mm"><b>Sinais na entrada:</b> ${sinais}</div>
 ${cx('Detalhes do estado:',estado,9)}
 <ol class="${termos(cfg).length>7?'mi':''}">${termos(cfg).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 <div class="ln">${f('Serviço feito',o.servico,2.4)}${f('Total R$',o.valor,.8)}${f('Garantia',gar,.9)}${f('Saída',br(o.saida),.8)}</div>
 <div class="sig"><div>Responsável pela ${esc(cfg.nome)}</div></div></div></div>`}

/* ---------- PDFs para o cliente ---------- */
const AZUL=[0,85,255],TINTA=[18,24,34],CINZA=[92,102,116],CLARO=[238,243,255],LINHA=[205,213,226];
const limpo=s=>String(s??'').replace(/[–—]/g,'-').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[^\x09\x0a\x20-\xff]/g,'').trim();
const somaDias=(iso,n)=>{const [a,m,d]=iso.split('-').map(Number),x=new Date(a,m-1,d+n);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
const nomeAp=o=>[o.marca,o.modelo,o.cor].filter(Boolean).join(' ');
/* k encolhe letras e espaços quando a ordem tem muito texto, para caber em duas páginas */
function papel(cfg,titulo,num,linhas,k=1){
 const d=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),L=14,W=182,FIM=280,p={d,L,W,FIM,k,y:0},m=v=>v*k;
 const fonte=(t,b,c)=>d.setFont('helvetica',b?'bold':'normal').setFontSize(t*k).setTextColor(...c);
 const alt=t=>t*k*.43;p.alt=alt;p.m=m;
 p.parte=(s,w,t,b=0)=>{fonte(t,b,TINTA);return d.splitTextToSize(limpo(s)||'-',w)};
 p.txt=(s,{t=10,b=0,c=TINTA,x=L,y=null,w=W,al='left'}={})=>{const l=p.parte(s,w,t,b);fonte(t,b,c);let yy=y??p.y;for(const q of l){if(y==null&&yy+alt(t)>FIM){p.nova();yy=p.y;fonte(t,b,c)}d.text(q,x,yy+alt(t)*.8,{align:al});yy+=alt(t)}if(y==null)p.y=yy;return yy};
 p.nova=()=>{d.addPage();p.y=12};p.cabe=h=>{if(p.y+h>FIM)p.nova()};
 p.titulo=s=>{p.cabe(m(20));p.y+=m(4.6);d.setFillColor(...AZUL).rect(L,p.y,1.4,m(5),'F');p.txt(s,{t:12,b:1,x:L+4,y:p.y+m(.2)});p.y+=m(7.4)};
 /* Campos com rótulo em cima e valor embaixo. Com "sempre", campo vazio sai como "Não informado" */
 p.campos=(l,sempre)=>{if(!sempre)l=l.filter(c=>c[1]);if(!l.length)return;const g=3,tot=l.reduce((a,c)=>a+(c[2]||1),0),un=(W-g*(l.length-1))/tot,hs=l.map(c=>p.parte(c[1]||'x',un*(c[2]||1)-6,10,1).length),h=m(7.4)+Math.max(...hs)*alt(10);p.cabe(h+m(2.4));let x=L;
  for(const c of l){const w=un*(c[2]||1),tem=!!limpo(c[1]);d.setDrawColor(...LINHA).setLineWidth(.25).roundedRect(x,p.y,w,h,1.4,1.4,'S');p.txt(c[0],{t:8,c:CINZA,x:x+3,y:p.y+m(1.5),w:w-6});p.txt(tem?c[1]:'Não informado',{t:tem?10:9,b:tem,c:tem?TINTA:CINZA,x:x+3,y:p.y+m(5.1),w:w-6});x+=w+g}p.y+=h+m(2.4)};
 p.destaque=(rot,s)=>{const l=p.parte(s,W-8,10.5,1),h=m(8)+l.length*alt(10.5);p.cabe(h+m(2.4));d.setFillColor(...CLARO).roundedRect(L,p.y,W,h,1.4,1.4,'F');p.txt(rot,{t:8,c:CINZA,x:L+4,y:p.y+m(1.8)});p.txt(s,{t:10.5,b:1,x:L+4,y:p.y+m(5.4),w:W-8});p.y+=h+m(2.4)};
 /* Etiquetas: cheia com "visto" ou contornada com "x" */
 p.etiquetas=(rot,l,sim)=>{if(!l.length)return;const X=L+32;p.cabe(m(8.4));p.txt(rot,{t:9.5,c:CINZA,y:p.y+m(1.4),w:32});let x=X;
  for(const s of l){const v=limpo(s);fonte(9.2,sim,TINTA);const w=Math.min(W-32,d.getTextWidth(v)+m(11));if(x+w>L+W){x=X;p.y+=m(7.6);p.cabe(m(8.4))}const h=m(6.2);
   if(sim)d.setFillColor(...CLARO).setDrawColor(...AZUL).setLineWidth(.3).roundedRect(x,p.y,w,h,h/2,h/2,'FD');else d.setDrawColor(...LINHA).setLineWidth(.3).roundedRect(x,p.y,w,h,h/2,h/2,'S');
   const A=(a,b,c,e)=>d.line(x+m(a),p.y+m(b),x+m(c),p.y+m(e));d.setLineWidth(.55).setDrawColor(...(sim?AZUL:CINZA));if(sim){A(3,3.3,4.1,4.3);A(4.1,4.3,6.2,2)}else{A(3.4,2.1,5.4,4.1);A(5.4,2.1,3.4,4.1)}
   d.setLineWidth(.2);p.txt(v,{t:9.2,b:sim,c:sim?TINTA:CINZA,x:x+m(7.4),y:p.y+m(1.4),w:W});x+=w+2}p.y+=m(8.2)};
 p.assina=(a,rot,nome,x,w)=>{const y=p.y;if(a?.img&&/^data:image\/png/.test(a.img)){const q=d.getImageProperties(a.img),e=Math.min((w-6)/q.width,15/q.height);d.addImage(a.img,'PNG',x+(w-q.width*e)/2,y+16-q.height*e,q.width*e,q.height*e)}
  d.setDrawColor(...TINTA).setLineWidth(.25).line(x,y+17,x+w,y+17);p.txt(a?.nome||nome||'',{t:9.5,b:1,x:x+w/2,y:y+18.2,w,al:'center'});p.txt(rot+(a?.em?', '+quando(a.em):''),{t:8.5,c:CINZA,x:x+w/2,y:y+22.6,w,al:'center'})};
 p.lista=(l,t=8.8)=>l.forEach((s,i)=>{const n=p.parte(s,W-9,t).length;p.cabe(n*alt(t)+m(1));p.txt(i+1+'.',{t,b:1,c:AZUL,y:p.y});p.txt(s,{t,x:L+6,y:p.y,w:W-9});p.y+=n*alt(t)+m(1)});
 p.fim=()=>{const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setDrawColor(...LINHA).setLineWidth(.25).line(L,285,L+W,285);p.txt([cfg.nome,cfg.fone&&'WhatsApp '+cfg.fone,cfg.site].filter(Boolean).join('  |  '),{t:8.5/k,c:CINZA,y:287});p.txt(`${titulo} Nº ${n4(num)}  |  página ${i} de ${n}`,{t:8.5/k,c:CINZA,x:L+W,y:287,al:'right'})}return d.output('blob')};
 /* Cabeçalho (tamanho fixo) */
 const T=(s,o)=>p.txt(s,{...o,t:o.t/k});
 d.setFillColor(...AZUL).rect(0,0,210,3,'F');d.addImage(LOGO,'PNG',L-1,7,60,60*318/1046);
 T(titulo,{t:11.5,b:1,x:L+W,y:7.5,w:110,al:'right'});T('Nº '+n4(num),{t:21,b:1,c:AZUL,x:L+W,y:12.6,w:100,al:'right'});T(linhas,{t:9.2,x:L+W,y:22.6,w:110,al:'right'});
 T([cfg.ramo,cfg.end].filter(Boolean).join('  |  '),{t:8.8,c:CINZA,y:28});T([cfg.fone&&'WhatsApp '+cfg.fone,cfg.email,cfg.site].filter(Boolean).join('  |  '),{t:8.8,c:CINZA,y:32});
 d.setDrawColor(...AZUL).setLineWidth(.6).line(L,37,L+W,37);p.y=37;return p}

/* Ordem de serviço em até 2 páginas: dados, condições, fotos e, por último, assinatura.
   Nunca inclui a senha do aparelho nem as anotações internas. */
const DECL={entrada:'Li as condições do serviço, confirmo os dados, o estado do aparelho e os acessórios descritos nesta ordem, e autorizo a análise técnica.',saida:'Recebi o aparelho e os acessórios e conferi o estado na saída.'};
const declEntrada=o=>`Li as condições do serviço, confirmo os dados, o estado do aparelho e os acessórios descritos nesta ordem, e autorizo a análise técnica.${o.semTeste?' O aparelho foi recebido sem testar.':''} ${total(o)?`Aprovo o serviço e o valor de ${rs(total(o))} descritos nesta ordem.`:semCusto(o)?`O conserto é sem custo, pela garantia da ordem Nº ${o.retorno}.`:o.retId?`É retorno de garantia da ordem Nº ${o.retorno}. Se a análise mostrar que não está coberto, o valor será informado em orçamento, e o conserto só começa com a minha aprovação.`:'O valor será informado em orçamento, e o conserto só começa com a minha aprovação.'}`;
/* Serviços, peças, total, aprovação e pagamentos */
function quadroValor(p,o,garantia){const {d,L,W,m}=p;
 if(!total(o)){p.destaque('Valor do serviço',o.status==='Devolvido sem conserto'?'Sem cobrança':semCusto(o)?`Sem custo. Coberto pela garantia da ordem Nº ${o.retorno}.`:o.retId?'Em análise pela garantia. Se não estiver coberto, o orçamento será enviado para aprovação antes do conserto.':'A definir. O orçamento será enviado para aprovação antes do conserto.');if(!recebido(o))return p.campos([['Previsão de entrega',br(o.prev)]])}
 else{const X=L+W-3,lin=(a,b,c,o2={})=>{const l=p.parte(b,W-70,9.6,o2.b).length,h=m(2.6)+l*p.alt(9.6);p.cabe(h+m(1));p.txt(a,{t:9,c:CINZA,x:L+3,y:p.y+m(1.1),w:24});p.txt(b,{t:9.6,b:o2.b,x:L+27,y:p.y+m(1),w:W-70});p.txt(c,{t:9.6,b:1,x:X,y:p.y+m(1),w:40,al:'right'});p.y+=h;d.setDrawColor(...LINHA).setLineWidth(.2).line(L,p.y,L+W,p.y)};
  for(const i of o.orc)lin(i.t,i.d||'Sem descrição',rs(i.v||0));if(o.desc)lin('Desconto','',rs(-o.desc));
  p.cabe(m(9));d.setFillColor(...CLARO).rect(L,p.y,W,m(7.4),'F');p.txt('Total',{t:11,b:1,x:L+3,y:p.y+m(1.8)});p.txt(rs(total(o)),{t:12,b:1,c:AZUL,x:X,y:p.y+m(1.6),w:60,al:'right'});p.y+=m(10)}
 const pg=pagos(o).map(x=>`${rs(x.v)} em ${x.f}, ${quando(x.em)}`).join('; ');
 if(garantia)return p.campos([['Pagamento',situPg(o)+(pg?` (${formasDe(o)})`:'')]]);
 p.campos([['Aprovação do cliente',total(o)?situOrc(o)+(aprovado(o)?`, ${o.aprov.como.toLowerCase()}, ${quando(o.aprov.em)}`:''):'',1.5],['Pagamento',situPg(o),1.2],['Previsão de entrega',br(o.prev)]]);if(pg)p.campos([['Pagamentos recebidos',pg]])}
function pdfOS(cfg,o,fotos){let p,bom;for(const k of [1,.95,.9,.86,.8,.74,.68]){p=montaOS(cfg,o,fotos,k);if(p.ok){bom??=p;if(p.inteira)return p.fim()}if(bom&&k<=.86)return bom.fim()}return p.fim()}
function montaOS(cfg,o,fotos,k){
 const saiu=!!(o.saida||o.assSaida),p=papel(cfg,(saiu?'Ordem de serviço, entrada e saída':'Ordem de serviço de entrada'),o.num,`Entrada: ${br(o.data)}  |  Situação: ${o.status||'Recebido'}`,k),{d,L,W,m}=p;
 p.y+=m(2.6);p.txt(saiu?'Registro da entrada e da saída do aparelho. A garantia é dada em termo próprio.':'Comprovante de entrada do aparelho para análise. Este documento não é termo de garantia.',{t:9,c:CINZA});
 p.titulo('Cliente');p.campos([['Nome',o.nome,1.5],['Telefone',o.fone],['CPF ou RG',o.doc]],1);p.campos([['Endereço',o.end,1.6],['E-mail',o.email]],1);
 p.titulo('Aparelho');p.campos([['Tipo',tipoTxt(o)],['Marca',o.marca,1.2],['Modelo',o.modelo,1.3],['Cor',o.cor]],1);p.campos([['Nº de série / IMEI',o.serie,1.3],['Técnico responsável',o.tecnico]],1);p.campos([['Como foi recebido',o.local],['Dados do aparelho',o.dados],...(o.retId?[]:[['Retorno de garantia da ordem',o.retorno]])]);if(o.retId){const x=originalDe(o);p.campos([['Retorno de garantia','Ordem Nº '+o.retorno],['Serviço anterior',x?.servico,1.6],['Coberto pela garantia',o.cob||'Em análise',1.2]])}
 p.destaque('Problema relatado pelo cliente',o.defeito||'Não informado');
 p.titulo('Como o aparelho chegou');
 if(o.semTeste){p.txt('Recebido sem testar: o problema acima é o relato do cliente e ainda será verificado na análise.',{t:9.5,b:1});p.y+=m(2)}
 const veio=[...o.acs.filter(i=>o.veio?.[i]),...(o.acOutro?[o.acOutro]:[])],so=!veio.length&&o.veio?.nenhum,sn=SINAIS.filter(i=>o.sinais?.[i]);
 p.etiquetas('Veio junto',so?['Só o aparelho, sem acessório']:veio.length?veio:['Não informado'],so||veio.length?1:0);if(so||veio.length)p.etiquetas('Não veio',o.acs.filter(i=>!o.veio?.[i]),0);
 p.etiquetas('Sinais de uso',sn.length?sn:['Nenhum marcado'],sn.length?1:0);p.campos([['Detalhes do estado',o.estado]],1);
 const sai=o.itens.some(i=>o.check?.[i]?.s),ck=o.itens.filter(i=>o.check?.[i]?.e||o.check?.[i]?.s);
 p.titulo(sai?'Checklist: entrada e saída':'Checklist de entrada');
 if(!ck.length)p.txt('Não preenchido na entrada.',{t:9.5,c:CINZA});
 const COR={ok:[23,120,62],def:[190,36,28],nt:CINZA},cw=(W-8)/2;
 for(let i=0;i<ck.length;i+=2){p.cabe(m(6));ck.slice(i,i+2).forEach((it,j)=>{const x=L+j*(cw+8),c=o.check[it],v=(q,xx)=>p.txt(NOMES[c[q]]||'-',{t:8.8,b:1,c:COR[c[q]]||CINZA,x:xx,y:p.y,w:30,al:'right'});p.txt(it,{t:9.2,x,y:p.y,w:cw-44});if(sai)v('e',x+cw-23);v(sai?'s':'e',x+cw);d.setDrawColor(...LINHA).setLineWidth(.2).line(x,p.y+m(4.7),x+cw,p.y+m(4.7))});p.y+=m(5.7)}
 if(sai)p.txt('Em cada item: primeiro como entrou, depois como saiu.',{t:8.3,c:CINZA});
 if(o.laudo)p.destaque('Diagnóstico do técnico',o.laudo);
 p.titulo(total(o)?'Serviço e valor':'Valor');quadroValor(p,o);
 if(o.servico||saiu){p.titulo('Entrega');p.destaque('Serviço feito e peças trocadas',o.servico||'Não informado');p.campos([['Garantia',o.garantia&&o.garantia+' dias'],['Data de saída',br(o.saida)]],1);p.etiquetas('Devolvido',o.acs.filter(i=>o.voltou?.[i]),1)}
 /* Última página: condições, fotos e assinatura no rodapé */
 p.inteira=d.getNumberOfPages()===1;if(p.inteira)p.nova();
 const cond=o.assEntrada?.cond||termos(cfg);p.titulo('Condições do serviço');p.lista(cond,9);
 /* Assinatura antiga, feita sem ler as condições na tela, mantém a frase que foi mostrada na época */
 const frase=o.assEntrada?.decl?o.assEntrada.decl:o.assEntrada&&!o.assEntrada.cond?'Confirmo os dados, o estado do aparelho e os acessórios marcados nesta ordem, e autorizo a análise técnica.':o.assEntrada?DECL.entrada:declEntrada(o);
 const decl=(o.assSaida?'Na entrada: ':'')+frase+(o.aprov?.img?` No orçamento: ${o.aprov.decl}`:'')+(o.assSaida?' Na retirada: '+(o.assSaida.decl||DECL.saida):'')+(o.corr?` Dados do cliente corrigidos no cadastro em ${quando(o.corr)}; as assinaturas são as originais.`:''),ha=m(14)+p.parte(decl,W,9).length*p.alt(9)+30;
 const todas=fotos.filter(f=>/^data:image\/jpeg/.test(f.data||'')),fs=todas.slice(0,12);let ok=true;
 if(fs.length){p.titulo('Fotos do aparelho');const H=p.FIM-ha-p.y-(todas.length>12?5:0);let melhor={v:0};
  for(let n=2;n<=6;n++){const li=Math.ceil(fs.length/n),w=(W-3*(n-1))/n,h=Math.min(86,H/li-5.5),v=Math.min(w/.75,h);if(v>melhor.v+.5)melhor={v,n,w,h}}
  ok=melhor.v>=34;if(ok||k<.7){if(!ok){p.nova();melhor={n:4,w:(W-9)/4,h:54}}const {n,w,h}=melhor;
   for(let i=0;i<fs.length;i+=n){fs.slice(i,i+n).forEach((f,j)=>{const x=L+j*(w+3),q=d.getImageProperties(f.data),e=Math.min((w-2)/q.width,(h-2)/q.height);d.setFillColor(246,248,252).roundedRect(x,p.y,w,h,1.4,1.4,'F');d.addImage(f.data,'JPEG',x+(w-q.width*e)/2,p.y+(h-q.height*e)/2,q.width*e,q.height*e);p.txt(`${f.quando==='entrada'?'Entrada':'Saída'}, ${quando(f.criado)}`,{t:n>4?6.6:8,c:CINZA,x:x+w/2,y:p.y+h+.8,w:w+3,al:'center'})});p.y+=h+5.5}
   if(todas.length>12)p.txt(`Mais ${todas.length-12} foto(s) guardada(s) com a loja.`,{t:8.5,c:CINZA})}}
 if(p.y+ha>p.FIM+.5){ok=false;p.nova()}
 p.y=Math.min(Math.max(p.y,p.FIM-ha-(fs.length?0:40)),p.FIM-ha);p.titulo(o.assSaida?'Assinaturas':'Assinatura');p.txt(decl,{t:9});p.y+=2;
 const as=[[o.assEntrada,o.assEntrada?'Cliente, na entrada':'Assinatura do cliente'],...(o.aprov?.img?[[o.aprov,'Cliente, no orçamento']]:[]),...(o.assSaida?[[o.assSaida,'Cliente, na retirada']]:[])],lw=as.length>2?56:84;as.forEach(([a,t],i)=>p.assina(a,t,o.nome,L+i*(lw+(as.length>2?7:14)),lw));
 p.ok=ok&&d.getNumberOfPages()<=2;return p}

/* Termo de garantia: só quando há serviço, data de saída e prazo */
const faltaGarantia=o=>[!o.nome&&'nome do cliente',!o.servico&&'serviço feito',!o.saida&&'data de saída',!(parseInt(o.garantia,10)>0)&&'dias de garantia'].filter(Boolean);
function pdfGarantia(cfg,o){let p;for(const k of [1,.93,.86,.8]){p=montaGarantia(cfg,o,k);if(p.d.getNumberOfPages()===1)break}return p.fim()}
function montaGarantia(cfg,o,k){
 const dias=parseInt(o.garantia,10),ate=somaDias(o.saida,dias),p=papel(cfg,'Termo de garantia',o.num,`Referente à ordem de serviço Nº ${n4(o.num)}`,k),{d,L,W}=p;
 p.y+=6;d.setFillColor(...AZUL).roundedRect(L,p.y,W,27,2.5,2.5,'F');p.txt('Garantia do serviço',{t:10,c:[255,255,255],x:L+8,y:p.y+5});p.txt(`${dias} dias`,{t:25,b:1,c:[255,255,255],x:L+8,y:p.y+11});p.txt('Válida até',{t:10,c:[255,255,255],x:L+W-8,y:p.y+5,al:'right'});p.txt(br(ate),{t:25,b:1,c:[255,255,255],x:L+W-8,y:p.y+11,al:'right'});p.y+=28;
 p.titulo('Cliente e aparelho');p.campos([['Cliente',o.nome,1.4],['Telefone',o.fone]]);p.campos([['Aparelho',tipoTxt(o)],['Marca, modelo e cor',nomeAp(o),1.6],['Nº de série / IMEI',o.serie,1.2]]);
 p.titulo('Serviço garantido');p.destaque('Serviço feito e peças trocadas',o.servico);p.campos([['Data de entrega',br(o.saida)],['Técnico',o.tecnico],['Ordem de serviço','Nº '+n4(o.num)]]);if(total(o)){p.titulo('Valor');quadroValor(p,o,true)}
 p.titulo('Condições da garantia');p.lista(String(cfg.tgarantia).replaceAll('{dias}',dias).replaceAll('{fone}',cfg.fone).split('\n').map(x=>x.trim()).filter(Boolean),9.6);
 p.cabe(38);p.y+=8;if(o.assSaida)p.assina(o.assSaida,'Cliente, na retirada',o.nome,L,84);p.assina(null,'Responsável pelo serviço',o.tecnico||cfg.nome,L+98,84);p.y+=28;return p}
const nomeGarantia=o=>nomePdf(o).replace(/^OS-/,'GARANTIA-');
const nomePdf=o=>`OS-${n4(o.num)}-${String(o.nome||'sem nome').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)}.pdf`;
