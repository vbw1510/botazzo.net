'use strict';
/* Valores, pagamentos, caixa e histórico. Todo dinheiro é guardado em centavos (número inteiro). */
const cent=v=>{if(typeof v==='number')return Math.round(v);let s=String(v??'').replace(/[^\d,.]/g,'');if(!s)return 0;
 if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(!/^\d+\.\d{1,2}$/.test(s))s=s.replace(/\./g,'');const n=Math.round(parseFloat(s)*100);return n>0&&n<1e10?n:0};
const reais=c=>(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/\u00a0/g,' ');
const rs=c=>(c<0?'- ':'')+'R$ '+reais(Math.abs(c));
const FORMAS=['Pix','Dinheiro','Cartão de débito','Cartão de crédito','Outro'];
const formas=()=>cfg.formas?.length?cfg.formas:FORMAS;
const bruto=o=>(o.orc||[]).reduce((a,i)=>a+(i.v||0),0),total=o=>Math.max(0,bruto(o)-(o.desc||0));
const pagos=o=>(o.pgs||[]).filter(p=>!p.estorno),recebido=o=>pagos(o).reduce((a,p)=>a+p.v,0),saldo=o=>total(o)-recebido(o);
const formasDe=o=>[...new Set(pagos(o).map(p=>p.f))].join(' e ');
const situPg=o=>!total(o)&&semCusto(o)?'Sem custo (garantia)':!total(o)?(recebido(o)?'Sinal recebido':'Valor a definir'):saldo(o)<=0?'Pago':recebido(o)?`Parcial, falta ${rs(saldo(o))}`:'Pagamento pendente';
/* Aprovação vale só para o valor que o cliente viu: mudou o total, precisa aprovar de novo */
const aprovado=o=>!!(total(o)&&o.aprov?.ok&&o.aprov.valor===total(o));
const recusado=o=>!!(o.aprov&&o.aprov.ok===false&&o.aprov.valor===total(o));
const situOrc=o=>!total(o)?(semCusto(o)?'Sem custo (garantia)':'Valor a definir'):aprovado(o)?'Aprovado':recusado(o)?'Recusado':'Aguardando aprovação';
/* Ordens antigas tinham um valor solto e o pagamento num campo só */
function migraValor(o){
 if(!o.orc){const v=cent(o.valor);o.orc=v?[{t:'Serviço',d:o.servico||'Serviço',v}]:[]}
 if(!o.pgs){const m=/^Pago (?:em |no )(.+)$/.exec(o.pago||''),t=total(o);o.pgs=m&&t?[{id:'antigo',v:t,f:/pix/i.test(m[1])?'Pix':/cart/i.test(m[1])?'Outro':'Dinheiro',em:o.saida?new Date(o.saida+'T12:00').getTime():o.alterado||0,q:o.tecnico||''}]:[]}
 o.hist??=[];delete o.pago;return o}
const textoOrc=o=>[...(o.orc||[]).map(i=>`${i.t}: ${i.d||'sem descrição'}, ${rs(i.v||0)}`),...(o.desc?[`Desconto: ${rs(o.desc)}`]:[]),`*Total: ${rs(total(o))}*`].join('\n');

/* ===== Histórico: compara a ordem com o que ela era ao ser aberta ===== */
const CAMPOS={num:'Número',data:'Data de entrada',status:'Situação',tecnico:'Técnico',nome:'Nome',fone:'Telefone',email:'E-mail',cob:'Coberto pela garantia',end:'Endereço',doc:'CPF/RG',tipo:'Tipo',tipoOutro:'Qual aparelho',marca:'Marca',modelo:'Modelo',cor:'Cor',serie:'Série/IMEI',defeito:'Problema relatado',acOutro:'Outros acessórios',estado:'Detalhes do estado',laudo:'Diagnóstico',servico:'Serviço feito',garantia:'Garantia (dias)',saida:'Data de saída',prev:'Previsão de entrega',local:'Recebimento',dados:'Dados do aparelho',retorno:'Retorno de garantia',notas:'Anotações'};
const curto=v=>{const s=String(v??'').trim();return s?s.length>70?s.slice(0,70)+'...':s:'vazio'};
function diferencas(a,b){const r=[];
 for(const k in CAMPOS)if(String(a[k]??'').trim()!==String(b[k]??'').trim())r.push(`${CAMPOS[k]}: ${curto(a[k])} → ${curto(b[k])}`);
 if((a.senha||'')!==(b.senha||''))r.push(b.senha?'Senha do aparelho alterada':'Senha do aparelho apagada');
 for(const [g,n] of [['veio','Veio junto'],['voltou','Devolvido'],['sinais','Sinais']]){const on=x=>Object.keys(x[g]||{}).filter(i=>x[g][i]).map(i=>i==='nenhum'?'só o aparelho':i),A=on(a),B=on(b),m=[...B.filter(i=>!A.includes(i)).map(i=>'marcou '+i),...A.filter(i=>!B.includes(i)).map(i=>'desmarcou '+i)];if(m.length)r.push(`${n}: ${m.join(', ')}`)}
 const ck=[];for(const i of new Set([...Object.keys(a.check||{}),...Object.keys(b.check||{})]))for(const [q,n] of [['e','entrada'],['s','saída']]){const x=a.check?.[i]?.[q],y=b.check?.[i]?.[q];if(x!==y)ck.push(`${i} (${n}) ${NOMES[x]||'vazio'} → ${NOMES[y]||'vazio'}`)}if(ck.length)r.push('Checklist: '+(ck.length>6?`${ck.length} itens alterados`:ck.join(', ')));
 if(!!a.mesmo!==!!b.mesmo)r.push(b.mesmo?'Conferido: é o mesmo aparelho da garantia':'Desmarcada a conferência do aparelho');
 if(!!a.semTeste!==!!b.semTeste)r.push(b.semTeste?'Marcado como recebido sem testar':'Desmarcado "recebido sem testar"');
 const O=x=>JSON.stringify([x.orc||[],x.desc||0]);if(O(a)!==O(b))r.push(`Valor: ${rs(total(a))} → ${rs(total(b))} (${curto((b.orc||[]).map(i=>i.d||i.t).join(', '))})`);
 return r}
