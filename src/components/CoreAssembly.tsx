import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Cylinder, Box, RoundedBox, Cone } from '@react-three/drei';
import * as THREE from 'three';

// Premium Material Library
const materials = {
  aluminumExtrusion: new THREE.MeshStandardMaterial({
    color: '#1a1d21', // Dark matte anodized aluminum Profile
    metalness: 0.8,
    roughness: 0.5,
  }),
  stepperMotor: new THREE.MeshStandardMaterial({
    color: '#8b8e91', // Silver motor casing
    metalness: 0.9,
    roughness: 0.3,
  }),
  linearRod: new THREE.MeshStandardMaterial({
    color: '#e8e9ea', // Very shiny chrome steel
    metalness: 1.0,
    roughness: 0.1,
  }),
  printBed: new THREE.MeshStandardMaterial({
    color: '#ffc107', // PEI Gold textured plate
    metalness: 0.7,
    roughness: 0.6, // Textured surface
  }),
  hotendSocks: new THREE.MeshStandardMaterial({
    color: '#0055ff', // Blue silicone sock
    metalness: 0.1,
    roughness: 0.9,
  }),
  nozzleBrass: new THREE.MeshStandardMaterial({
    color: '#b5a642', // Brass
    metalness: 0.9,
    roughness: 0.2,
  }),
  fanPlastic: new THREE.MeshStandardMaterial({
    color: '#111111', 
    metalness: 0.2,
    roughness: 0.7,
  }),
  cyanGlow: new THREE.MeshStandardMaterial({
    color: '#00F2FF',
    emissive: '#00F2FF',
    emissiveIntensity: 2, // Subdued glow
    toneMapped: false, 
  })
};

