browser.browserAction.onClicked.addListener(tab=>{
 browser.tabs.create({url:browser.runtime.getURL('panel.html')+'#'+tab.id,windowId:tab.windowId});
});
