import {describe,expect,it} from 'vitest';
import {selectImportedDanceClip} from './importedDance';
describe('external rigged dance selection',()=>{
 it('prefers Dance over Idle',()=>{expect(selectImportedDanceClip([{name:'Idle',duration:4},{name:'Happy Dance',duration:2.4}])?.name).toBe('Happy Dance')});
 it('recognizes the uploaded KinemIQ Action_-_dance clip',()=>{expect(selectImportedDanceClip([{name:'Action_-_dance',duration:1}])?.name).toBe('Action_-_dance')});
 it('accepts unnamed one-clip exports',()=>{expect(selectImportedDanceClip([{name:'animation_0',duration:3}])?.name).toBe('animation_0')});
 it('does not mistake only Idle for a dance',()=>{expect(selectImportedDanceClip([{name:'Idle',duration:4}])).toBeUndefined()});
});