export default function CoreAssembly({ scrollY }: { scrollY: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const targetRotation = useRef(new THREE.Vector2(0, 0));

  // Sequence refs
  const frameRef = useRef<THREE.Group>(null);
  const bedRef = useRef<THREE.Group>(null);
  const gantryRef = useRef<THREE.Group>(null);
  const toolheadRef = useRef<THREE.Group>(null);

  // Initial positions
  const startY = 8;
  
  useFrame((state) => {
    // Scroll milestones mapping based on ~800 scroll limit for hero
    const p1 = Math.min(1, Math.max(0, scrollY / 250));
    const p2 = Math.min(1, Math.max(0, (scrollY - 200) / 200));
    const p3 = Math.min(1, Math.max(0, (scrollY - 400) / 250));
    const p4 = Math.min(1, Math.max(0, (scrollY - 600) / 200));
    
    // Easing functions
    const ease1 = p1 < 0.5 ? 2 * p1 * p1 : 1 - Math.pow(-2 * p1 + 2, 2) / 2;
    const ease2 = p2 < 0.5 ? 2 * p2 * p2 : 1 - Math.pow(-2 * p2 + 2, 2) / 2;
    const ease3 = p3 < 0.5 ? 2 * p3 * p3 : 1 - Math.pow(-2 * p3 + 2, 2) / 2;
    const ease4 = p4 < 0.5 ? 2 * p4 * p4 : 1 - Math.pow(-2 * p4 + 2, 2) / 2;

    if (frameRef.current) {
      frameRef.current.position.y = THREE.MathUtils.lerp(-startY, 0, ease1);
    }
    
    if (bedRef.current) {
      bedRef.current.position.y = THREE.MathUtils.lerp(-startY, 0, ease2);
    }
    
    if (gantryRef.current) {
      gantryRef.current.position.y = THREE.MathUtils.lerp(startY, 0, ease3);
    }
    
    if (toolheadRef.current) {
      toolheadRef.current.position.y = THREE.MathUtils.lerp(startY, 0, ease4);
      // Toolhead also slides in horizontally for a final snapping satisfying motion
      toolheadRef.current.position.x = THREE.MathUtils.lerp(-4, 0, ease4);
    }

    if (groupRef.current) {
      const mx = (state.pointer.x * Math.PI) / 8;
      const my = (state.pointer.y * Math.PI) / 8;
      
      const interactionScale = 1 - (ease4 * 0.5);
      targetRotation.current.x = THREE.MathUtils.damp(targetRotation.current.x, my * interactionScale, 4, 0.01);
      targetRotation.current.y = THREE.MathUtils.damp(targetRotation.current.y, mx * interactionScale, 4, 0.01);

      groupRef.current.rotation.x = targetRotation.current.x + 0.3; // Tilt down
      
      const baseRotY = ease4 * (-Math.PI / 4.5); // Final hero rotation
      groupRef.current.rotation.y = baseRotY + targetRotation.current.y;

      const targetZ = scrollY * 0.005;
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 2, 0.01);
    }
  });

  // Printer dimensions
  const s = 4; // Frame size

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.8}>
        <group position={[0, -0.5, 0]} scale={0.7}>
          
          {/* Main Frame (Aluminum Extrusions) */}
          <group ref={frameRef}>
            {/* Vertical pillars */}
            <Box args={[0.2, s, 0.2]} position={[-s/2, 0, -s/2]} material={materials.aluminumExtrusion} castShadow />
            <Box args={[0.2, s, 0.2]} position={[s/2, 0, -s/2]} material={materials.aluminumExtrusion} castShadow />
            <Box args={[0.2, s, 0.2]} position={[-s/2, 0, s/2]} material={materials.aluminumExtrusion} castShadow />
            <Box args={[0.2, s, 0.2]} position={[s/2, 0, s/2]} material={materials.aluminumExtrusion} castShadow />
            
            {/* Bottom Square */}
            <Box args={[s+0.2, 0.2, 0.2]} position={[0, -s/2, -s/2]} material={materials.aluminumExtrusion} receiveShadow />
            <Box args={[s+0.2, 0.2, 0.2]} position={[0, -s/2, s/2]} material={materials.aluminumExtrusion} receiveShadow />
            <Box args={[0.2, 0.2, s-0.2]} position={[-s/2, -s/2, 0]} material={materials.aluminumExtrusion} receiveShadow />
            <Box args={[0.2, 0.2, s-0.2]} position={[s/2, -s/2, 0]} material={materials.aluminumExtrusion} receiveShadow />
            
            {/* Top Square */}
            <Box args={[s+0.2, 0.2, 0.2]} position={[0, s/2, -s/2]} material={materials.aluminumExtrusion} />
            <Box args={[s+0.2, 0.2, 0.2]} position={[0, s/2, s/2]} material={materials.aluminumExtrusion} />
            <Box args={[0.2, 0.2, s-0.2]} position={[-s/2, s/2, 0]} material={materials.aluminumExtrusion} />
            <Box args={[0.2, 0.2, s-0.2]} position={[s/2, s/2, 0]} material={materials.aluminumExtrusion} />

            {/* Stepper Motors for Z */}
            <Cylinder args={[0.3, 0.3, 0.5, 16]} position={[0, -s/2+0.35, -s/2+0.3]} material={materials.stepperMotor} />
          </group>

          {/* Heated Bed Assembly */}
          <group ref={bedRef}>
            {/* Base mount */}
            <Box args={[s-0.5, 0.2, s-0.5]} position={[0, -1, 0]} material={materials.fanPlastic} receiveShadow />
            {/* Magnetic PEI Sheet */}
            <RoundedBox args={[s-0.5, 0.05, s-0.5]} position={[0, -0.85, 0]} radius={0.02} material={materials.printBed} receiveShadow />
            {/* Z-Axis Lead Screws */}
            <Cylinder args={[0.05, 0.05, s]} position={[0, 0, -s/2+0.3]} material={materials.linearRod} />
          </group>

          {/* CoreXY Gantry (Rods across the top) */}
          <group ref={gantryRef}>
            {/* Left and Right Y Rails */}
            <Cylinder args={[0.06, 0.06, s-0.4]} rotation={[Math.PI/2, 0, 0]} position={[-s/2+0.3, s/2-0.5, 0]} material={materials.linearRod} castShadow />
            <Cylinder args={[0.06, 0.06, s-0.4]} rotation={[Math.PI/2, 0, 0]} position={[s/2-0.3, s/2-0.5, 0]} material={materials.linearRod} castShadow />
            
            {/* The single X Rail that slides along Y */}
            <group position={[0, 0, 0]}>
              <Cylinder args={[0.06, 0.06, s-0.4]} rotation={[0, 0, Math.PI/2]} position={[0, s/2-0.4, 0]} material={materials.linearRod} castShadow />
              
              {/* CoreXY Belts Base */}
              <Box args={[0.3, 0.3, s-0.4]} position={[-s/2+0.3, s/2-0.5, 0]} material={materials.fanPlastic} />
              <Box args={[0.3, 0.3, s-0.4]} position={[s/2-0.3, s/2-0.5, 0]} material={materials.fanPlastic} />
            </group>
          </group>

          {/* Extruder Toolhead */}
          <group ref={toolheadRef} position={[0, s/2-0.4, 0]}>
            {/* Main Carriage block */}
            <Box args={[0.6, 0.6, 0.5]} position={[0, 0, 0.3]} material={materials.fanPlastic} castShadow />
            
            {/* Hotend and Silicone Sock */}
            <Box args={[0.2, 0.2, 0.2]} position={[0, -0.4, 0.4]} material={materials.hotendSocks} />
            <Cone args={[0.05, 0.1, 16]} position={[0, -0.55, 0.4]} rotation={[Math.PI, 0, 0]} material={materials.nozzleBrass} />
            
            {/* Heatsink / Extruder Motor */}
            <Cylinder args={[0.2, 0.2, 0.4]} position={[0, 0.2, 0.3]} rotation={[Math.PI/2, 0, 0]} material={materials.stepperMotor} />
            
            {/* Status LED / ABL Sensor Glow */}
            <Cylinder args={[0.05, 0.05, 0.1]} position={[-0.2, -0.3, 0.5]} rotation={[Math.PI/2, 0, 0]} material={materials.cyanGlow} />

            {/* Faint strip of filament entering top */}
            <mesh position={[0, 1.2, 0.3]}>
              <cylinderGeometry args={[0.02, 0.02, 2.0]} />
              <meshStandardMaterial color="#ffffff" opacity={0.5} transparent />
            </mesh>
          </group>

        </group>
      </Float>
    </group>
  );
}
