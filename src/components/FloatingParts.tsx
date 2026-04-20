import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Box, Torus } from '@react-three/drei';
import * as THREE from 'three';

// Premium Materials (Reused concept from CoreAssembly)
const matPCB = new THREE.MeshPhysicalMaterial({
  color: '#001a1a', // Extremely dark cyan/black
  metalness: 0.5,
  roughness: 0.2,
  transmission: 0.8,
  ior: 1.5,
  transparent: true,
  opacity: 0.9,
});

const matGoldTraces = new THREE.MeshStandardMaterial({
  color: '#FFB800',
  metalness: 1,
  roughness: 0.1,
});

const matHexNut = new THREE.MeshStandardMaterial({
  color: '#888',
  metalness: 0.9,
  roughness: 0.3,
});

// A single PCB board with some "solid" gold traces floating above it
const ExplodedPCB = ({ startPos, startRot, endPos, endRot, scale = 1, scrollY }: { startPos: [number, number, number], startRot: [number, number, number], endPos: [number, number, number], endRot: [number, number, number], scale?: number, scrollY: number }) => {
  const meshRef = useRef<THREE.Group>(null);
  
  const startQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...startRot)), [startRot]);
  const endQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...endRot)), [endRot]);

  // Derived progress ref
  const progressRef = useRef(0);

  useFrame(() => {
    const targetProgress = Math.min(1, Math.max(0, scrollY / 800));
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetProgress, 0.1);
    const p = progressRef.current < 0.5 ? 2 * progressRef.current * progressRef.current : 1 - Math.pow(-2 * progressRef.current + 2, 2) / 2;

    if (meshRef.current) {
      meshRef.current.position.lerpVectors(new THREE.Vector3(...startPos), new THREE.Vector3(...endPos), p);
      meshRef.current.quaternion.slerpQuaternions(startQ, endQ, p);
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.8} floatIntensity={1.5}>
      <group ref={meshRef} scale={scale}>
        {/* The Board */}
        <Box args={[2, 0.05, 3]} material={matPCB} />
        {/* Gold Traces / Chips */}
        <Box args={[0.5, 0.1, 0.5]} position={[0.5, 0.05, 1]} material={matGoldTraces} />
        <Box args={[0.8, 0.1, 0.3]} position={[-0.4, 0.05, -0.8]} material={matGoldTraces} />
        <Box args={[0.2, 0.1, 2]} position={[0, 0.05, 0]} material={matGoldTraces} />
      </group>
    </Float>
  );
};

const HoveringHexNut = ({ startPos, endPos, endRot, scale = 1, scrollY }: { startPos: [number, number, number], endPos: [number, number, number], endRot: [number, number, number], scale?: number, scrollY: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const startQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), []);
  const endQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...endRot)), [endRot]);

  const progressRef = useRef(0);

  useFrame(() => {
    const targetProgress = Math.min(1, Math.max(0, scrollY / 800));
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetProgress, 0.1);
    const p = progressRef.current < 0.5 ? 2 * progressRef.current * progressRef.current : 1 - Math.pow(-2 * progressRef.current + 2, 2) / 2;

    if (meshRef.current) {
      meshRef.current.position.lerpVectors(new THREE.Vector3(...startPos), new THREE.Vector3(...endPos), p);
      meshRef.current.quaternion.slerpQuaternions(startQ, endQ, p);
    }
  });

  return (
    <Float speed={3} rotationIntensity={2} floatIntensity={1.5}>
      {/* 6 angular segments make a torus look like a hex nut */}
      <Torus ref={meshRef as any} args={[0.2, 0.08, 16, 6]} scale={scale} material={matHexNut} />
    </Float>
  );
};

export default function FloatingParts({ scrollY }: { scrollY: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const targetRotation = useRef(new THREE.Vector2(0, 0));

  useFrame((state) => {
    if (!groupRef.current) return;
    
    // Reverse mouse follow for parallax effect
    const mx = (state.pointer.x * Math.PI) / 12;
    const my = (state.pointer.y * Math.PI) / 12;

    const progress = Math.min(1, Math.max(0, scrollY / 800));
    const interactionScale = 1 - (progress * 0.7);

    targetRotation.current.x = THREE.MathUtils.damp(targetRotation.current.x, -my * interactionScale, 3, 0.01);
    targetRotation.current.y = THREE.MathUtils.damp(targetRotation.current.y, -mx * interactionScale, 3, 0.01);

    groupRef.current.rotation.x = targetRotation.current.x;
    
    // Rotate entire scene like the CoreAssembly does to align nicely
    const baseRotY = progress * (-Math.PI / 4);
    groupRef.current.rotation.y = baseRotY + targetRotation.current.y;
    
    // Parallax Z-axis
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, scrollY * 0.008, 2, 0.01);
  });

  return (
    <group ref={groupRef}>
      {/* PCBs assembling into a motherboard block at the back */}
      <ExplodedPCB startPos={[3, 2, 3]} startRot={[0.5, -0.8, 0.2]} endPos={[0, -2, -1.8]} endRot={[Math.PI/2, Math.PI, 0]} scale={0.8} scrollY={scrollY} />
      <ExplodedPCB startPos={[-4, -2, 1]} startRot={[-0.2, 0.5, 0.1]} endPos={[0, -1.8, -1.9]} endRot={[Math.PI/2, Math.PI, 0]} scale={0.6} scrollY={scrollY} />
      <ExplodedPCB startPos={[2, -4, -3]} startRot={[0.1, 0.2, -0.6]} endPos={[0, -2.2, -2.0]} endRot={[Math.PI/2, Math.PI, Math.PI/2]} scale={1} scrollY={scrollY} />
      <ExplodedPCB startPos={[-5, 1, -4]} startRot={[-0.4, -0.6, 0.8]} endPos={[0, -2, -2.1]} endRot={[Math.PI/2, Math.PI, 0]} scale={0.9} scrollY={scrollY} />

      {/* Hex nuts snapping into frame joints */}
      <HoveringHexNut startPos={[2, -1, 4]} endPos={[-1.8, 0.5, -0.5]} endRot={[Math.PI/2, Math.PI/2, 0]} scale={1.5} scrollY={scrollY} />
      <HoveringHexNut startPos={[-3, 3, 3]} endPos={[1.8, 0.5, -0.5]} endRot={[Math.PI/2, Math.PI/2, 0]} scale={1.5} scrollY={scrollY} />
      <HoveringHexNut startPos={[-1, 2, 2]} endPos={[-1.8, -1.5, -0.5]} endRot={[Math.PI/2, Math.PI/2, 0]} scale={1.5} scrollY={scrollY} />
      <HoveringHexNut startPos={[3, -3, 1]} endPos={[1.8, -1.5, -0.5]} endRot={[Math.PI/2, Math.PI/2, 0]} scale={1.5} scrollY={scrollY} />
      <HoveringHexNut startPos={[0, -4, -2]} endPos={[0, 1.5, -0.5]} endRot={[0, 0, 0]} scale={2} scrollY={scrollY} />
      <HoveringHexNut startPos={[-4, -1, -5]} endPos={[0, -2, 1]} endRot={[0, 0, Math.PI/2]} scale={2.5} scrollY={scrollY} />
    </group>
  );
}
