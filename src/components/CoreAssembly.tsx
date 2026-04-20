import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Cylinder, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// Premium Material Library
const materials = {
  // Frosted Glass (70% opacity, high transmission)
  glass: new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0.1,
    roughness: 0.1,
    transmission: 0.9,
    ior: 1.5,
    thickness: 0.5,
    transparent: true,
    opacity: 0.7,
  }),
  // Brushed Anodized Aluminum
  aluminum: new THREE.MeshStandardMaterial({
    color: '#a0a5aa',
    metalness: 0.9,
    roughness: 0.4,
  }),
  // Dark Matte Carbon 
  carbon: new THREE.MeshStandardMaterial({
    color: '#111',
    metalness: 0.5,
    roughness: 0.8,
  }),
  // Electric Cyan Glow
  cyanGlow: new THREE.MeshStandardMaterial({
    color: '#00F2FF',
    emissive: '#00F2FF',
    emissiveIntensity: 4,
    toneMapped: false, // Ensures postprocessing bloom picks it up
  }),
  // Gold Accent
  gold: new THREE.MeshStandardMaterial({
    color: '#FFB800',
    metalness: 1,
    roughness: 0.2,
  })
};

export default function CoreAssembly({ scrollY }: { scrollY: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const targetRotation = useRef(new THREE.Vector2(0, 0));

  // Refs for individual parts
  const bedRef = useRef<THREE.Mesh>(null);
  const backPanelRef = useRef<THREE.Mesh>(null);
  const xAxisRef = useRef<THREE.Group>(null);
  const leftBracketRef = useRef<THREE.Mesh>(null);
  const rightBracketRef = useRef<THREE.Mesh>(null);
  const extruderRef = useRef<THREE.Group>(null);

  const startQuatMap = useMemo(() => {
    return {
      bed: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)),
      xAxis: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)),
    }
  }, []);

  useFrame((state) => {
    const progress = Math.min(1, Math.max(0, scrollY / 800));
    
    // Easing for smoother snap
    const easeProgress = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;

    if (bedRef.current) {
      bedRef.current.position.lerpVectors(new THREE.Vector3(0, 0, 2), new THREE.Vector3(0, -2, 0.5), easeProgress);
      const qEnd = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
      bedRef.current.quaternion.slerpQuaternions(startQuatMap.bed, qEnd, easeProgress);
    }
    
    if (backPanelRef.current) {
      backPanelRef.current.position.lerpVectors(new THREE.Vector3(0, 0, -2), new THREE.Vector3(0, 0, -0.5), easeProgress);
    }
    
    if (leftBracketRef.current) {
      leftBracketRef.current.position.lerpVectors(new THREE.Vector3(-2.5, 0, 0), new THREE.Vector3(-1.8, 0.5, -0.5), easeProgress);
    }
    
    if (rightBracketRef.current) {
      rightBracketRef.current.position.lerpVectors(new THREE.Vector3(2.5, 0, 0), new THREE.Vector3(1.8, 0.5, -0.5), easeProgress);
    }
    
    if (xAxisRef.current) {
      xAxisRef.current.position.lerpVectors(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.5, -0.5), easeProgress);
      const qEnd = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
      xAxisRef.current.quaternion.slerpQuaternions(startQuatMap.xAxis, qEnd, easeProgress);
    }
    
    if (extruderRef.current) {
      extruderRef.current.position.lerpVectors(new THREE.Vector3(0, -2.5, 1), new THREE.Vector3(0, 1.5, 0.2), easeProgress);
    }

    if (groupRef.current) {
      const mx = (state.pointer.x * Math.PI) / 6;
      const my = (state.pointer.y * Math.PI) / 6;
      
      const interactionScale = 1 - (easeProgress * 0.7);
      targetRotation.current.x = THREE.MathUtils.damp(targetRotation.current.x, my * interactionScale, 4, 0.01);
      targetRotation.current.y = THREE.MathUtils.damp(targetRotation.current.y, mx * interactionScale, 4, 0.01);

      groupRef.current.rotation.x = targetRotation.current.x;
      
      // Add a base rotation so we can see the printer from a nice angle when assembled
      const baseRotY = easeProgress * (-Math.PI / 4);
      groupRef.current.rotation.y = baseRotY + targetRotation.current.y;

      const targetZ = scrollY * 0.005;
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 2, 0.01);
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={1.5}>
        <group position={[0, 0, 0]}>
          
          {/* Main X-Axis Gantry */}
          <group ref={xAxisRef}>
            <Cylinder args={[1.5, 1.5, 3, 32]} material={materials.aluminum} />
            <Cylinder args={[1.6, 1.6, 0.5, 32]} position={[0, -1, 0]} material={materials.carbon} />
            <Cylinder args={[1.65, 1.65, 0.1, 32]} position={[0, 0.5, 0]} material={materials.cyanGlow} />
            <Cylinder args={[1.65, 1.65, 0.1, 32]} position={[0, -0.5, 0]} material={materials.cyanGlow} />
          </group>

          {/* Extruder Assembly */}
          <group ref={extruderRef}>
            <Cylinder args={[0.8, 0.2, 1.5, 32]} material={materials.gold} castShadow />
            <Cylinder args={[0.05, 0.05, 10, 16]} position={[0, -5, 0]} material={materials.cyanGlow} />
          </group>

          {/* Print Bed (Front Glass) */}
          <RoundedBox ref={bedRef as any} args={[3.2, 3.2, 0.2]} radius={0.1} material={materials.glass} castShadow receiveShadow />

          {/* Back Panel (Back Glass) */}
          <RoundedBox ref={backPanelRef as any} args={[4, 4, 0.2]} radius={0.1} material={materials.glass} />
          
          {/* Z-Axis Brackets */}
          <RoundedBox ref={leftBracketRef as any} args={[0.5, 5, 1.8]} radius={0.1} material={materials.aluminum} />
          <RoundedBox ref={rightBracketRef as any} args={[0.5, 5, 1.8]} radius={0.1} material={materials.aluminum} />

        </group>
      </Float>
    </group>
  );
}
