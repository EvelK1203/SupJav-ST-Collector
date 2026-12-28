(()=>{
 if(document.readyState==='loading')return;
 const video=document.querySelector('video');
 if(video && !video.paused && video.readyState>=2)return;
 if(window.__stAttempts>=3 || Date.now()-(window.__stLast||0)<2000)return;
 window.__stLast=Date.now();
 window.__stAttempts=(window.__stAttempts||0)+1;
 if(video)video.muted=true;
 if(!window.__stPressed && (!video || !video.currentSrc || window.__stAttempts===2)){
  const play=document.querySelector('.plyr__control--overlaid,.vjs-big-play-button,.jw-icon-display,button[data-plyr="play"],button[aria-label="Play" i]');
  if(play && !play.closest('a') && play.getClientRects().length){
   window.__stPressed=true;
   play.click();
   return;
  }
 }
 if(video)video.play().catch(()=>{});
})()
