import {useEffect,useRef} from 'react';
import * as THREE from 'three';

type Props={active:boolean;celebrating:boolean;primary:string;secondary:string;enabled:boolean};
/** Decorative-only 3D. Selection occurs independently in App.draw(), before animation. */
export function RaffleSphere({active,celebrating,primary,secondary,enabled}:Props){
 const host=useRef<HTMLDivElement>(null);
 const state=useRef({active,celebrating,enabled});
 useEffect(()=>{state.current={active,celebrating,enabled}},[active,celebrating,enabled]);
 useEffect(()=>{
  const mount=host.current;if(!mount)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(reduce.matches||!enabled)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.domElement.className='stage-canvas';renderer.domElement.setAttribute('aria-hidden','true');
  mount.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(0,0,9.3);
  const group=new THREE.Group();scene.add(group);
  const colorA=new THREE.Color(primary),colorB=new THREE.Color(secondary);
  const shell=new THREE.Mesh(new THREE.SphereGeometry(2.05,48,32),new THREE.MeshPhysicalMaterial({color:colorB,transparent:true,opacity:.075,metalness:.1,roughness:.16,side:THREE.DoubleSide,depthWrite:false}));group.add(shell);
  const rings:THREE.Mesh[]=[];
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(2.18+i*.17,.009+i*.003,8,150),new THREE.MeshBasicMaterial({color:i===1?colorA:colorB,transparent:true,opacity:.38}));ring.rotation.set(i*.72+.25,i*.64+.25,i*.45);group.add(ring);rings.push(ring);}
  const count=520,coords=new Float32Array(count*3),colors=new Float32Array(count*3);
  for(let i=0;i<count;i++){const z=1-2*(i+.5)/count;const phi=i*2.399963229728653;const r=Math.sqrt(1-z*z);const radius=.3+1.6*Math.sqrt((i*37%count)/count);coords[i*3]=Math.cos(phi)*r*radius;coords[i*3+1]=Math.sin(phi)*r*radius;coords[i*3+2]=z*radius;const c=i%3===0?colorA:colorB;colors.set([c.r,c.g,c.b],i*3);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(coords,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const points=new THREE.Points(geometry,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));group.add(points);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.85,2),new THREE.MeshBasicMaterial({color:colorA,wireframe:true,transparent:true,opacity:.19}));group.add(core);
  const resize=()=>{const width=mount.clientWidth,height=mount.clientHeight;if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(mount);resize();
  const clock=new THREE.Clock();let frame=0;
  const animate=()=>{frame=requestAnimationFrame(animate);if(document.hidden)return;const delta=Math.min(clock.getDelta(),.05);const speed=state.current.active?1.35:state.current.celebrating ? .42 : .13;group.rotation.y+=delta*speed;group.rotation.x+=delta*speed*.24;core.rotation.z-=delta*.18;rings.forEach((ring,i)=>{ring.rotation.z+=delta*(i%2?-.13:.1)*(state.current.active?3:1)});const t=performance.now()*.001;group.scale.setScalar(1+Math.sin(t*1.5)*.025+(state.current.active?.05:0));renderer.render(scene,camera);};animate();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();geometry.dispose();shell.geometry.dispose();(shell.material as THREE.Material).dispose();core.geometry.dispose();(core.material as THREE.Material).dispose();rings.forEach(r=>{r.geometry.dispose();(r.material as THREE.Material).dispose()});(points.material as THREE.Material).dispose();renderer.dispose();renderer.domElement.remove();};
 },[primary,secondary,enabled]);
 return <div ref={host} className="stage-3d" aria-hidden="true"><div className="stage-fallback"/></div>;
}
