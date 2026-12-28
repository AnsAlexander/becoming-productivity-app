const { app, BrowserWindow, protocol, session, Menu, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const config = require('./edition.json');
const { makeHandler } = require('./protocol.cjs');
app.setName(config.name);
const userData = path.join(app.getPath('appData'), config.dataFolder);
fs.mkdirSync(userData,{recursive:true});
app.setPath('userData',userData);
protocol.registerSchemesAsPrivileged([{scheme:'becoming',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
const origin = 'becoming://planner/';
let window;
function openWindow(){
  if(window && !window.isDestroyed()){window.show();window.focus();return;}
  window = new BrowserWindow({title:config.name,width:1330,height:900,minWidth:350,minHeight:580,backgroundColor:config.background,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
  window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  window.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(origin))e.preventDefault();});
  window.webContents.on('will-attach-webview',e=>e.preventDefault());
  window.on('closed',()=>{window=null;});
  window.loadURL(origin).catch(err=>dialog.showErrorBox('Unable to open Becoming',String(err)));
}
if(!app.requestSingleInstanceLock()){app.quit();}
else {
  app.on('second-instance',()=>{if(app.isReady())openWindow();});
  app.whenReady().then(()=>{
    protocol.handle('becoming',makeHandler(path.join(__dirname,'..','dist')));
    session.defaultSession.setPermissionRequestHandler((_c,_p,cb)=>cb(false));
    session.defaultSession.setPermissionCheckHandler(()=>false);
    session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,cb)=>cb({cancel:true}));
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      {role:'appMenu'}, {role:'editMenu'}, {role:'viewMenu',submenu:[{role:'reload'},{type:'separator'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{type:'separator'},{role:'togglefullscreen'}]}, {role:'windowMenu'}
    ]));
    openWindow();
    app.on('activate',openWindow);
  });
  app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
}
