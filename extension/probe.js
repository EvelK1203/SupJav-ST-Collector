(()=>{
 const post=location.pathname.match(/\/(\d+)\.html\/?$/)?.[1];
 if(!post || document.readyState==='loading')return null;
 const buttons=[...document.querySelectorAll('.btn-server,[data-link],button,[role="tab"]')];
 const matches=buttons.filter(b=>/^(?:st|stream\s*tape)(?:\s*(?:part|cd)?\s*\d+)?$/i.test(b.textContent.trim()||b.title||''));
 const seen=new Set(),parts=[];
 for(const b of matches){
  const key=b.dataset.link||b;
  if(seen.has(key))continue;
  seen.add(key);parts.push(b);
 }
 const frames=()=>[...document.querySelectorAll('iframe[src]')].map(f=>f.src);
 const i=window.__evelkPart;
 const info={post,count:parts.length,total:buttons.length,frames:frames()};
 if(!Number.isInteger(i)||!parts[i])return info;
 const b=parts[i];
 info.direct=[b.href,b.dataset.link,b.dataset.src,b.dataset.url].filter(Boolean);
 if(window.__evelkClicked!==i){
  window.__evelkClicked=i;
  if(b.target!=="_blank" && (!b.href || !/^https?:/i.test(b.getAttribute("href")||"") || b.origin===location.origin)){
   b.click();
  }
 }
 info.frames=frames();
 return info;
})()
