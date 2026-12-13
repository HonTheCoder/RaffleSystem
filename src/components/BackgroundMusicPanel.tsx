import {useRef} from 'react';
import {ArrowDownToLine,ChevronLeft,ChevronRight,Headphones,Pause,Play,Trash2,Upload,Volume2} from 'lucide-react';
import type {MusicController} from '../hooks/useBackgroundMusic';
import type {RepeatMode} from '../lib/musicLibrary';
export function BackgroundMusicPanel({music}:{music:MusicController}){
 const uploadRef=useRef<HTMLInputElement|null>(null);
 const current=music.songs.find(song=>song.id===music.selectedId);
 return <section className="panel bgmusic-panel" aria-labelledby="bg-music-title">
  <div className="panel-title"><div><h3 id="bg-music-title">Background music</h3><p>Your playlist, saved on this device. Music stays separate from raffle sound effects.</p></div><Headphones size={22} color="var(--primary)"/></div>
  <div className="bgmusic-upload"><div><strong>Import your own songs</strong><span>MP3, M4A, WAV, OGG, AAC or FLAC · maximum 40 MB per file</span></div><button type="button" className="small-primary" onClick={()=>uploadRef.current?.click()}><Upload size={16}/> Add music</button></div>
  <input ref={uploadRef} type="file" accept=".mp3,.m4a,.wav,.ogg,.oga,.opus,.aac,.flac,audio/*" multiple hidden onChange={e=>{void music.importFiles(e.target.files);e.target.value=''}}/>
  <div className="bgmusic-now"><span className="bgmusic-now-label">NOW SELECTED</span><strong title={current?.name}>{current?.name||'No music imported'}</strong><span className="bgmusic-help">{music.status==='playing'?'Playing in the background':music.status==='loading'?'Loading track…':music.songs.length?'Press Play when you are ready':'Add songs to create your event playlist'}</span></div>
  <div className="bgmusic-transport" role="group" aria-label="Background music playback">
   <button type="button" aria-label="Previous song" title="Previous song" disabled={!music.songs.length} onClick={music.previous}><ChevronLeft size={22}/></button>
   <button type="button" className="bgmusic-play" disabled={!music.songs.length} onClick={music.status==='playing'?music.pause:music.play} aria-label={music.status==='playing'?'Pause music':'Play music'}>{music.status==='playing'?<Pause size={21}/>:<Play size={21}/>}</button>
   <button type="button" aria-label="Next song" title="Next song" disabled={!music.songs.length} onClick={music.next}><ChevronRight size={22}/></button>
  </div>
  <label className="bgmusic-volume"><Volume2 size={19}/><span>Music volume</span><input type="range" min="0" max="100" step="5" value={Math.round(music.volume*100)} onChange={e=>music.setVolume(Number(e.target.value)/100)} aria-label="Background music volume"/><output>{Math.round(music.volume*100)}%</output></label>
  <div className="bgmusic-repeat"><span>After a song finishes</span><div role="group" aria-label="Playlist playback mode">{([['next','Next / stop'],['all','Loop all'],['one','Loop one']] as [RepeatMode,string][]).map(([mode,label])=><button type="button" key={mode} className={music.repeat===mode?'is-active':''} aria-pressed={music.repeat===mode} onClick={()=>music.setRepeat(mode)}>{label}</button>)}</div></div>
  <div className="bgmusic-list-label"><span>PLAYLIST · {music.songs.length} SONG{music.songs.length===1?'':'S'}</span><span>Tap a track to play it</span></div>
  <div className="bgmusic-tracks" role="list" aria-label="Imported songs">{music.songs.length?music.songs.map((song,i)=><div className={'bgmusic-track '+(song.id===music.selectedId?'is-selected':'')} role="listitem" key={song.id}><button type="button" className="bgmusic-track-select" onClick={()=>music.select(song.id)} aria-label={`Play ${song.name}`}><span className="bgmusic-track-number">{String(i+1).padStart(2,'0')}</span><span className="bgmusic-track-name" title={song.name}>{song.name}</span><small>{(song.size/1048576).toFixed(1)} MB</small></button><button type="button" className="bgmusic-remove" onClick={()=>void music.remove(song.id)} aria-label={`Remove ${song.name}`} title="Remove song"><Trash2 size={16}/></button></div>):<div className="bgmusic-empty"><Headphones size={24}/><span>Your imported music will appear here.</span></div>}</div>
  {music.error&&<div className="bgmusic-error" role="alert">{music.error}</div>}
  <p className="bgmusic-privacy"><ArrowDownToLine size={15}/> During the draw, music fades to 16% volume. At the winner reveal, it pauses so the existing fanfare and victory track take priority. It resumes when the winner dialog closes. Songs are stored only in this browser's IndexedDB and are not uploaded.</p>
 </section>;
}
