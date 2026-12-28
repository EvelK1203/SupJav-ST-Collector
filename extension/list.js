(()=>{
 const post=location.pathname.match(/\/(\d+)\.html\/?$/)?.[1];
 if(post)return [{id:post,url:location.origin+location.pathname,code:document.title.slice(0,48)||post}];
 const found=new Map();
 const cards=document.querySelectorAll('.post a[href],article a[href]');
 for(const a of cards.length?cards:document.links){
  const u=new URL(a.href,location.href);
  const m=u.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]+)?\/)?(\d+)\.html\/?$/i);
  if(!m || u.origin!==location.origin) continue;
  const title=a.textContent.trim()||a.title||a.querySelector('img')?.alt||'';
  const code=title.match(/\b[a-z]{2,9}[-_]\d{2,8}\b/i)?.[0]||title.slice(0,45)||'#'+m[1];
  if(!found.has(m[1])||a.textContent.trim())found.set(m[1],{url:u.origin+u.pathname,code,id:m[1]});
 }
 return [...found.values()];
})()
