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
 el('out').value=[...links.values()].join('\n');el('count').textContent=links.size+' unique Streamtape links';
 el('copy').disabled=el('save').disabled=!links.size;
}
async function closeWorker(){
 const id=worker;worker=null;current=null;
 if(id!=null)await browser.tabs.remove(id).catch(()=>{});
}
window.addEventListener('pagehide',closeWorker);
async function probe(row){
 const [d]=await browser.tabs.executeScript(worker,{file:'probe.js',runAt:'document_start'}).catch(()=>[]);
 return d?.post===row.id?d:null;
}
async function collect(row){
 row.status.textContent='Opening…';
 const tab=await browser.tabs.create({active:false,url:row.url});
 worker=tab.id;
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
  const limit=Date.now()+13000;
  while(!stopped&&Date.now()<limit){
   const d=await probe(row);
   if(d&&d.count===data.count){
    data=d;
    (d.direct||[]).forEach(inspect);
    d.frames.forEach(inspect);
   }
   if(!current.hit){
    const fs=await browser.webNavigation.getAllFrames({tabId:worker})||[];
    for(const f of fs)if(f.frameId)inspect(f.url);
   }
   if(current.hit){row.parts.set(i,current.hit);display();break}
   await wait(350);
  }
  current=null;
 }
 row.link=row.parts.size===data.count && data.count>0;
 row.status.textContent=(stopped?'Stopped · ':row.link?'Captured · ':'Retry · ')+row.parts.size+' of '+data.count+' ST links';
}
async function run(){
 stopped=false;
 const queue=rows.filter(r=>r.check.checked&&!r.link);
 el('run').disabled=el('retry').disabled=true;el('stop').disabled=false;
 for(const r of rows)r.check.disabled=true;
 for(const [i,r] of queue.entries()){
  if(stopped)break;
  el('msg').textContent='Checking '+(i+1)+' of '+queue.length;
  try{await collect(r)}catch{r.status.textContent='Tab unavailable'}finally{await closeWorker()}
  display();await wait(750);
 }
 for(const r of rows)r.check.disabled=!!r.link;
 el('msg').textContent=(stopped?'Stopped. ':'Finished. ')+rows.filter(r=>r.link).length+' of '+rows.length+' complete.';
 el('run').disabled=el('retry').disabled=rows.every(r=>r.link);el('stop').disabled=true;
}
el('run').onclick=run;
el('retry').onclick=()=>{for(const r of rows)r.check.checked=!r.link;run()};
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
 for(const r of items){
  const line=document.createElement('section'),a=document.createElement('a');
  r.check=document.createElement('input');r.check.type='checkbox';r.check.checked=true;r.check.ariaLabel=r.code;
  a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=r.code;
  r.status=document.createElement('span');r.status.textContent='Ready';
  line.append(r.check,a,r.status);el('rows').append(line);r.parts=new Map();rows.push(r);
 }
 el('run').disabled=!rows.length;el('msg').textContent=rows.length+' posts found on this page.';
}).catch(()=>el('msg').textContent='Open a SupJav listing and click the toolbar button again.');
el('all').onchange=()=>{for(const r of rows)if(!r.check.disabled)r.check.checked=el('all').checked};
