(()=>{
 const post=location.pathname.match(/\/(\d+)\.html\/?$/)?.[1];
 if(post)return [{id:post,url:location.origin+location.pathname,title:document.title,meta:''}];
 const found=new Map();
 const cards=document.querySelectorAll('.post a[href],article a[href]');
 for(const a of cards.length?cards:document.links){
  const u=new URL(a.href,location.href);
  const m=u.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]+)?\/)?(\d+)\.html\/?$/i);
  if(!m || u.origin!==location.origin) continue;
  const id=m[1],img=a.querySelector('img'),card=a.closest?.('.post,article');
  const row=found.get(id)||{url:u.origin+u.pathname,id,title:'',meta:''};
  const titles=[a.title,img?.alt,a.textContent.trim()].filter(Boolean);
  if(!row.title||a.closest?.('h2,h3'))row.title=titles[0]||row.title;
  const labels=card?[...card.querySelectorAll('[title],[aria-label],img[alt],.badge,.tag,.label,span,i,b')].flatMap(e=>[e.title,e.alt,e.getAttribute('aria-label'),e.textContent.trim()]):[];
  row.meta+=' '+[...titles,card?.textContent,...labels].filter(Boolean).join(' ');
  found.set(id,row);
 }
 return [...found.values()];
})()
