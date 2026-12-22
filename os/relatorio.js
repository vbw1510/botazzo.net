'use strict';
/* Relatórios: ordens por período, aparelho, técnico, pagamento e mês a mês */
let relP='mes',relT='';
const dtMs=iso=>iso?new Date(iso+'T12:00').getTime():NaN;
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const nomeMes=(a,m)=>`${MESES[m]}/${String(a).slice(2)}`;
function perRel(){const d=new Date,y=d.getFullYear(),m=d.getMonth(),M=(a,b)=>new Date(a,b,1).getTime();
 if(/^\d{4}-\d{2}$/.test(relP)){const [a,b]=relP.split('-').map(Number);return [M(a,b-1),M(a,b)]}
 return {mes:[M(y,m),M(y,m+1)],anterior:[M(y,m-1),M(y,m)],tri:[M(y,m-2),M(y,m+1)],ano:[M(y,0),M(y+1,0)],tudo:[0,Infinity]}[relP]||[M(y,m),M(y,m+1)]}
const grupoTipo=o=>tipoTxt(o)||'Sem tipo';
/* Números de um conjunto de ordens dentro do período [a,b) */
function numeros(l,a,b){const den=x=>x>=a&&x<b,saiu=o=>den(dtMs(o.saida))&&fechada(o);
 const ent=l.filter(o=>den(dtMs(o.data))),ok=l.filter(o=>saiu(o)&&o.status==='Entregue'),dev=l.filter(o=>saiu(o)&&o.status==='Devolvido sem conserto'),
 rec=l.filter(o=>o.aprov?.ok===false&&den(o.aprov.em)),pg=l.flatMap(o=>pagos(o).filter(p=>den(p.em)).map(p=>({...p,o}))),vend=ok.filter(o=>total(o)>0);
 return {ent,ok,dev,rec,pg,vend,receb:pg.reduce((t,p)=>t+p.v,0),vendido:vend.reduce((t,o)=>t+total(o),0),garantia:ent.filter(o=>o.retId).length}}
