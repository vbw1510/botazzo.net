/* Dados: banco local (IndexedDB) que funciona sem internet + sincronização com o Supabase.
   A chave abaixo é a pública (publishable): pode ficar no código. Quem protege os dados são
   o login e as regras do banco (banco.sql). Nunca coloque aqui a chave "secret" / "service_role". */
const SB_URL='https://ghmoovtpvzwayfdltppj.supabase.co';
const SB_KEY='sb_publishable__Y77uRywe8b_cYflZZuDuw_j72yFIGf';
const BALDE='os-fotos',LOJA={os:'os',foto:'fotos',config:'cfg'};
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{storageKey:'os-botazzo-login'}});

let idb=null;
const abreBanco=()=>new Promise((ok,no)=>{const r=indexedDB.open('os-botazzo-2',1);
 r.onupgradeneeded=()=>{for(const s of ['os','fotos','cfg','fila','misc'])r.result.createObjectStore(s,{keyPath:'id'}).name};
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(s,modo,fn)=>new Promise((ok,no)=>{const t=idb.transaction(s,modo),r=fn(t.objectStore(s));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)});
const todos=s=>tx(s,'readonly',o=>o.getAll());
const um=(s,id)=>tx(s,'readonly',o=>o.get(id));
const por=(s,v)=>tx(s,'readwrite',o=>o.put(v));
const tirar=(s,id)=>tx(s,'readwrite',o=>o.delete(id));
const loc={get:(k,p=null)=>{try{return JSON.parse(localStorage.getItem('os-'+k))??p}catch{return p}},set:(k,v)=>{try{v==null?localStorage.removeItem('os-'+k):localStorage.setItem('os-'+k,JSON.stringify(v))}catch{}}};

/* Grava localmente e põe na fila de envio */
async function grava(tipo,rec){
 rec.alterado=Math.max(Date.now(),(rec.alterado||0)+1);
 await por(LOJA[tipo],rec);await por('fila',{id:rec.id,tipo});
 loc.set('mudou',Date.now());agendaSync();return rec}

/* ---------- Sincronização ---------- */
let sessao=null,rodando=false,denovo=false,tSync=null;
let aposSync=async()=>{},aoMudarEstado=()=>{},aoReceber=async()=>{};
const agendaSync=(ms=2500)=>{clearTimeout(tSync);tSync=setTimeout(sincroniza,ms);avisaEstado()};
async function avisaEstado(erro){
 const n=(await todos('fila')).length;
 aoMudarEstado(!sessao?(loc.get('conta')?(navigator.onLine?'Entrar de novo':'Sem internet'):'Só neste aparelho'):!navigator.onLine?(n?`Sem internet, ${n} a enviar`:'Sem internet'):erro?erro:rodando?'Sincronizando…':n?`${n} a enviar`:'Sincronizado',n)}
const blobDe=u=>{const [c,b]=u.split(','),s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:c.match(/:(.*?);/)[1]})};
const urlDe=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const explica=e=>{const m=String(e?.message||e);return e?.code==='42501'||/row-level security/i.test(m)?'Conta sem acesso':e?.code==='PGRST205'||e?.code==='42P01'||/bucket not found/i.test(m)?'Banco ainda não criado':/fetch|network/i.test(m)?'Nuvem fora do ar':'Falha ao enviar'};

async function sincroniza(){
 clearTimeout(tSync);
 if(rodando){denovo=true;return}
 if(!sessao||!navigator.onLine)return avisaEstado();
 rodando=true;avisaEstado();let erro='';
 try{
  const fila=(await todos('fila')).sort((a,b)=>(a.tipo==='foto')-(b.tipo==='foto'));
  for(const f of fila){
   let r=await um(LOJA[f.tipo],f.id);if(!r){await tirar('fila',f.id);continue}
   if(f.tipo==='foto'&&r.data&&!r.enviado&&!r.apagada){
    const {error}=await sb.storage.from(BALDE).upload(r.id+'.jpg',blobDe(r.data),{contentType:'image/jpeg',upsert:true});
    if(error){erro=explica(error);continue}
    r={...await um('fotos',f.id),enviado:true};await por('fotos',r)}
   const {id,alterado,apagada,...d}=r;if(f.tipo==='foto'){delete d.data;delete d.enviado} /* só a foto tem imagem em data; na ordem, data é a data de entrada */
   const {error}=await sb.from('os_registros').upsert({id,tipo:f.tipo,dados:d,alterado,apagada:!!apagada});
   if(error)throw error;
   if((await um(LOJA[f.tipo],f.id)).alterado===alterado)await tirar('fila',f.id)}
  /* Busca o que mudou nos outros aparelhos (com 2 min de folga no relógio) */
  const cur=loc.get('cursor'),desde=cur?new Date(new Date(cur)-12e4).toISOString():'1970-01-01T00:00:00Z';let max=cur,novos=[];
  for(let i=0;;i+=500){
   const {data,error}=await sb.from('os_registros').select('*').gte('srv',desde).order('srv').order('id').range(i,i+499);
   if(error)throw error;
   for(const x of data){
    if(!max||new Date(x.srv)>new Date(max))max=x.srv;
    const l=await um(LOJA[x.tipo],x.id);if(l&&(l.alterado||0)>=x.alterado)continue;
    const r={...x.dados,id:x.id,alterado:x.alterado,apagada:x.apagada};
    if(x.tipo==='foto'){r.enviado=true;if(l?.data)r.data=l.data}
    if(x.id==='config'&&l)r.next=Math.max(r.next||1,l.next||1);
    await por(LOJA[x.tipo],r);await tirar('fila',x.id);novos.push(x)}
   if(data.length<500)break}
  loc.set('cursor',max);
  if(novos.length){loc.set('mudou',Date.now());await aoReceber(novos)}
 }catch(e){console.warn('sync',e);erro=explica(e)}
 rodando=false;avisaEstado(erro);if(!erro)await aposSync().catch(e=>console.warn('clientes',e));
 if(denovo){denovo=false;agendaSync(500)}}

/* Fotos: baixa da nuvem só quando precisa e guarda no aparelho */
async function comImagem(f){
 if(f.data)return f;if(!sessao||!navigator.onLine)return f;
 const {data,error}=await sb.storage.from(BALDE).download(f.id+'.jpg');if(error)return f;
 const r={...(await um('fotos',f.id)||f),data:await urlDe(data)};await por('fotos',r);return r}
const fotosDe=async os=>Promise.all((await todos('fotos')).filter(f=>f.os===os&&!f.apagada).sort((a,b)=>(a.criado||0)-(b.criado||0)).map(comImagem));

async function limpaAparelho(){for(const s of ['os','fotos','cfg','fila','misc'])await tx(s,'readwrite',o=>o.clear());for(const k of ['conta','cursor','mudou','local','backup','quem','tec'])loc.set(k,null)}
