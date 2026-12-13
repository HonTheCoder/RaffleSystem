/** Local-only, persistent background music. Nothing is uploaded to a server. */
export type StoredSong = {id:string;name:string;mime:string;size:number;addedAt:number;blob:Blob};
export type RepeatMode = 'next'|'all'|'one';
export type MusicPreferences = {selectedId:string|null;volume:number;repeat:RepeatMode};
export const MUSIC_PREFS_KEY='pullthelever:background-music:preferences';
export const DEFAULT_MUSIC_PREFS:MusicPreferences={selectedId:null,volume:0.55,repeat:'all'};
const DB='pullthelever-local-music';
const STORE='songs';
export const MAX_SONG_BYTES=40*1024*1024;
export const ALLOWED_EXTENSIONS=/\.(mp3|m4a|aac|wav|ogg|oga|opus|flac)$/i;
export function musicMime(name:string):string{const ext=name.split('.').pop()?.toLowerCase();return ({mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',flac:'audio/flac'} as Record<string,string>)[ext||'']||'application/octet-stream'}

export function validMusicFile(file:Pick<File,'name'|'size'|'type'>):string|null{
 if(!ALLOWED_EXTENSIONS.test(file.name))return `Unsupported file: ${file.name}. Choose MP3, M4A, WAV, OGG, AAC, or FLAC.`;
 if(file.size===0)return `Empty music file: ${file.name}`;
 if(file.size>MAX_SONG_BYTES)return `${file.name} is over 40 MB. Choose a smaller audio file.`;
 return null;
}
export function musicGain(volume:number,phase:'normal'|'duck'|'silent'):number{
 const level=Math.max(0,Math.min(1,volume));
 return level*(phase==='silent'?0:phase==='duck'?0.16:1);
}
export function nextSongId(ids:string[],current:string|null,mode:RepeatMode):string|null{
 if(!ids.length)return null;
 if(mode==='one'&&current&&ids.includes(current))return current;
 const index=ids.indexOf(current||'');
 if(index+1<ids.length)return ids[index+1];
 return mode==='all'?ids[0]:null;
}
export function previousSongId(ids:string[],current:string|null):string|null{
 if(!ids.length)return null;
 const index=ids.indexOf(current||'');
 return index>0?ids[index-1]:ids[ids.length-1];
}
function openDatabase():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('This browser does not support local music storage.'));return;}
  const request=indexedDB.open(DB,1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE,{keyPath:'id'});};
  request.onerror=()=>reject(request.error||new Error('Unable to open music storage.'));
  request.onsuccess=()=>resolve(request.result);
 });
}
async function operation<T>(mode:IDBTransactionMode,fn:(store:IDBObjectStore,resolve:(value:T)=>void,reject:(error:Error)=>void)=>void):Promise<T>{
 const db=await openDatabase();
 return new Promise<T>((resolve,reject)=>{
  const tx=db.transaction(STORE,mode);
  let completed=false;
  const finish=(value:T)=>{if(!completed){completed=true;resolve(value)}};
  const fail=(error:Error)=>{if(!completed){completed=true;reject(error)}};
  tx.onabort=()=>fail(tx.error||new Error('Music storage transaction aborted.'));
  tx.onerror=()=>fail(tx.error||new Error('Music storage transaction failed.'));
  tx.oncomplete=()=>db.close();
  try{fn(tx.objectStore(STORE),finish,fail)}catch(e){db.close();fail(e instanceof Error?e:new Error('Music storage error.'))}
 });
}
export const getMusic=()=>operation<StoredSong[]>('readonly',(store,done,fail)=>{const req=store.getAll();req.onsuccess=()=>done(req.result as StoredSong[]);req.onerror=()=>fail(req.error||new Error('Music list unavailable.'));});
export const saveMusic=(song:StoredSong)=>operation<void>('readwrite',(store,done,fail)=>{const req=store.put(song);req.onsuccess=()=>done();req.onerror=()=>fail(req.error||new Error('Could not save song.'));});
export const deleteMusic=(id:string)=>operation<void>('readwrite',(store,done,fail)=>{const req=store.delete(id);req.onsuccess=()=>done();req.onerror=()=>fail(req.error||new Error('Could not delete song.'));});
export const clearMusic=()=>operation<void>('readwrite',(store,done,fail)=>{const req=store.clear();req.onsuccess=()=>done();req.onerror=()=>fail(req.error||new Error('Could not clear songs.'));});
export function readMusicPreferences():MusicPreferences{
 try{const saved=JSON.parse(localStorage.getItem(MUSIC_PREFS_KEY)||'null') as Partial<MusicPreferences>|null;
  return {selectedId:typeof saved?.selectedId==='string'?saved.selectedId:null,volume:typeof saved?.volume==='number'?Math.max(0,Math.min(1,saved.volume)):DEFAULT_MUSIC_PREFS.volume,repeat:saved?.repeat==='one'||saved?.repeat==='next'||saved?.repeat==='all'?saved.repeat:DEFAULT_MUSIC_PREFS.repeat};
 }catch{return {...DEFAULT_MUSIC_PREFS}}
}
