/* Documentos: folha A4 de duas vias (impressão) e PDF para WhatsApp e backup */
const SINAIS=['Riscos','Trinca / quebrado','Amassado / queda','Líquido / oxidação','Já foi aberto','Falta peça'];
const NOMES={ok:'OK',def:'Defeito',nt:'Não testado'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n4=n=>String(n).padStart(4,'0');
const br=s=>s?String(s).split('-').reverse().join('/'):'';
const quando=ms=>ms?new Date(ms).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'';
const termos=cfg=>cfg.termos.replaceAll('{prazo}',cfg.prazo||120).split('\n').map(x=>x.trim()).filter(Boolean);

function folha(cfg,o,t,num){
 const f=(l,v,x=1)=>`<div class="f" style="flex:${x}"><i>${l}</i><u>${esc(v)}</u></div>`;
 const q=(on,s)=>`<span class="bx"><span class="q">${on?'X':''}</span>${esc(s)}</span>`;
 const cx=(l,v,h)=>`<div class="tx" style="height:${h}mm"><i>${l}</i><b>${esc(v)}</b></div>`;
 const b=!o;o=o||{};const no=num?n4(num):'________',dt=b?'____/____/______':br(o.data);
 const itens=(b?[...t.ck,'','']:[...t.ck]).slice(0,12),acs=t.ac.slice(0,8),met=Math.ceil(itens.length/2);
 const tab=l=>`<table><tr><th>Item</th><th colspan="3">Entrada</th><th colspan="3">Saída</th></tr>${l.map(i=>`<tr><td>${esc(i)}</td>${['e','s'].map(k=>['ok','def','nt'].map((s,n)=>`<td><span class="q" style="margin-right:.6mm">${o.check?.[i]?.[k]===s?'X':''}</span>${['OK','D','N/T'][n]}</td>`).join('')).join('')}</tr>`).join('')}</table>`;
 const ac=g=>acs.map(i=>q(o[g]?.[i],i)).join('');
 const ap=b?(t.n==='Outro'?'':t.n+': '):[o.tipo==='Outro'?'':o.tipo,o.marca].filter(Boolean).join(': ');
 const outro=o.acOutro?esc(o.acOutro):b?'<span class="bx">Outro: ______________________</span>':'';
 const sinais=SINAIS.map(i=>q(o.sinais?.[i],i)).join(''),estado=[o.semTeste?'Recebido sem testar.':'',o.estado].filter(Boolean).join(' ');
 const gar=b?'90 dias':(o.garantia??'')===''?'':o.garantia+' dias';
 const img=a=>a&&/^data:image\/png/.test(a.img)?`<img src="${esc(a.img)}" alt="">`:'';
 return `<div class="a4"><div class="v1">
 <div class="hd"><div><b>${esc(cfg.nome)}</b><br>Ordem de serviço, via da loja</div><div><span class="num">Nº ${no}</span><br>Entrada: ${dt}</div></div>
 <div class="ln">${f('Cliente',o.nome,2)}${f('Telefone',o.fone)}</div>
 <div class="ln">${f('Endereço',o.end,2)}${f('CPF/RG',o.doc)}</div>
 <div class="ln">${f('Aparelho, marca, modelo e cor',ap)}</div>
 <div class="ln">${f('Nº de série / IMEI',o.serie,1.5)}${f('Senha',o.senha)}</div>
 ${cx('Defeito relatado:',o.defeito,11)}
 <div style="margin-top:1.4mm"><b>Veio junto:</b> ${ac('veio')}${q(o.veio?.nenhum,'Só o aparelho')}${outro}</div>
 <div class="cols">${tab(itens.slice(0,met))}${tab(itens.slice(met))}</div>
 <p style="margin-top:.4mm">D = defeito. N/T = não testado.${b?' &nbsp; '+q(false,'Recebido sem testar'):''}</p>
 <div style="margin-top:.8mm"><b>Sinais na entrada:</b> ${sinais}</div>
 ${cx('Detalhes do estado:',estado,9)}
 <p>Confirmo os dados, o estado do aparelho e os acessórios marcados acima, e autorizo a análise técnica.</p>
 <div class="sig" style="margin-top:0"><div>${img(o.assEntrada)}Assinatura do cliente na entrada</div><div>Recebido por</div></div>
 <div class="out"><b>Saída</b> &nbsp; Devolvido: ${ac('voltou')}</div>
 <div class="ln">${f('Serviço feito',o.servico)}</div>
 <div class="ln">${f('Valor R$',o.valor)}${f('Garantia',gar)}${f('Data',br(o.saida))}</div>
 <p>Retirei o aparelho e os acessórios e conferi o checklist de saída.</p>
 <div class="sig"><div>${img(o.assSaida)}Assinatura do cliente na retirada</div></div></div>
 <div class="cut"><span>corte aqui</span></div>
 <div class="v2">
 <div class="hd"><div><b>${esc(cfg.nome)}</b><br>${esc(cfg.ramo)}<br>${esc([cfg.end,cfg.fone&&'WhatsApp '+cfg.fone].filter(Boolean).join(' | '))}<br>${esc([cfg.email,cfg.site].filter(Boolean).join(' | '))}</div><div>Via do cliente<br><span class="num">Nº ${no}</span><br>Entrada: ${dt}</div></div>
 <div class="ln">${f('Cliente',o.nome)}${f('Aparelho',ap,1.3)}</div>
 <div class="ln">${f('Defeito',o.defeito)}</div>
 <div style="margin-top:1.4mm"><b>Veio junto:</b> ${ac('veio')}${q(o.veio?.nenhum,'Só o aparelho')}${outro}</div>
 <div style="margin-top:1mm"><b>Sinais na entrada:</b> ${sinais}</div>
 ${cx('Detalhes do estado:',estado,9)}
 <ol>${termos(cfg).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 <div class="ln">${f('Serviço feito',o.servico,2.4)}${f('Valor R$',o.valor,.8)}${f('Garantia',gar,.9)}${f('Saída',br(o.saida),.8)}</div>
 <div class="sig"><div>Responsável pela ${esc(cfg.nome)}</div></div></div></div>`}

/* PDF de uma ordem. Nunca inclui a senha do aparelho nem as anotações internas. */
function pdfOS(cfg,o,fotos){
 const d=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),L=14,W=182;let y=16;
 const lim=s=>String(s??'').replace(/[–—]/g,'-').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[^\x09\x0a\x20-\xff]/g,'');
 const cabe=h=>{if(y+h>283){d.addPage();y=16}};
 const txt=(s,{t=10,b=0,x=L,w=W,c=0}={})=>{d.setFont('helvetica',b?'bold':'normal').setFontSize(t).setTextColor(c);for(const l of d.splitTextToSize(lim(s),w)){cabe(t*.42);d.text(l,x,y);y+=t*.42}};
 const par=(r,v)=>{if(v)txt(`${r}: ${v}`),y+=1};
 const tit=s=>{y+=3;cabe(14);txt(s,{t:11.5,b:1});d.setDrawColor(11,87,208).setLineWidth(.4).line(L,y-2.6,L+W,y-2.6);y+=2.6};
 const assina=(a,r)=>{cabe(28);if(a?.img){const p=d.getImageProperties(a.img),h=15,w=Math.min(70,h*p.width/p.height);d.addImage(a.img,'PNG',L,y,w,w*p.height/p.width)}y+=16;d.setDrawColor(0).setLineWidth(.2).line(L,y,L+80,y);y+=4;txt(a?`${r}: ${a.nome||o.nome||''}, ${quando(a.em)}`:`${r}: sem assinatura`,{t:9})};
 txt(cfg.nome,{t:18,b:1});y+=.5;txt(cfg.ramo,{t:9,c:70});txt([cfg.end,cfg.fone&&'WhatsApp '+cfg.fone,cfg.email,cfg.site].filter(Boolean).join(' | '),{t:9,c:70});
 d.setFont('helvetica','bold').setFontSize(14).setTextColor(0).text('Ordem Nº '+n4(o.num),L+W,16,{align:'right'});d.setFont('helvetica','normal').setFontSize(10).text('Entrada: '+br(o.data),L+W,22,{align:'right'});
 tit('Cliente e aparelho');par('Cliente',o.nome);par('Telefone',o.fone);par('Endereço',o.end);par('CPF/RG',o.doc);par('Aparelho',[o.tipo,o.marca].filter(Boolean).join(', '));par('Nº de série / IMEI',o.serie);par('Defeito relatado pelo cliente',o.defeito);
 tit('Como chegou');
 if(o.semTeste){txt('Recebido sem testar. O defeito acima é o relato do cliente, ainda não verificado.',{b:1});y+=1}
 const veio=o.acs.filter(i=>o.veio?.[i]),nao=o.acs.filter(i=>!o.veio?.[i]);
 par('Veio junto',[...veio,o.acOutro].filter(Boolean).join(', ')||(o.veio?.nenhum?'só o aparelho, sem acessório':'nada marcado'));if(veio.length||o.veio?.nenhum)par('Não veio',nao.join(', '));
 par('Sinais no aparelho',SINAIS.filter(i=>o.sinais?.[i]).join(', ')||'nenhum marcado');par('Detalhes do estado',o.estado);
 const ck=o.itens.filter(i=>o.check?.[i]?.e||o.check?.[i]?.s);
 if(ck.length){y+=1;cabe(12);const C=[L,L+80,L+130];const lin=(a,b)=>{cabe(6);d.setFont('helvetica',b?'bold':'normal').setFontSize(9.5).setTextColor(0);a.forEach((s,i)=>d.text(lim(s),C[i],y));d.setDrawColor(200).setLineWidth(.15).line(L,y+1.4,L+W,y+1.4);y+=5.4};
  lin(['Item','Entrada','Saída'],1);for(const i of ck)lin([i,NOMES[o.check[i].e]||'-',NOMES[o.check[i].s]||'-'])}
 txt('Confirmo os dados, o estado do aparelho e os acessórios acima, e autorizo a análise técnica.',{t:9});assina(o.assEntrada,'Cliente na entrada');
 if(o.servico||o.saida||o.assSaida){tit('Saída');par('Serviço feito',o.servico);par('Valor',o.valor&&'R$ '+o.valor);par('Pagamento',o.pago);par('Garantia',o.garantia&&o.garantia+' dias');par('Data',br(o.saida));par('Devolvido',o.acs.filter(i=>o.voltou?.[i]).join(', '));
  txt('Retirei o aparelho e os acessórios e conferi o estado na saída.',{t:9});assina(o.assSaida,'Cliente na retirada')}
 tit('Condições');termos(cfg).forEach((s,i)=>{txt(`${i+1}. ${s}`,{t:9});y+=.8});
 const fs=fotos.filter(f=>/^data:image\/jpeg/.test(f.data||''));
 if(fs.length){d.addPage();y=16;txt(`Fotos da ordem Nº ${n4(o.num)}`,{t:13,b:1});y+=3;
  for(let i=0;i<fs.length;i+=2){cabe(88);fs.slice(i,i+2).forEach((f,k)=>{const p=d.getImageProperties(f.data),e=Math.min(88/p.width,78/p.height);d.addImage(f.data,'JPEG',L+k*94,y,p.width*e,p.height*e);d.setFont('helvetica','normal').setFontSize(9).text(lim(`${f.quando}, ${quando(f.criado)}`),L+k*94,y+82)});y+=90}}
 return d.output('blob')}
const nomePdf=o=>`OS-${n4(o.num)}-${String(o.nome||'sem nome').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)}.pdf`;