function relatorio(){document.title='OS Botazzo.Net';const [a,b]=perRel(),todas=vivas(),tipos=[...new Set(todas.map(grupoTipo))].sort(),l=relT?todas.filter(o=>grupoTipo(o)===relT):todas,N=numeros(l,a,b);
 const mv=movs.filter(m=>!m.apagada&&m.em>=a&&m.em<b),saidas=relT?0:mv.filter(m=>m.t==='saida').reduce((t,m)=>t+m.v,0),outras=relT?0:mv.filter(m=>m.t!=='saida').reduce((t,m)=>t+m.v,0),abertas=l.filter(o=>!fechada(o)),aRec=l.filter(o=>fechada(o)&&saldo(o)>0).reduce((t,o)=>t+saldo(o),0);
 const meses=new Set(todas.flatMap(o=>[o.data,o.saida].filter(Boolean).map(x=>x.slice(0,7))));
 const linhasPor=(chave,rot)=>{const g={};for(const o of l){const k=chave(o)||'Sem '+rot;g[k]??=[];g[k].push(o)}return Object.entries(g).map(([k,os])=>{const n=numeros(os,a,b);return {k,n}}).filter(x=>x.n.ent.length||x.n.ok.length||x.n.dev.length||x.n.receb).sort((x,y)=>y.n.receb-x.n.receb||y.n.ent.length-x.n.ent.length)};
 const pt=linhasPor(grupoTipo,'tipo'),pq=linhasPor(o=>o.tecnico,'técnico'),pf={};for(const p of N.pg){pf[p.f]??={v:0,n:0};pf[p.f].v+=p.v;pf[p.f].n++}
 const maxT=Math.max(1,...pt.map(x=>x.n.ent.length+x.n.ok.length));
 const tabela=(tit,rs_,rot)=>rs_.length?`<section><h2>${tit}</h2><div class="scroll"><table class="rel"><thead><tr><th>${rot}</th><th>Entraram</th><th>Entregues</th><th>Devolvidas</th><th>Recebido</th></tr></thead><tbody>${rs_.map(({k,n})=>`<tr><td><b>${esc(k)}</b></td><td>${n.ent.length}</td><td>${n.ok.length}</td><td>${n.dev.length}</td><td>${esc(rs(n.receb))}</td></tr>`).join('')}</tbody></table></div></section>`:'';
 /* Últimos 12 meses */
 const d=new Date,ult=[];for(let i=11;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1),y=new Date(d.getFullYear(),d.getMonth()-i+1,1).getTime(),n=numeros(l,x.getTime(),y),s=relT?0:movs.filter(m=>!m.apagada&&m.t==='saida'&&m.em>=x.getTime()&&m.em<y).reduce((t,m)=>t+m.v,0),o2=relT?0:movs.filter(m=>!m.apagada&&m.t!=='saida'&&m.em>=x.getTime()&&m.em<y).reduce((t,m)=>t+m.v,0);ult.push({r:nomeMes(x.getFullYear(),x.getMonth()),k:`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}`,e:n.receb+o2,s,ent:n.ent.length,ok:n.ok.length})}
 const mx=Math.max(1,...ult.map(x=>Math.max(x.e,x.s)));
 app.innerHTML=`${abas('relatorio')}<div class="top"><h1>Relatórios</h1></div>
 <div class="proc"><select id="rel-p" aria-label="Período">${[['mes','Este mês'],['anterior','Mês passado'],['tri','Últimos 3 meses'],['ano','Este ano'],['tudo','Tudo']].map(([k,n])=>`<option value="${k}" ${k===relP?'selected':''}>${n}</option>`).join('')}${[...meses].sort().reverse().map(k=>{const [y,m]=k.split('-');return `<option value="${k}" ${k===relP?'selected':''}>${nomeMes(+y,+m-1)}</option>`}).join('')}</select>
 <select id="rel-t" aria-label="Tipo de aparelho"><option value="">Todos os aparelhos</option>${tipos.map(t=>`<option ${t===relT?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
 <div class="cxs tres" style="margin-top:14px"><div><small>Entraram</small><b>${N.ent.length}</b></div><div><small>Entregues</small><b>${N.ok.length}</b></div><div><small>Devolvidas sem conserto</small><b>${N.dev.length}</b></div><div><small>Orçamentos recusados</small><b>${N.rec.length}</b></div><div><small>Retornos de garantia</small><b>${N.garantia}</b></div><div><small>Em aberto agora</small><b>${abertas.length}</b></div></div>
 <div class="cxs tres"><div class="forte"><small>Recebido no período</small><b>${esc(rs(N.receb+outras))}</b></div><div><small>Saídas</small><b>${esc(rs(saidas))}</b></div><div><small>Resultado</small><b class="${N.receb+outras-saidas<0?'neg':''}">${esc(rs(N.receb+outras-saidas))}</b></div><div><small>Vendido (ordens entregues)</small><b>${esc(rs(N.vendido))}</b></div><div><small>Média por ordem entregue</small><b>${esc(rs(N.vend.length?Math.round(N.vendido/N.vend.length):0))}</b></div><div><small>A receber (fechadas)</small><b>${esc(rs(aRec))}</b></div></div>
 ${relT?`<p class="dica">Filtrando ${esc(relT)}: saídas e entradas avulsas do caixa não entram, porque não têm aparelho.</p>`:''}
 ${Object.keys(pf).length?`<section><h2>Por forma de pagamento</h2>${Object.entries(pf).sort((x,y)=>y[1].v-x[1].v).map(([k,x])=>`<div class="barr"><span>${esc(k)} <small>${x.n} pagamento(s)</small></span><i style="width:${Math.max(2,Math.round(x.v/Math.max(1,N.receb)*100))}%"></i><b>${esc(rs(x.v))}</b></div>`).join('')}</section>`:''}
 ${relT?'':`${pt.length?`<section><h2>Por tipo de aparelho</h2>${pt.map(({k,n})=>`<button class="barr lk2" data-relt="${esc(k)}"><span>${esc(k)} <small>${n.ent.length} entraram, ${n.ok.length} entregues, ${n.dev.length} devolvidas</small></span><i style="width:${Math.max(2,Math.round((n.ent.length+n.ok.length)/maxT*100))}%"></i><b>${esc(rs(n.receb))}</b></button>`).join('')}</section>`:''}`}
 ${pq.length?`<section><h2>Por técnico</h2>${pq.map(({k,n})=>`<div class="barr"><span>${esc(k)} <small>${n.ent.length} entraram, ${n.ok.length} entregues, ${n.dev.length} devolvidas</small></span><i style="width:${Math.max(2,Math.round(n.receb/Math.max(1,N.receb)*100))}%"></i><b>${esc(rs(n.receb))}</b></div>`).join('')}</section>`:''}
 <section><h2>Últimos 12 meses</h2><p class="dica"><span class="cor e"></span> recebido &nbsp; <span class="cor s"></span> saídas</p>${ult.map(x=>`<button class="mes" data-relp="${x.k}"><span>${x.r}</span><span class="bars">${x.e?`<i class="e" style="width:${x.e/mx*100}%"></i>`:''}${x.s?`<i class="s" style="width:${x.s/mx*100}%"></i>`:''}</span><span class="v"><b>${esc(rs(x.e-x.s))}</b><small>${x.ent} entraram, ${x.ok} entregues</small></span></button>`).join('')}</section>
 <div class="row"><button id="rel-csv">Baixar planilha das ordens do período</button></div>
 ${!todas.length?'':N.ent.length+N.ok.length+N.dev.length===0?'<p class="qtd">Nenhuma ordem neste período.</p>':''}`}
function csvRel(){const [a,b]=perRel(),l=vivas().filter(o=>(!relT||grupoTipo(o)===relT)&&([dtMs(o.data),dtMs(o.saida)].some(x=>x>=a&&x<b)||pagos(o).some(p=>p.em>=a&&p.em<b)));
 const c=v=>{let t=String(v??'');if(/^[=+\-@\t]/.test(t)&&!/^-?[\d.,]+$/.test(t))t="'"+t;return `"${t.replace(/"/g,'""')}"`};
 return '\ufeff'+[['Ordem','Entrada','Saída','Situação','Cliente','Telefone','Tipo','Aparelho','Técnico','Serviço','Total','Recebido','Falta','Formas'],...l.sort((x,y)=>x.num-y.num).map(o=>[n4(o.num),br(o.data),br(o.saida),o.status,o.nome,o.fone,grupoTipo(o),nomeAp(o),o.tecnico,o.servico||o.orc.map(i=>i.d).join(', '),reais(total(o)),reais(recebido(o)),reais(Math.max(0,saldo(o))),formasDe(o)])].map(r=>r.map(c).join(';')).join('\r\n')}
