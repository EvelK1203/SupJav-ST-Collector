// Keep the original URL unchanged, including the CDN query and encoded filename.
const media=new Map(),errors=new Map();
function received(e){
 if(worker===null||e.tabId!==worker||e.method!=='GET')return;
 const u=new URL(e.url);
 if(u.protocol!=='https:'||!/(^|\.)tapecontent\.net$/i.test(u.hostname)||u.username||u.password)return;
 const id=u.pathname.match(/^\/radosgw\/([a-zA-Z0-9_-]{5,64})\/.+/)?.[1];
 if(!id)return;
 const mime=(e.responseHeaders||[]).find(h=>h.name.toLowerCase()==='content-type')?.value||'';
 if(![200,206].includes(e.statusCode)){
  if(e.statusCode>=400)errors.set(id,'HTTP '+e.statusCode);
  return;
 }
 if(mime && !/^(video\/|application\/octet-stream)/i.test(mime))return;
 if(!/^video\//i.test(mime)&&!(/\.mp4$/i.test(u.pathname)||e.type==='media'))return;
 media.set(id,{id,url:e.url});
}
browser.webRequest.onHeadersReceived.addListener(received,{urls:['https://*.tapecontent.net/radosgw/*']},['responseHeaders']);
