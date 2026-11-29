import { interaction } from '../../experience/interaction';
import type { Rack } from '../../experience/WebGL';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box3, MathUtils, Shape, Vector3, type Group, type SpotLight } from 'three';
import FloatingElements from './FloatingElements';

function Model({ url }: { url: string }) {
  const { scene } = useLoader(GLTFLoader, url);
  const { object, center, scale } = useMemo(() => {
    const object = scene.clone(true);
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    return { object, center: box.getCenter(new Vector3()).negate(), scale: 2.4 / (Math.max(size.x, size.y, size.z) || 1) };
  }, [scene]);
  return <group scale={scale}><primitive object={object} position={center} /></group>;
}

function SampleGarment() {
  const outline = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-0.36, 1);
    shape.lineTo(-0.78, 0.86);
    shape.lineTo(-1.25, 0.26);
    shape.lineTo(-0.8, -0.04);
    shape.lineTo(-0.61, 0.21);
    shape.lineTo(-0.64, -1);
    shape.lineTo(0.64, -1);
    shape.lineTo(0.61, 0.21);
    shape.lineTo(0.8, -0.04);
    shape.lineTo(1.25, 0.26);
    shape.lineTo(0.78, 0.86);
    shape.lineTo(0.36, 1);
    shape.quadraticCurveTo(0, 0.54, -0.36, 1);
    return shape;
  }, []);
  return <mesh position={[0, 0, -0.1]}>
    <extrudeGeometry args={[outline, { depth: 0.19, bevelThickness: 0.065, bevelSize: 0.06, bevelSegments: 3, steps: 1 }]} />
    <meshStandardMaterial color="#444444" roughness={0.78} metalness={0.15} />
  </mesh>;
}

function Hanger({ rack, index }: { rack: Rack; index: number }) {
  const hanger = useRef<Group>(null);
  const selected = rack.selected === index;
  const url = rack.models[index];
  useFrame((_, delta) => {
    if (!hanger.current) return;
    const frame = interaction.frame;
    hanger.current.rotation.y = MathUtils.damp(hanger.current.rotation.y,
      selected ? .26 + (frame.pressed ? MathUtils.clamp(frame.dragX * .008, -1.4, 1.4) : 0) : -.22, 5, delta);
    hanger.current.position.z = MathUtils.damp(hanger.current.position.z, selected ? .43 : 0, 5, delta);
  });
  return <group ref={hanger} position={[(index - 1) * 1.47, -.33, 0]} onClick={(event) => {
    if (event.delta < 6) { event.stopPropagation(); rack.onSelect(index); }
  }}>
    <mesh position={[0, 1.18, 0]}>
      <torusGeometry args={[.10, .019, 8, 18, Math.PI * 1.55]} />
      <meshStandardMaterial color={selected ? '#ededed' : '#707070'} metalness={.35} />
    </mesh>
    <mesh position={[0, .77, 0]}>
      <boxGeometry args={[.89, .035, .06]} /><meshStandardMaterial color={selected ? '#ededed' : '#777777'} />
    </mesh>
    <group scale={.56}>{url ? <Model url={url} /> : <SampleGarment />}</group>
  </group>;
}

function ClothingRack({ rack }: { rack: Rack }) {
  return <group>
    <mesh position={[0, .99, 0]}><boxGeometry args={[4.65, .075, .073]} /><meshStandardMaterial color="#8a8a8a" metalness={.53} /></mesh>
    {[-2.31, 2.31].map((x) => <mesh key={x} position={[x, -.08, 0]}>
      <boxGeometry args={[.06, 2.21, .06]} /><meshStandardMaterial color="#727272" metalness={.53} />
    </mesh>)}
    {rack.models.map((_, index) => <Hanger key={index} rack={rack} index={index} />)}
  </group>;
}

function Turntable({ model, ambient, rack }: { model?: string; ambient: boolean; rack?: Rack }) {
  const ref = useRef<Group>(null);
  const stage = useThree((state) => state.gl.domElement);
  const rotation = useRef(0.4);
  const scrollProgress = useRef(0);
  const keyLight = useRef<SpotLight>(null);
  useEffect(() => {
    let last: number | undefined;
    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      scrollProgress.current = MathUtils.clamp((innerHeight - bounds.top) / (innerHeight + bounds.height), 0, 1);
    };
    measure();
    addEventListener('scroll', measure, { passive: true });
    addEventListener('resize', measure);
    const down = (event: PointerEvent) => { last = event.clientX; stage.setPointerCapture(event.pointerId); };
    const move = (event: PointerEvent) => {
      if (last === undefined) return;
      rotation.current += (event.clientX - last) * 0.014;
      last = event.clientX;
    };
    const up = () => { last = undefined; };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('lostpointercapture', up);
    return () => {
      removeEventListener('scroll', measure);
      removeEventListener('resize', measure);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('lostpointercapture', up);
    };
  }, [stage]);
  useFrame(({ pointer, clock, camera }, delta) => {
    if (!ref.current) return;
    const damping = 1 - Math.exp(-delta * 6);
    const progress = scrollProgress.current;
    if (keyLight.current) keyLight.current.intensity = 58 + 24 * progress;
    ref.current.rotation.y = MathUtils.lerp(ref.current.rotation.y, (rack ? -.13 : rotation.current) + pointer.x * 0.17 + progress * 0.2, damping);
    ref.current.rotation.x = MathUtils.lerp(ref.current.rotation.x, -pointer.y * 0.13, damping);
    ref.current.position.y = Math.sin(clock.elapsedTime * 1.15) * 0.09;
    camera.position.z = MathUtils.lerp(camera.position.z, (rack ? 7.9 : 6.5) - progress * 0.85, damping);
    camera.position.x = MathUtils.lerp(camera.position.x, pointer.x * 0.32 + (progress - 0.5) * 0.5, damping);
    camera.lookAt(0, 0, 0);
  });
  return <>
    <fog attach="fog" args={['#101010', 6, 16]} />
    <ambientLight intensity={1} />
    <spotLight ref={keyLight} position={[3, 4, 5]} intensity={70} angle={0.55} penumbra={0.7} />
    <pointLight position={[-3, 1, -2]} intensity={26} />
    {ambient && <FloatingElements />}
    <group ref={ref}>{rack ? <ClothingRack rack={rack} /> : model ? <Model url={model} /> : <SampleGarment />}</group>
  </>;
}

export default function ClothingScene({ model, ambient = false, paused = false, rack }: {
  model?: string; ambient?: boolean; paused?: boolean; rack?: Rack;
}) {
  const [lost, setLost] = useState(false);
  return lost ? <p className="viewer-error" role="status">3D interrupted. The image preview is still available.</p> :
    <Canvas camera={{ position: [0, 0, 6.3], fov: 38 }} dpr={[1, 1.35]}
      frameloop={paused ? 'never' : 'always'} gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setLost(true), { once: true })}>
      <color attach="background" args={['#101010']} />
      <Turntable model={model} ambient={ambient} rack={rack} />
    </Canvas>;
}
