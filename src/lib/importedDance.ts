/** Locate an externally retargeted dance clip within a user-supplied GLB. */
export function selectImportedDanceClip<T extends {name:string;duration:number}>(clips:readonly T[]):T|undefined {
  const eligible=clips.filter(c=>Number.isFinite(c.duration)&&c.duration>0.1);
  return eligible.find(c=>/dance|groove|showtime|celebrat|hip.?hop|samba|shuffle/i.test(c.name))
    ?? eligible.find(c=>!/^(idle|tpose|t-pose|apose|a-pose|rest|reachpullrelease)$/i.test(c.name));
}
