import {describe,it,expect} from 'vitest';
import {musicGain,nextSongId,previousSongId,validMusicFile} from './musicLibrary';
describe('offline playlist rules',()=>{
 it('ducks on draw and silences on winner',()=>{expect(musicGain(.5,'normal')).toBe(.5);expect(musicGain(.5,'duck')).toBeCloseTo(.08);expect(musicGain(.5,'silent')).toBe(0)});
 it('advances then stops in Next mode',()=>{expect(nextSongId(['a','b'],'a','next')).toBe('b');expect(nextSongId(['a','b'],'b','next')).toBe(null)});
 it('repeats playlist and current song',()=>{expect(nextSongId(['a','b'],'b','all')).toBe('a');expect(nextSongId(['a','b'],'b','one')).toBe('b')});
 it('previous wraps to final track',()=>expect(previousSongId(['a','b'],'a')).toBe('b'));
 it('rejects non-audio and oversized imports',()=>{expect(validMusicFile({name:'notes.csv',size:100,type:'text/csv'})).toMatch(/Unsupported/);expect(validMusicFile({name:'song.mp3',size:41*1024*1024,type:'audio/mpeg'})).toMatch(/over 40/);expect(validMusicFile({name:'song.mp3',size:100,type:'audio/mpeg'})).toBe(null)});
});
