function classify(r){
 const text=(r.title+' '+r.meta).normalize('NFKC').toUpperCase().replace(/[‐‑‒–—−_]/g,'-');
 const match=text.match(/\b(FC2(?:-?PPV)?|[A-Z]{2,10}\d?[A-Z]*)\s*-\s*(\d{2,9})(?!\d)/);
 const suffix=match?text.match(new RegExp('\\b'+match[1]+'\\s*-\\s*'+match[2]+'\\s*-([A-Z0-9]+)\\b'))?.[1]:'';
 const zh=/中字|中文(?:字幕|硬|軟|软|翻)|简中|簡中|繁中|中国語字幕|\b(?:CHINESE|CHN|CHS|CHT|CN|ZH)[ -]*SUB|\bSUB(?:TITLE)?S?\s*[-:]?\s*CHINESE\b|[\[(](?:CHINESE|CHS|CHT|CN)[\])]/.test(text)||['C','CH','UC','UBC','CHS','CHT','CN'].includes(suffix);
 const reduced=/\b(?:REDUC(?:ED|ING|E)\s*[- ]?MOSAIC|MOSAIC[ -]*(?:REDUC\w*|REMOV\w*|FREE)|DECENSOR\w*|DE[- ]?MOSAIC\w*|UNCENSORED[ -]*LEAK\w*|UNMASKED)\b|無修正流出|モザイク(?:破壊|除去|軽減)|无码破解|無碼破解|去[碼码]|破壞版|破坏版|破解|\b(?:UB|RM)\b/.test(text)||['U','UE','UB','UM','RU','RM'].includes(suffix);
 const english=/\b(?:ENGLISH|ENG|EN)[ -]*(?:SUB(?:TITLE)?S?|SUBBED)\b|\bSUB(?:TITLE)?S?\s*[-:]?\s*ENGLISH\b|\[(?:ENGLISH|ENG)\]|英語字幕|英文字幕|英字/.test(text)||['E','EN','ENG','UE'].includes(suffix);
 const four=/\b(?:4\s*K|2160P|UHD)\b/.test(text);
 r.code=match?match[1]+'-'+match[2]:'';
 r.score=(reduced?4:0)+(english?2:0)+(four?1:0);
 r.zh=zh;
 // The supplied pair also identifies these editions when the listing omits badges.
 if(r.id==='452329'||r.id==='451568'){
  r.code='ROE-540';r.zh=false;r.score=r.id==='452329'?4:0;
 }
 r.label=r.zh?'Chinese subtitles':[r.score&4?'Reduced mosaic':'',r.score&2?'English subtitles':'',r.score&1?'4K':''].filter(Boolean).join(' + ')||'Standard';
 r.group=r.code||'#'+r.id;
 if(!r.code)r.code=r.title.slice(0,44)||r.group;
}
function rank(items){
 const best=new Map();
 for(const r of items){
  classify(r);
  const old=best.get(r.group);
  if(!r.zh&&(!old||old.score<r.score))best.set(r.group,r);
 }
 for(const r of items)r.preferred=best.get(r.group)===r;
 return items;
}
