'use strict';
// A local-only Windows player for the same canvas that the combat tests run.
const {app,BrowserWindow,Menu}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const testing=process.argv.includes('--self-test');
const page=pathToFileURL(path.join(__dirname,'game.html')).href;
let win;
app.setAppUserModelId('Sumilys.CrimsonEcho');
app.setPath('userData',testing?fs.mkdtempSync(path.join(os.tmpdir(),'CrimsonEchoQA-')):path.join(app.getPath('appData'),'CrimsonEcho'));
if(!testing&&!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{
 if(win){if(win.isMinimized())win.restore();win.show();win.focus()}
});
function finish(result){
 if(!testing)return;
 fs.writeFileSync(path.join(path.dirname(process.execPath),'self-test.json'),JSON.stringify(result,null,2));
 app.exit(result.ok?0:1)
}
async function selfTest(){
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const status={};
  const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
  const wait=ms=>new Promise(done=>setTimeout(done,ms));
  const until=async(key)=>{for(let i=0;i<100&&score.live?.key!==key;i++)await wait(50);return score.live?.key===key};
  status.home=phase==='home'&&document.images.length>40&&[...document.images].every(i=>i.naturalWidth);
  status.homeMusic=await until('Home')&&audio.state==='running';
  status.isolated=typeof require==='undefined'&&typeof process==='undefined';
  key('ArrowDown');key('ArrowDown');key('Enter');key('Digit2');key('KeyT');
  status.camp=phase==='camp'&&await until('Camp');
  key('ArrowRight');key('KeyE');key('KeyF');key('Enter');
  status.combat=phase==='play'&&activeName()==='贯星一矢'&&p.promotion==='stars';
  key('KeyD');requestSkill(foes[0]);for(let i=0;i<45;i++)tick(1/60);
  render();syncScore();
  status.skill=stats.casts===1&&p.skillCD>0&&!score.live;
  key('KeyN');status.save=JSON.parse(localStorage.getItem(journeyStore)).sound===false;
  return {ok:Object.values(status).every(Boolean),...status}
 })()`,true);
 finish(result)
}
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null);
 win=new BrowserWindow({width:1280,height:720,useContentSize:true,minWidth:800,minHeight:480,
  show:false,autoHideMenuBar:true,backgroundColor:'#0c090b',title:'绯月回响',
  webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,devTools:false,
   webSecurity:true,autoplayPolicy:'no-user-gesture-required',backgroundThrottling:!testing}});
 const web=win.webContents;
 web.session.setPermissionRequestHandler((wc,permission,cb)=>cb(false));
 web.session.setPermissionCheckHandler(()=>false);
 web.session.webRequest.onBeforeRequest((details,cb)=>{
  cb({cancel:details.url!==page&&!details.url.startsWith('data:')})
 });
 web.setWindowOpenHandler(()=>({action:'deny'}));
 web.on('will-navigate',event=>event.preventDefault());
 web.on('before-input-event',(event,input)=>{
  if(input.type==='keyDown'&&!input.isAutoRepeat&&input.key==='F11'){
   event.preventDefault();win.setFullScreen(!win.isFullScreen())
  }
 });
 if(testing){
  setTimeout(()=>finish({ok:false,error:'timeout'}),35000).unref();
  web.once('did-finish-load',()=>selfTest().catch(err=>finish({ok:false,error:err.message.slice(0,350)})))
 }else win.once('ready-to-show',()=>{win.center();win.show()});
 win.loadURL(page).catch(()=>{if(testing)finish({ok:false,error:'missing game.html'});else app.quit()});
 win.on('closed',()=>{win=null})
});
app.on('window-all-closed',()=>app.quit());
