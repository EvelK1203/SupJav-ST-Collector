const el=id=>document.getElementById(id), wait=ms=>new Promise(r=>setTimeout(r,ms));
const rows=[];
let worker=null, current=null,stopped=false;
const source=Number(location.hash.slice(1));
function stream(raw){
 try{
  const u=new URL(raw,'https://supjav.com');
  if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port)return;
  if(!/^(?:[a-z0-9-]+\.)*(?:streamtape|streamta|strtape|strcloud|strtpe|stape|streamadblockplus|shavetape|tapewithadblock|watchadsontape|streamtapeadblockuser|streamtapeadblock|streamtapeadblocker|adblocktape|tapecontent|streamtapeonline)\.(?:com|co|to|net|cc|xyz|site|online|io|fun|club|ch|cloud|me|org)$/i.test(u.hostname))return;
  const id=u.pathname.match(/^\/(?:e|v)\/([a-zA-Z0-9_-]{5,64})(?:\/|$)/)?.[1];
  if(id)return {id,url:'https://'+u.hostname+u.pathname+u.search};
 }catch{}
}
function inspect(raw){
 if(!current)return;
 const hit=stream(raw);
 if(hit&&!current.skip.has(hit.id)&&!current.hit)current.hit=hit;
}
browser.webNavigation.onBeforeNavigate.addListener(e=>{
 if(worker!==null && e.tabId===worker && e.frameId!==0)inspect(e.url);
});
function display(){
 const links=new Map();
 for(const r of rows)for(const hit of r.parts.values())links.set(hit.id,hit.url);
 el('out').value=[...links.values()].join('\n');el('count').textContent=links.size+' direct media links';
 el('copy').disabled=el('save').disabled=!links.size;
}
async function closeWorker(){
 const id=worker;worker=null;current=null;media.clear();errors.clear();
 if(id!=null)await browser.tabs.remove(id).catch(()=>{});
}
window.addEventListener('pagehide',closeWorker);
async function probe(row){
 const [d]=await browser.tabs.executeScript(worker,{file:'probe.js',runAt:'document_start'}).catch(()=>[]);
 return d?.post===row.id?d:null;
}
async function collect(row){
 row.status.textContent='Opening…';
 const assist=el('assist').checked;
 let reason='';
 const tab=await browser.tabs.create({active:assist,url:'about:blank'});
 worker=tab.id;
 await browser.tabs.update(worker,{muted:true});
 await browser.tabs.update(worker,{url:row.url});
 let data,first=0;
 const end=Date.now()+20000;
 while(!stopped&&Date.now()<end){
  await wait(400);
  data=await probe(row);
  if(data?.count)break;
  if(data?.total && !first)first=Date.now();
  if(first && Date.now()-first>3000)break;
 }
 if(stopped){row.status.textContent='Stopped';return}
 if(!data?.count){row.status.textContent=data?.total?'No ST server found':'Page or servers unavailable';return}
 for(let i=0;i<data.count&&!stopped;i++){
  if(row.parts.has(i))continue;
  row.status.textContent='Checking ST '+(i+1)+' of '+data.count+'…';
  current={skip:new Set([...row.parts.values()].map(h=>h.id))};
  if(i>0)for(const f of data.frames){const h=stream(f);if(h)current.skip.add(h.id)}
  await browser.tabs.executeScript(worker,{code:'window.__evelkPart='+i+';',runAt:'document_start'});
  let limit=Date.now()+18000;
  let waiting=false;
  while(!stopped&&Date.now()<limit){
   const d=await probe(row);
   if(d&&d.count===data.count){
    data=d;
    (d.direct||[]).forEach(inspect);
    d.frames.forEach(inspect);
   }
   const fs=await browser.webNavigation.getAllFrames({tabId:worker})||[];
   for(const f of fs)if(f.frameId)inspect(f.url);
   if(current.hit){
    const id=current.hit.id;
    if(!waiting){
     limit=Date.now()+(assist?60000:16000);
     waiting=true;
     row.status.textContent='Waiting for media · part '+(i+1);
    }
    if(media.has(id)){row.parts.set(i,media.get(id));display();break}
    const frame=fs.find(f=>stream(f.url)?.id===id);
    if(frame)await browser.tabs.executeScript(worker,{file:'play.js',frameId:frame.frameId,runAt:'document_start'}).catch(()=>{});
   }
   await wait(450);
  }
  if(!row.parts.has(i)&&current.hit&&media.has(current.hit.id)){
   row.parts.set(i,media.get(current.hit.id));display();
  }
  if(!row.parts.has(i))reason=current.hit?(errors.get(current.hit.id)||'No media response'):'No ST player';
  current=null;
 }
 row.link=row.parts.size===data.count && data.count>0;
 row.status.textContent=(stopped?'Stopped · ':row.link?'Captured · ':reason+' · ')+row.parts.size+' of '+data.count+' direct links';
}
function refresh(){
 const selected=rows.filter(r=>r.check.checked);
 const pending=selected.filter(r=>!r.link);
 const locked=new Set(rows.filter(r=>r.parts.size).map(r=>r.group));
 for(const r of rows){
  r.line.hidden=!el('show').checked&&!r.preferred&&!r.check.checked;
  r.check.disabled=r.link||locked.has(r.group)&&!r.parts.size;
  if(!r.tried)r.status.textContent=r.check.checked?'Ready':r.zh?'Skipped · Chinese subtitles':r.preferred?'Unchecked':'Skipped · alternate';
 }
 el('summary').textContent=selected.length+' selected · '+(rows.length-selected.length)+' skipped';
 el('all').checked=rows.length>0&&rows.every(r=>r.check.checked===r.preferred);
 el('run').disabled=!pending.length;
 el('retry').disabled=!pending.some(r=>r.tried);
}
async function run(retry=false){
 stopped=false;
 const queue=rows.filter(r=>r.check.checked&&!r.link&&(!retry||r.tried));
 el('all').disabled=el('assist').disabled=true;el('run').disabled=el('retry').disabled=true;el('stop').disabled=false;
 for(const r of rows)r.check.disabled=true;
 for(const [i,r] of queue.entries()){
  if(stopped)break;
  el('msg').textContent='Checking '+(i+1)+' of '+queue.length;
  r.tried=true;try{await collect(r)}catch{r.status.textContent='Tab unavailable'}finally{await closeWorker()}
  display();await wait(750);
 }
 const selected=rows.filter(r=>r.check.checked);
 el('msg').textContent=(stopped?'Stopped. ':'Finished. ')+selected.filter(r=>r.link).length+' of '+selected.length+' selected posts complete.';
 el('stop').disabled=true;el('all').disabled=el('assist').disabled=false;
 refresh();
}
el('run').onclick=()=>run();
el('retry').onclick=()=>run(true);
el('stop').onclick=()=>{stopped=true};
el('copy').onclick=async()=>{
 el('out').select();
 try{await navigator.clipboard.writeText(el('out').value);el('msg').textContent='Copied. Paste into JDownloader 2.'}
 catch{el('msg').textContent='Press Ctrl+C to copy the selection.'}
};
el('save').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([el('out').value],{type:'text/plain'}));a.download='SupJav-ST-links.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
browser.tabs.executeScript(source,{file:'list.js'}).then(([items])=>{
 for(const r of rank(items)){
  const line=document.createElement('section'),a=document.createElement('a'),box=document.createElement('div'),label=document.createElement('small');
  r.line=line;
  r.check=document.createElement('input');r.check.type='checkbox';r.check.checked=r.preferred;r.check.ariaLabel=r.code+' '+r.label;
  r.check.onchange=()=>{
   if(r.check.checked)for(const other of rows)if(other!==r&&other.group===r.group)other.check.checked=false;
   refresh();
  };
  a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=r.code;a.title=r.title;
  label.textContent=r.label+' · #'+r.id;box.append(a,label);
  r.status=document.createElement('span');
  line.append(r.check,box,r.status);el('rows').append(line);r.parts=new Map();rows.push(r);
 }
 refresh();el('msg').textContent=rows.length+' posts found on this page.';
}).catch(()=>el('msg').textContent='Open a SupJav listing and click the toolbar button again.');
el('all').onchange=()=>{
 const locked=new Set(rows.filter(r=>r.parts.size).map(r=>r.group));
 for(const r of rows)if(!locked.has(r.group))r.check.checked=el('all').checked&&r.preferred;
 refresh();
};
el('show').onchange=()=>{for(const r of rows)r.line.hidden=!el('show').checked&&!r.preferred&&!r.check.checked};
