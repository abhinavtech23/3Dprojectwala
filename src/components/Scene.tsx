import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Grid } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

import RobotAssembly from './RobotAssembly';

// A slow moving, warping grid for the background
const MagneticGrid = ({ scrollY }: { scrollY: number }) => {
  const tiltGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    // Smooth spin around local Y axis (turntable effect)
    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    }
    
    // Parallax effect based on scroll (only moving the tilted rig)
    if (tiltGroupRef.current) {
      const targetZ = -20 + scrollY * 0.01;
      tiltGroupRef.current.position.z = THREE.MathUtils.damp(tiltGroupRef.current.position.z, targetZ, 4, delta);
    }
  });

  return (
    <group ref={tiltGroupRef} position={[0, -10, -20]} rotation={[Math.PI / 2.5, 0, 0]}>
      <group ref={spinGroupRef}>
        <Grid 
          infiniteGrid
          frustumCulled={false}
          args={[500, 500]} 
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
      <RobotAssembly scrollY={scrollY} />

      {/* Background Grid */}
      <MagneticGrid scrollY={scrollY} />

      {/* High Definition Post Processing (Crisp & Clean) */}
      <EffectComposer>
        {/* Greatly reduced bloom for realism */}
        <Bloom luminanceThreshold={2.5} mipmapBlur intensity={0.4} />
      </EffectComposer>
    </Canvas>
  );
}
