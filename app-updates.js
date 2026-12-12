export const APP_VERSION='19';

// Reload only after the owner has finished and saved the current action.
export function startGameUpdates({serviceWorker,windowTarget,documentTarget,canReload,beforeReload,reload,onStatus=()=>{},every=setInterval,cancel=clearInterval}){
  let controlled=!!serviceWorker?.controller,pending=false,reloading=false,registration,checking,pendingTimer;
  const status=message=>onStatus(`Version ${APP_VERSION} · ${message}`);
  function apply(){
    if(!pending||reloading||documentTarget.visibilityState==='hidden'||!canReload())return;
    if(beforeReload()===false){status('Could not save · reload postponed');return;}
    reloading=true;if(pendingTimer)cancel(pendingTimer);status('Loading your saved adventure…');reload();
  }
  function reloadGame(){pending=true;status('Update ready · finish your move and close panels');pendingTimer??=every(apply,1000);apply();}
  serviceWorker?.addEventListener('controllerchange',()=>{if(controlled)reloadGame();else controlled=true;});
  const ready=serviceWorker?Promise.resolve().then(()=>serviceWorker.register('./sw.js',{updateViaCache:'none'})).then(value=>registration=value).catch(()=>null):Promise.resolve(null);
  async function check(){
    if(checking)return checking;
    checking=(async()=>{
      status('Checking for updates…');const reg=registration||await ready;
      if(!reg){status('Automatic updates unavailable · use Reload game');return false;}
      try{await reg.update();status(pending?'Update ready · finish your move and close panels':reg.installing?'Downloading update…':'Update check complete');return true;}
      catch{status('Cannot check now · your saved game still works');return false;}
    })();
    try{return await checking;}finally{checking=null;}
  }
  documentTarget.addEventListener('visibilitychange',()=>{if(documentTarget.visibilityState!=='hidden'){apply();check();}});
  windowTarget.addEventListener('online',check);
  every(()=>{if(documentTarget.visibilityState!=='hidden')check();},300000);
  check();
  return {check,reloadGame};
}
