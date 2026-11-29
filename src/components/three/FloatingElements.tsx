import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

export default function FloatingElements() {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = clock.elapsedTime * 0.09;
  });
  return <group ref={group} rotation={[0.35, 0.2, 0]} position={[0, 0, -0.8]}>
    {[1.55, 1.72, 1.9].map((radius) => <mesh key={radius} rotation={[0.2, 0.3, 0]}>
      <torusGeometry args={[radius, 0.006, 6, 64]} />
      <meshBasicMaterial color="#808080" transparent opacity={0.5} />
    </mesh>)}
  </group>;
}
