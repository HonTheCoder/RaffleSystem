import {useCallback,useEffect,useRef,useState} from 'react';
import {clearMusic,deleteMusic,getMusic,musicGain,DEFAULT_MUSIC_PREFS,MUSIC_PREFS_KEY,nextSongId,previousSongId,readMusicPreferences,saveMusic,validMusicFile,musicMime,type MusicPreferences,type StoredSong,type RepeatMode} from '../lib/musicLibrary';

type AudioState = 'idle'|'playing'|'paused'|'loading';
export function useBackgroundMusic(phase:'normal'|'duck'|'silent'){
 const [songs,setSongs]=useState<StoredSong[]>([]);
 const songsRef=useRef<StoredSong[]>([]);
 const [prefs,setPrefs]=useState<MusicPreferences>(readMusicPreferences);
 const prefsRef=useRef(prefs);
 const [status,setStatus]=useState<AudioState>('idle');
 const [error,setError]=useState('');
 const [ready,setReady]=useState(false);
 const audioRef=useRef<HTMLAudioElement|null>(null);
 const urlRef=useRef<string|null>(null);
 const desiredPlayRef=useRef(false);
 const phaseRef=useRef(phase);
 const resumeOnRestoreRef=useRef(false);
 const rampRef=useRef<number|undefined>(undefined);
 const playRef=useRef<(id:string)=>void>(()=>{});
 const updatePreferences=useCallback((patch:Partial<MusicPreferences>)=>setPrefs(old=>({...old,...patch})),[]);
 useEffect(()=>{prefsRef.current=prefs;try{localStorage.setItem(MUSIC_PREFS_KEY,JSON.stringify(prefs))}catch{/* local quota or privacy */}},[prefs]);
 useEffect(()=>{songsRef.current=songs},[songs]);
 useEffect(()=>{
  let active=true;
  void getMusic().then(rows=>{if(active){const ordered=rows.sort((a,b)=>a.addedAt-b.addedAt);songsRef.current=ordered;setSongs(ordered);setReady(true);const current=prefsRef.current.selectedId;if(current&&!ordered.some(s=>s.id===current))updatePreferences({selectedId:ordered[0]?.id||null});else if(!current&&ordered.length)updatePreferences({selectedId:ordered[0].id});}}).catch(e=>{if(active){setReady(true);setError(e instanceof Error?e.message:'Could not open local music library.')}});
  return()=>{active=false;desiredPlayRef.current=false;if(rampRef.current!==undefined)cancelAnimationFrame(rampRef.current);audioRef.current?.pause();if(urlRef.current)URL.revokeObjectURL(urlRef.current)};
 },[updatePreferences]);
 const setGain=useCallback((target:number)=>{
  const audio=audioRef.current;if(!audio)return;
  if(rampRef.current!==undefined)cancelAnimationFrame(rampRef.current);
  const begin=audio.volume;const start=performance.now();const duration=300;
  const step=(now:number)=>{const t=Math.min(1,(now-start)/duration);const smoothed=t*t*(3-2*t);audio.volume=Math.max(0,Math.min(1,begin+(target-begin)*smoothed));if(t<1)rampRef.current=requestAnimationFrame(step);else rampRef.current=undefined};
  rampRef.current=requestAnimationFrame(step);
 },[]);
 const playTrack=useCallback((id:string)=>{
  const song=songsRef.current.find(item=>item.id===id);
  if(!song){setError('The selected song is missing.');return}
  if(!audioRef.current){
   const audio=new Audio();audio.preload='auto';
   audio.onerror=()=>{setError('Browser could not play this audio format. Try an MP3.');setStatus('paused');desiredPlayRef.current=false};
   audio.onended=()=>{const ids=songsRef.current.map(s=>s.id);const next=nextSongId(ids,prefsRef.current.selectedId,prefsRef.current.repeat);if(next)playRef.current(next);else{desiredPlayRef.current=false;setStatus('paused')}};
   audioRef.current=audio;
  }
  const audio=audioRef.current;
  audio.pause();if(urlRef.current){URL.revokeObjectURL(urlRef.current);urlRef.current=null}
  const url=URL.createObjectURL(song.blob);urlRef.current=url;audio.src=url;audio.load();
  prefsRef.current={...prefsRef.current,selectedId:id};updatePreferences({selectedId:id});
  desiredPlayRef.current=true;resumeOnRestoreRef.current=false;setError('');
  audio.volume=musicGain(prefsRef.current.volume,phaseRef.current);
  if(phaseRef.current==='silent'){setStatus('paused');resumeOnRestoreRef.current=true;return}
  setStatus('loading');
  void audio.play().then(()=>setStatus('playing')).catch(()=>{desiredPlayRef.current=false;setStatus('paused');setError('Tap Play to start music. Your browser may require a user gesture.')});
 },[updatePreferences]);
 playRef.current=playTrack;
 const play=useCallback(()=>{
  const audio=audioRef.current;
  if(audio&&prefsRef.current.selectedId&&audio.src){
   desiredPlayRef.current=true;setError('');
   if(phaseRef.current==='silent'){resumeOnRestoreRef.current=true;setStatus('paused');return}
   void audio.play().then(()=>setStatus('playing')).catch(()=>{setStatus('paused');setError('Tap Play again to enable audio playback.')});
   return;
  }
  const id=prefsRef.current.selectedId||songsRef.current[0]?.id;
  if(id)playTrack(id);
 },[playTrack]);
 const pause=useCallback(()=>{desiredPlayRef.current=false;resumeOnRestoreRef.current=false;audioRef.current?.pause();setStatus('paused')},[]);
 const next=useCallback(()=>{const ids=songsRef.current.map(s=>s.id);const idx=ids.indexOf(prefsRef.current.selectedId||'');const id=idx+1<ids.length?ids[idx+1]:ids[0];if(id)playTrack(id)},[playTrack]);
 const previous=useCallback(()=>{const id=previousSongId(songsRef.current.map(s=>s.id),prefsRef.current.selectedId);if(id)playTrack(id)},[playTrack]);
 const select=useCallback((id:string)=>{playTrack(id)},[playTrack]);
 const setVolume=useCallback((v:number)=>updatePreferences({volume:Math.max(0,Math.min(1,v))}),[updatePreferences]);
 const setRepeat=useCallback((repeat:RepeatMode)=>updatePreferences({repeat}),[updatePreferences]);
 useEffect(()=>{
  const prev=phaseRef.current;phaseRef.current=phase;
  const audio=audioRef.current;
  if(!audio)return;
  if(phase==='silent'){
   if(prev!=='silent'){resumeOnRestoreRef.current=desiredPlayRef.current&&!audio.paused;audio.pause();setStatus('paused')}
   audio.volume=0;
  }else{
   setGain(musicGain(prefsRef.current.volume,phase));
   if(prev==='silent'&&resumeOnRestoreRef.current&&desiredPlayRef.current){resumeOnRestoreRef.current=false;void audio.play().then(()=>setStatus('playing')).catch(()=>{setStatus('paused');setError('Tap Play to resume background music.')})}
  }
 },[phase,setGain]);
 useEffect(()=>{setGain(musicGain(prefs.volume,phaseRef.current))},[prefs.volume,setGain]);
 const importFiles=useCallback(async(files:FileList|null)=>{
  if(!files?.length)return;
  setError('');const valid:File[]=[];const problems:string[]=[];
  for(const file of Array.from(files)){const issue=validMusicFile(file);if(issue)problems.push(issue);else valid.push(file)}
  const added:StoredSong[]=[];
  for(const file of valid){const mime=file.type||musicMime(file.name);const song:StoredSong={id:crypto.randomUUID(),name:file.name.replace(/\.[^.]+$/,'').slice(0,120),mime,size:file.size,addedAt:Date.now()+added.length,blob:file.type?file:new Blob([file],{type:mime})};try{await saveMusic(song);added.push(song)}catch(e){problems.push(`Could not save ${file.name}: ${e instanceof Error?e.message:'Storage full or unavailable.'}`)}}
  if(added.length){const updated=[...songsRef.current,...added];songsRef.current=updated;setSongs(updated);if(!prefsRef.current.selectedId)updatePreferences({selectedId:added[0].id})}
  if(problems.length)setError(problems.slice(0,3).join(' '));
  return added.length;
 },[updatePreferences]);
 const remove=useCallback(async(id:string)=>{
  try{await deleteMusic(id)}catch(e){setError(e instanceof Error?e.message:'Unable to remove song.');return}
  const remaining=songsRef.current.filter(s=>s.id!==id);songsRef.current=remaining;setSongs(remaining);
  if(prefsRef.current.selectedId===id){pause();audioRef.current?.removeAttribute('src');audioRef.current?.load();if(urlRef.current){URL.revokeObjectURL(urlRef.current);urlRef.current=null}updatePreferences({selectedId:remaining[0]?.id||null})}
 },[pause,updatePreferences]);
 const clearAll=useCallback(async()=>{
  pause();audioRef.current?.removeAttribute('src');if(urlRef.current){URL.revokeObjectURL(urlRef.current);urlRef.current=null}
  await clearMusic();songsRef.current=[];setSongs([]);setPrefs({...DEFAULT_MUSIC_PREFS});localStorage.removeItem(MUSIC_PREFS_KEY);setError('');
 },[pause]);
 return {songs,selectedId:prefs.selectedId,volume:prefs.volume,repeat:prefs.repeat,status,error,ready,play,pause,next,previous,select,setVolume,setRepeat,importFiles,remove,clearAll};
}
export type MusicController=ReturnType<typeof useBackgroundMusic>;
