import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { celebrationPose, easeBetween, leverPullAmount, limitedJointAngle, solveReach } from '../lib/hostMotion';
import { getHostMood, type HostMood } from '../lib/hostMood';
import { selectImportedDanceClip } from '../lib/importedDance';
import type { HostDanceClip } from '../lib/winnerDance';
import type { WinnerPresentationPhase } from '../lib/drawSequence';

type Phase = 'idle' | 'pull' | 'spin' | 'celebrate' | 'victory';
type Props = { phase: Phase; accent: string; dance: boolean; expressions: boolean; presentation?: boolean; presentationStage?: WinnerPresentationPhase; presentationMotion?: boolean; presentationDance?: HostDanceClip };
/**
 * Presentation only. The secure draw is selected by App before the pull begins.
 * The lever, hand target, and Host share ONE Three.js coordinate system.
 */
export function HostCharacter3D({ phase, accent, dance, expressions, presentation = false, presentationStage = 'dance', presentationMotion = true, presentationDance }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  const stageRef = useRef(presentationStage);
  const motionRef = useRef(presentationMotion);
  const [error, setError] = useState('');
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { stageRef.current = presentationStage; }, [presentationStage]);
  useEffect(() => { motionRef.current = presentationMotion; }, [presentationMotion]);

  useEffect(() => {
    const root = mount.current;
    if (!root) return;
    let running = true;
    let frame = 0;
    let observer: ResizeObserver | undefined;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setError('WebGL unavailable. The raffle still works without the 3D presenter.');
      return;
    }

    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.38;
    renderer.setClearColor(0x000000, 0);
    root.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x48506a, 2.6));
    const key = new THREE.DirectionalLight(0xfff2d9, 3.0);
    key.position.set(-3, 6, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x90aaff, 2.0);
    rim.position.set(4, 4, -4);
    scene.add(rim);

    const camera = new THREE.OrthographicCamera(-2.5, 2.5, 2.4, -2.4, 0.1, 100);
    camera.position.set(presentation ? 0 : -0.06, 1.75, 11);
    camera.lookAt(presentation ? 0 : -0.06, 1.75, 0);

    const resize = () => {
      if (!root.clientWidth || !root.clientHeight) return;
      const aspect = root.clientWidth / root.clientHeight;
      // Allow extra room for the full jump and extended hand; no crop at the screen edge.
      const height = presentation ? Math.max(4.30, 3.45 / aspect) : Math.max(4.55, 4.9 / aspect);
      const width = height * aspect;
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(root.clientWidth, root.clientHeight, false);
    };
    observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();

    const metal = new THREE.MeshStandardMaterial({ color: 0xb6c3d1, metalness: 0.9, roughness: 0.2 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x293242, metalness: 0.6, roughness: 0.31 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xf6bf45, metalness: 0.68, roughness: 0.18, emissive: new THREE.Color(accent), emissiveIntensity: 0.06 });
    const materials = [metal, darkMetal, gold];
    const lever = new THREE.Group();
    scene.add(lever);
    lever.visible = !presentation;
    // The pivot is at the MACHINE SIDE. This group is inside the same 3D viewport as the hand.
    const pivotX = -1.00;
    const pivotY = 1.26;
    lever.position.set(pivotX, pivotY, 0.25);
    const box = (parent: THREE.Object3D, w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) => {
      const obj = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    };
    // A metal bracket protrudes from the reel housing into the character viewport.
    box(lever, 0.6, 0.40, 0.27, darkMetal, -0.28, -0.02, 0);
    box(lever, 0.07, 0.40, 0.31, gold, -0.55, -0.02, 0.02);
    const pivotDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.24, 30), metal);
    pivotDisc.rotation.x = Math.PI / 2;
    pivotDisc.position.z = 0.21;
    lever.add(pivotDisc);
    const pivotCap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.25, 28), gold);
    pivotCap.rotation.x = Math.PI / 2;
    pivotCap.position.z = 0.28;
    lever.add(pivotCap);

    const handle = new THREE.Group();
    handle.position.set(0, 0, 0.36);
    lever.add(handle);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.068, 1.08, 20), metal);
    stem.position.set(0.20, 0.5, 0);
    stem.rotation.z = -Math.atan2(0.4, 1.0);
    handle.add(stem);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 22), gold);
    ball.position.set(0.40, 1.00, 0);
    handle.add(ball);
    const gripWorld = new THREE.Vector3();

    const actor = new THREE.Group();
    actor.position.x = presentation ? 0 : 0.55;
    scene.add(actor);

    // These are actual Three.js meshes, not OS/keyboard emoji glyphs or flat DOM images.
    // The bubble follows the actor; heart-eyes celebrate the chosen winner and linger afterward.
    const moodCloud = new THREE.Group();
    moodCloud.position.set(1.02, 3.30, 0.48);
    actor.add(moodCloud);
    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf5f4fa, metalness: 0.05, roughness: 0.19, clearcoat: 0.8,
    });
    const inkMaterial = new THREE.MeshStandardMaterial({ color: 0x1c2030, roughness: 0.65 });
    const moodFaces = { happy: new THREE.Group(), hearts: new THREE.Group() };
    const smile = (parent: THREE.Object3D) => {
      const points = [
        new THREE.Vector3(-0.16, -0.045, 0.219),
        new THREE.Vector3(0, -0.14, 0.255),
        new THREE.Vector3(0.16, -0.045, 0.219),
      ];
      parent.add(new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, 0.02, 8),
        inkMaterial,
      ));
    };
    const heartOutline = new THREE.Shape();
    heartOutline.moveTo(0, -0.078);
    heartOutline.bezierCurveTo(-0.045, -0.044, -0.112, 0.018, -0.088, 0.066);
    heartOutline.bezierCurveTo(-0.069, 0.113, -0.018, 0.105, 0, 0.068);
    heartOutline.bezierCurveTo(0.018, 0.105, 0.069, 0.113, 0.088, 0.066);
    heartOutline.bezierCurveTo(0.112, 0.018, 0.045, -0.044, 0, -0.078);
    const heartGeometry = new THREE.ExtrudeGeometry(heartOutline, {
      depth: 0.032, bevelEnabled: true, bevelSize: 0.012,
      bevelThickness: 0.009, bevelSegments: 3, curveSegments: 16, steps: 1,
    });
    const heartMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xff467b, metalness: 0.06, roughness: 0.24, clearcoat: 0.95,
      emissive: 0x8e1538, emissiveIntensity: 0.31,
    });
    const cheekMaterial = new THREE.MeshStandardMaterial({
      color: 0xff8eac, roughness: 0.35, transparent: true, opacity: 0.84,
    });
    for (const [kind, group] of Object.entries(moodFaces)) {
      const isHearts = kind === 'hearts';
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.36, 36, 28), shellMaterial);
      shell.scale.set(1.13, 1, 0.63);
      group.add(shell);
      for (const x of [-0.135, 0.135]) {
        if (isHearts) {
          // Volumetric beveled hearts, not Unicode/OS emoji and not flat sprites.
          const eye = new THREE.Mesh(heartGeometry, heartMaterial);
          eye.position.set(x, 0.068, 0.211);
          eye.rotation.z = x < 0 ? 0.10 : -0.10;
          group.add(eye);
          const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), cheekMaterial);
          cheek.scale.set(1.25, 0.38, 0.22);
          cheek.position.set(x * 1.61, -0.078, 0.173);
          group.add(cheek);
        } else {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.039, 18, 12), inkMaterial);
          eye.scale.set(0.86, 1.23, 0.6);
          eye.position.set(x, 0.065, 0.222);
          group.add(eye);
          const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.105, 5, 12), inkMaterial);
          brow.rotation.z = Math.PI / 2 + (x < 0 ? -0.23 : 0.23);
          brow.position.set(x, 0.184, 0.222);
          group.add(brow);
        }
      }
      smile(group);
      moodCloud.add(group);
    }
    // Small spherical thought trail makes the expression read as a floating 3D thought.
    for (const [x, y, r] of [[-0.48, -0.45, 0.045], [-0.34, -0.32, 0.072]] as const) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), shellMaterial);
      dot.position.set(x, y, -0.08);
      moodCloud.add(dot);
    }
    moodCloud.visible = false;
    let host: THREE.Object3D | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let importedDance: THREE.AnimationAction | null = null;
    let importedDanceLoaded = false;
    let shoulder: THREE.Object3D | undefined;
    let elbow: THREE.Object3D | undefined;
    let wrist: THREE.Object3D | undefined;
    let freeShoulder: THREE.Object3D | undefined;
    let freeElbow: THREE.Object3D | undefined;
    let leftKnee: THREE.Object3D | undefined;
    let rightKnee: THREE.Object3D | undefined;
    let leftHip: THREE.Object3D | undefined;
    let rightHip: THREE.Object3D | undefined;
    let head: THREE.Object3D | undefined;
    const rest = new Map<THREE.Object3D, THREE.Quaternion>();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const targetQuaternion = new THREE.Quaternion();
    const offsetQuaternion = new THREE.Quaternion();
    let previous: Phase = phaseRef.current;
    let elapsed = 0;
    let t = 0;
    let heartHoldUntil = -1;
    let previousMood: HostMood = 'none';
    let moodStartedAt = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const trackJoint = (bone: THREE.Object3D | undefined) => {
      if (bone) rest.set(bone, bone.quaternion.clone());
    };

    // Blend toward bounded joint targets smoothly, including when a draw is interrupted.
    const moveJoint = (bone: THREE.Object3D | undefined, angle: number, dt: number) => {
      if (!bone) return;
      const neutral = rest.get(bone);
      if (!neutral) return;
      offsetQuaternion.setFromAxisAngle(zAxis, angle);
      targetQuaternion.copy(neutral).multiply(offsetQuaternion);
      bone.quaternion.slerp(targetQuaternion, 1 - Math.exp(-13 * dt));
    };

    // Optional user-retargeted GLB from a CC0 dance library. Fall back safely if absent.
    const regularModel = '/models/FAIRDRAW-Host-Free-Rigged.glb';
    const danceModel = '/models/PULLTHELEVER-Host-3-Dances.glb';
    const loadHost = (path: string, custom: boolean) => new GLTFLoader().load(path, (gltf) => {
      if(custom && !gltf.animations.some(clip => clip.name === presentationDance)){loadHost(regularModel,false);return;}
      if (!running) return;
      host = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(host);
      const size = bounds.getSize(new THREE.Vector3());
      if (!Number.isFinite(size.y) || size.y < 0.01) {
        setError('The Host model has invalid dimensions.');
        return;
      }
      const scale = 3.08 / size.y;
      host.scale.setScalar(scale);
      const center = bounds.getCenter(new THREE.Vector3());
      host.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      actor.add(host);

      // GLB bone labels are based on the model's front-facing view.
      shoulder = host.getObjectByName('LeftShoulder');
      elbow = host.getObjectByName('LeftElbow');
      wrist = host.getObjectByName('LeftWrist');
      freeShoulder = host.getObjectByName('RightShoulder');
      freeElbow = host.getObjectByName('RightElbow');
      leftKnee = host.getObjectByName('LeftKnee');
      rightKnee = host.getObjectByName('RightKnee');
      leftHip = host.getObjectByName('LeftHip');
      rightHip = host.getObjectByName('RightHip');
      head = host.getObjectByName('Head');
      for (const joint of [shoulder, elbow, freeShoulder, freeElbow, leftKnee, rightKnee, leftHip, rightHip, head]) trackJoint(joint);

      const idleClip = gltf.animations.find(a => a.name === 'Idle');
      const danceClip = custom ? gltf.animations.find(clip => clip.name === presentationDance) ?? selectImportedDanceClip(gltf.animations) : undefined;
      if(danceClip && presentation && motionRef.current && !reducedMotion){
        mixer = new THREE.AnimationMixer(host);
        importedDance = mixer.clipAction(danceClip);
        // Keep the *actual exported dance* looping for as long as the modal
        // remains open, even after the winner's name appears.
        importedDance.setLoop(THREE.LoopRepeat, Infinity);
        importedDance.clampWhenFinished = false;
        importedDance.timeScale = 1;
        importedDance.play();
        importedDanceLoaded = true;
      }else if(idleClip){
        mixer = new THREE.AnimationMixer(host);
        mixer.clipAction(idleClip).setLoop(THREE.LoopRepeat, Infinity).play();
      }
      setError('');
    }, undefined, () => {
      if(!running)return;
      if(custom){loadHost(regularModel,false);return;}
      setError('Unable to load the Host model. Check public/models.');
    });
    loadHost(presentation && motionRef.current && !reducedMotion ? danceModel : regularModel, presentation && motionRef.current && !reducedMotion);

    /** Compute a stable, bounded reach to the real handle position. */
    const gripAngles = (weight: number): { shoulder: number; elbow: number } => {
      if (!host || !shoulder || !elbow || !wrist || !shoulder.parent || weight <= 0) {
        return { shoulder: 0, elbow: 0 };
      }
      const target = gripWorld.clone();
      host.updateWorldMatrix(true, true);
      shoulder.parent.worldToLocal(target);
      const aim = new THREE.Vector2(target.x - shoulder.position.x, target.y - shoulder.position.y);
      const upper = new THREE.Vector2(elbow.position.x, elbow.position.y);
      const lower = new THREE.Vector2(wrist.position.x, wrist.position.y);
      if (upper.length() < 0.001 || lower.length() < 0.001) return { shoulder: 0, elbow: 0 };
      const solved = solveReach(
        { x: upper.x, y: upper.y },
        { x: lower.x, y: lower.y },
        { x: aim.x, y: aim.y },
      );
      // The estimated skin weights deform badly if elbow or shoulder makes a
      // full revolution. Prefer controlled reach over a forced, twisted grip.
      return {
        shoulder: limitedJointAngle(solved.shoulderAngle, -1.18, 0.14) * weight,
        elbow: limitedJointAngle(solved.elbowAngle, -1.45, 0.10) * weight,
      };
    };

    const clock = new THREE.Clock();
    const tick = () => {
      if (!running) return;
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.045);
      t += dt;
      const phaseNow = phaseRef.current;
      if (phaseNow !== previous) {
        if (phaseNow === 'celebrate' || phaseNow === 'victory') heartHoldUntil = t + 9.3;
        if (previous === 'celebrate' && phaseNow === 'idle') heartHoldUntil = Math.max(heartHoldUntil, t + 7.2);
        if (phaseNow === 'pull' || phaseNow === 'spin') heartHoldUntil = -1;
        previous = phaseNow;
        elapsed = 0;
        // The celebration is a one-shot motion; the hearts linger through the idle transition.
      }
      elapsed += dt;
      mixer?.update(dt);
      // Stage changes never stop the imported dance. It keeps looping until
      // the celebration modal unmounts and the mixer is disposed.
      if (importedDance && stageRef.current === 'reveal' && !importedDance.isRunning()) importedDance.play();

      // The winner is already selected before this decorative sequence starts.
      // Keep the lever's timing aligned with the 1.9-second pull phase.
      const progress = Math.min(1, elapsed / 1.9);
      const pull = phaseNow === 'pull' ? leverPullAmount(progress) : 0;
      handle.rotation.z = -0.72 * pull;
      handle.updateWorldMatrix(true, true);
      ball.getWorldPosition(gripWorld);

      const reach = phaseNow === 'pull'
        ? easeBetween(0.02, 0.23, progress) * (1 - easeBetween(0.78, 0.98, progress))
        : 0;
      const arm = gripAngles(reach);
      const celebration = phaseNow === 'celebrate' && !reducedMotion
        ? celebrationPose(elapsed)
        : celebrationPose(0);
      // A restrained repeating idle groove: arms stay within anatomical limits.
      // During pull/spin/celebration these dance offsets are exactly zero.
      const dancing = phaseNow === 'idle' && dance && !reducedMotion;
      // The combined user-supplied GLB provides three independent real dance clips. Do not overwrite
      // its joints with procedural poses: that caused the twisted-arm V18 dance.
      const customMotion = importedDanceLoaded && phaseNow === 'victory';
      const beat = dancing ? Math.sin(t * 2.0) : 0;
      const bounce = dancing ? Math.max(0, Math.sin(t * 4.0)) : 0;
      const wave = dancing ? Math.sin(t * 2.0 + 1.3) : 0;
      if(!customMotion){
        moveJoint(shoulder, arm.shoulder - celebration.armRaise + (dancing ? 0.13 * beat : 0), dt);
        moveJoint(elbow, arm.elbow + celebration.elbowBend + (dancing ? 0.068 * wave : 0), dt);
        moveJoint(freeShoulder, celebration.armRaise + (dancing ? -0.14 * beat : 0) + (phaseNow === 'spin' ? 0.018 * Math.sin(t * 1.7) : 0), dt);
        moveJoint(freeElbow, -celebration.elbowBend + (dancing ? -0.075 * wave : 0), dt);
        moveJoint(leftHip, 0, dt);
        moveJoint(rightHip, 0, dt);
        moveJoint(leftKnee, celebration.kneeBend + (dancing ? 0.043 * bounce : 0), dt);
        moveJoint(rightKnee, -celebration.kneeBend + (dancing ? -0.043 * bounce : 0), dt);
        moveJoint(head, 0, dt);
      }

      const idleMotion = phaseNow === 'idle' || phaseNow === 'spin';
      actor.position.x = presentation ? 0 : 0.55;
      // A subtle audience-facing correction in modal view; keep the authored 3D dances intact.
      actor.rotation.y = presentation ? 0.17 : phaseNow === 'pull' ? -0.025 * easeBetween(0.05, 0.22, progress) : Math.sin(t * 0.58) * (dancing ? 0.045 : 0.015);
      actor.rotation.z = phaseNow === 'pull' ? 0.025 * pull : customMotion ? 0 : celebration.tilt + (dancing ? 0.025 * beat : idleMotion ? Math.sin(t * 0.78) * 0.006 : 0);
      actor.position.y = customMotion ? 0 : celebration.vertical + (dancing ? 0.014 * bounce : idleMotion ? Math.sin(t * 1.22) * 0.006 : 0);

      // A win is always celebrated with heart-eyes, even after the Host settles
      // back into idle. No impatient/sad expression is ever rendered.
      const mood = getHostMood(phaseNow, t, heartHoldUntil, expressions, reducedMotion);
      if (mood !== previousMood) {
        previousMood = mood;
        moodStartedAt = t;
      }
      moodCloud.visible = mood !== 'none';
      if (moodCloud.visible) {
        const entering = reducedMotion ? 1 : easeBetween(0, 0.32, t - moodStartedAt);
        const fadeOut = mood === 'hearts' && phaseNow !== 'celebrate'
          ? easeBetween(0, 0.65, heartHoldUntil - t) : 1;
        const pulse = mood === 'hearts' && !reducedMotion ? 0.025 * Math.sin(t * 4.1) : 0;
        moodCloud.scale.setScalar((0.78 + 0.22 * entering + pulse) * fadeOut);
        moodCloud.position.y = 3.30 + (reducedMotion ? 0 : Math.sin(t * 1.6) * 0.038);
        moodFaces.happy.visible = mood === 'happy';
        moodFaces.hearts.visible = mood === 'hearts';
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      mixer?.stopAllAction();
      if (renderer.domElement.parentElement === root) root.removeChild(renderer.domElement);
      // Dispose only resources created by this scene; GLTF geometry is owned by this instance.
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) material.dispose();
        }
      });
      for (const material of materials) material.dispose();
      renderer.dispose();
    };
  }, [accent, dance, expressions, presentation, presentationDance]);

  return <div ref={mount} className={'v12-host-canvas' + (presentation ? ' victory-host-canvas' : '')} role="img" aria-label="3D Host performs an imported dance when installed, shows a happy heart-eyes expression, and pulls the machine lever">
    {error && <div className="v9-host-fallback">{error}</div>}
  </div>;
}
