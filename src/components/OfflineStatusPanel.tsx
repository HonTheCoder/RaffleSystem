import {useEffect,useState} from 'react';
import {Download,WifiOff,CheckCircle2} from 'lucide-react';
export function OfflineStatusPanel(){
 const [ready,setReady]=useState(false);
 const [installPrompt,setInstallPrompt]=useState<Event|null>(null);
 const [installed,setInstalled]=useState(false);
 useEffect(()=>{
  const onReady=()=>{
   const worker=navigator.serviceWorker?.controller;
   if(!worker)return;
   const channel=new MessageChannel();
   channel.port1.onmessage=(event:MessageEvent<{ready:boolean}>)=>{setReady(event.data.ready);channel.port1.close()};
   worker.postMessage({type:'CHECK_OFFLINE'},[channel.port2]);
  };
  const onInstall=(e:Event)=>{e.preventDefault();setInstallPrompt(e)};
  const onInstalled=()=>{setInstalled(true);setInstallPrompt(null)};
  window.addEventListener('pullthelever:offline-ready',onReady);window.addEventListener('beforeinstallprompt',onInstall);window.addEventListener('appinstalled',onInstalled);
  if(navigator.serviceWorker?.controller)onReady();
  navigator.serviceWorker?.addEventListener('controllerchange',onReady);
  return()=>{navigator.serviceWorker?.removeEventListener('controllerchange',onReady);window.removeEventListener('pullthelever:offline-ready',onReady);window.removeEventListener('beforeinstallprompt',onInstall);window.removeEventListener('appinstalled',onInstalled)};
 },[]);
 const install=()=>{if(!installPrompt)return;const event=installPrompt as Event & {prompt:()=>Promise<void>};void event.prompt();setInstallPrompt(null)};
 return <section className="panel bgmusic-offline" aria-label="Offline availability"><div className="panel-title"><div><h3>Offline access</h3><p>Run your raffle even when the internet is unavailable.</p></div>{ready?<CheckCircle2 size={22} color="var(--primary)"/>:<WifiOff size={22} color="var(--secondary)"/>}</div><p className="bgmusic-offline-status">{installed?'App installed on this device.':ready?'App files cached for offline use.':'In production, open the website once while online to cache the app and its bundled 3D/audio assets.'}</p>{installPrompt&&<button className="small-primary" onClick={install}><Download size={16}/> Install PULLTHELEVER</button>}<p className="bgmusic-offline-note">On iPhone/iPad: Safari → Share → Add to Home Screen. This works on HTTPS (or localhost with the dev server running); offline access must be prepared while online. Imported songs and participant data stay on this device.</p></section>;
}
