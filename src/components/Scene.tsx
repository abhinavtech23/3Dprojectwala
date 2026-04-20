import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Grid } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

import CoreAssembly from './CoreAssembly';
import FloatingParts from './FloatingParts';

// A slow moving, warping grid for the background
const MagneticGrid = ({ scrollY }: { scrollY: number }) => {
  const gridRef = useRef<THREE.Group>(null);
  const { clock } = useThree();

  useFrame(() => {
    if (gridRef.current) {
      // Very slow rotation
      gridRef.current.rotation.z = clock.getElapsedTime() * 0.02;
      // Parallax effect based on scroll
      const targetZ = -20 + scrollY * 0.01;
      gridRef.current.position.z = THREE.MathUtils.damp(gridRef.current.position.z, targetZ, 4, 0.01);
    }
  });

  return (
    <group ref={gridRef} position={[0, -10, -20]} rotation={[Math.PI / 2.5, 0, 0]}>
      <Grid 
        args={[100, 100]} 
        cellSize={1} 
        cellThickness={1} 
        cellColor="#00F2FF" 
        sectionSize={5} 
        sectionThickness={1.5} 
        sectionColor="#FFB800"
        fadeDistance={40} 
        fadeStrength={1.5}
      />
    </group>
  );
};

// Main Scene Component wrapping everything
export default function Scene({ scrollY }: { scrollY: number }) {
  return (
    <Canvas
      dpr={[1, 2]} // High DPI
      gl={{ antialias: false, powerPreference: 'high-performance' }} // We'll use post-processing
      camera={{ position: [0, 0, 10], fov: 45 }}
    >
      <color attach="background" args={['#000508']} />
      
      {/* Dynamic Lighting */}
      <ambientLight intensity={0.2} />
      <spotLight position={[10, 20, 10]} intensity={2.5} angle={0.2} penumbra={1} color="#ffffff" castShadow />
      <spotLight position={[-10, -10, -10]} intensity={5} color="#00F2FF" /> {/* Cyan rim light */}
      <spotLight position={[0, -10, 10]} intensity={3} color="#FFB800" /> {/* Gold bottom light */}

      <Environment preset="city" /* Provides high-end reflections for glass & metal */ />

      {/* Main Object Assembly */}
      <CoreAssembly scrollY={scrollY} />
      
      {/* Floating Exploded Debris */}
      <FloatingParts scrollY={scrollY} />

      {/* Background Grid */}
      <MagneticGrid scrollY={scrollY} />

      {/* High Definition Post Processing (Crisp & Clean) */}
      <EffectComposer>
        <Bloom luminanceThreshold={1.2} mipmapBlur intensity={1.5} />
      </EffectComposer>
    </Canvas>
  );
}
