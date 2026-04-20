import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Cylinder, Sphere, RoundedBox, Torus } from '@react-three/drei';
import * as THREE from 'three';

// === GEN-Z TECHWEAR MECH MATERIALS ===
const materials = {
  // Ultra-matte tactical fabric / carbon fiber
  matteDark: new THREE.MeshStandardMaterial({
    color: '#0a0a0c',
    metalness: 0.2,
    roughness: 0.9,
  }),
  // Glossy ceramic/plastic armor plates (Cyber aesthetic)
  glossyWhite: new THREE.MeshStandardMaterial({
    color: '#f0f4f8',
    metalness: 0.3,
    roughness: 0.1,
  }),
  // Accent metal for buckles, joints
  metallicAccent: new THREE.MeshStandardMaterial({
    color: '#444855',
    metalness: 0.9,
    roughness: 0.4,
  }),
  // Tactical straps
  strapMaterial: new THREE.MeshStandardMaterial({
    color: '#111216',
    metalness: 0.1,
    roughness: 1.0,
  }),
  // The dark visor glass (Raytraced look)
  visorGlass: new THREE.MeshPhysicalMaterial({
    color: '#020202',
    metalness: 0.9,
    roughness: 0.1,
    transmission: 0.9, // Glass effect
    thickness: 0.5,
  }),
  // Outrun / Cyberpunk Neon Pink
  neonPink: new THREE.MeshStandardMaterial({
    color: '#ff0055',
    emissive: '#ff0055',
    emissiveIntensity: 5,
    toneMapped: false,
  }),
  // Electric Cyan
  neonCyan: new THREE.MeshStandardMaterial({
    color: '#00f0ff',
    emissive: '#00f0ff',
    emissiveIntensity: 6,
    toneMapped: false,
  }),
  // Deep UV Purple
  neonPurple: new THREE.MeshStandardMaterial({
    color: '#8a2be2',
    emissive: '#8a2be2',
    emissiveIntensity: 5,
    toneMapped: false,
  })
};

const ease = (p: number) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

const AnimatedPart = ({ startPos, startRot, endPos, endRot, scrollY, floatSpeed = 1.5, floatIntensity = 1, children }: any) => {
  const meshRef = useRef<THREE.Group>(null);
  const startQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...startRot)), [startRot]);
  const endQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...endRot)), [endRot]);
  const progressRef = useRef(0);
  const randomOffset = useMemo(() => Math.random() * 100, []);

  useFrame((state) => {
    const targetProgress = Math.min(1, Math.max(0, scrollY / 800));
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetProgress, 0.1);
    const p = ease(progressRef.current);

    if (meshRef.current) {
      const floatProgress = 1 - p;
      const time = state.clock.getElapsedTime() + randomOffset;
      const floatY = Math.sin(time * floatSpeed) * floatIntensity * floatProgress * 0.5;
      const floatRotX = Math.cos(time * floatSpeed * 0.8) * floatIntensity * floatProgress * 0.3;
      const floatRotY = Math.sin(time * floatSpeed * 0.9) * floatIntensity * floatProgress * 0.3;
      const floatRotZ = Math.cos(time * floatSpeed * 1.1) * floatIntensity * floatProgress * 0.3;

      const currentPos = new THREE.Vector3().lerpVectors(new THREE.Vector3(...startPos), new THREE.Vector3(...endPos), p);
      currentPos.y += floatY;

      meshRef.current.position.copy(currentPos);

      const slerpedQ = new THREE.Quaternion().slerpQuaternions(startQ, endQ, p);
      const floatEuler = new THREE.Euler(floatRotX, floatRotY, floatRotZ);
      const floatQ = new THREE.Quaternion().setFromEuler(floatEuler);
      
      meshRef.current.quaternion.copy(slerpedQ).multiply(floatQ);
    }
  });

  return (
    <group ref={meshRef}>
      {children}
    </group>
  );
};

// === EQUALIZER CHEST EMBLEM ===
const LEDEqualizer = ({ position }: { position: [number, number, number] }) => {
  const bar1 = useRef<THREE.Mesh>(null);
  const bar2 = useRef<THREE.Mesh>(null);
  const bar3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (bar1.current && bar2.current && bar3.current) {
        // Safe access to geometry parameters assuming BoxGeometry default size
      bar1.current.scale.y = 1 + Math.sin(time * 5) * 0.8;
      bar2.current.scale.y = 1 + Math.abs(Math.sin(time * 3.5)) * 1.2;
      bar3.current.scale.y = 1 + Math.cos(time * 4) * 0.8;
    }
  });

  return (
    <group position={position}>
      <Box ref={bar1} args={[0.1, 0.4, 0.05]} position={[-0.15, 0, 0]} material={materials.neonCyan} />
      <Box ref={bar2} args={[0.1, 0.4, 0.05]} position={[0, 0, 0]} material={materials.neonPink} />
      <Box ref={bar3} args={[0.1, 0.4, 0.05]} position={[0.15, 0, 0]} material={materials.neonCyan} />
    </group>
  );
};

// === CYBER HAND ===
const CyberHand = ({ position, side, scrollY }: { position: [number, number, number], side: 'left' | 'right', scrollY: number }) => {
  const handRef = useRef<THREE.Group>(null);
  const isLeft = side === 'left';
  const flip = isLeft ? 1 : -1;

  useFrame((state, delta) => {
    if (handRef.current) {
      const time = state.clock.getElapsedTime();
      const p = Math.min(1, Math.max(0, scrollY / 800));
      if (p > 0.9) {
        handRef.current.rotation.z = Math.sin(time * 2) * 0.15 * -flip;
      } else {
        handRef.current.rotation.z = THREE.MathUtils.damp(handRef.current.rotation.z, 0, 4, delta);
      }
    }
  });

  return (
    <group position={position} ref={handRef}>
      {/* Wrist joint */}
      <Sphere args={[0.25, 16, 16]} material={materials.matteDark} position={[0, 0, 0]} />
      {/* Main Palm */}
      <Box args={[0.5, 0.6, 0.4]} material={materials.glossyWhite} position={[0, -0.4, 0]} />
      {/* Neon knuckle guards */}
      <Box args={[0.6, 0.2, 0.1]} material={materials.neonCyan} position={[0, -0.2, 0.2]} />
      {/* Sleek metallic fingers */}
      <Box args={[0.12, 0.5, 0.12]} material={materials.metallicAccent} position={[flip * 0.15, -0.85, 0.05]} rotation={[0.1, 0, 0]} />
      <Box args={[0.12, 0.5, 0.12]} material={materials.metallicAccent} position={[flip * -0.15, -0.85, 0.05]} rotation={[0.1, 0, 0]} />
      <Box args={[0.12, 0.5, 0.12]} material={materials.metallicAccent} position={[0, -0.9, 0.05]} rotation={[0.1, 0, 0]} />
    </group>
  );
};

export default function RobotAssembly({ scrollY }: { scrollY: number }) {
  const mainGroup = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);

  const baseX = 4.0;
  const baseY = -0.5;
  const scale = 0.55;

  useFrame((state, delta) => {
    if (mainGroup.current) {
      const targetZ = scrollY * 0.002;
      mainGroup.current.position.z = THREE.MathUtils.damp(mainGroup.current.position.z, targetZ, 2, delta);
    }

    if (headRef.current) {
      const mx = (state.pointer.x * Math.PI) / 4;
      const my = (state.pointer.y * Math.PI) / 6;
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, mx, 4, delta);
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, -my, 4, delta);
    }

    if (haloRef.current) {
      haloRef.current.rotation.y += delta * 0.5;
      haloRef.current.rotation.z = Math.sin(state.clock.getElapsedTime()) * 0.1;
    }
  });

  return (
    <group ref={mainGroup} position={[baseX, baseY, 0]} scale={[scale, scale, scale]}>
      
      {/* ============================================ */}
      {/* === HEAD — Cyberpunk Visor Dome === */}
      {/* ============================================ */}
      <group position={[0, 3.8, 0]}>
        <AnimatedPart
          startPos={[0, 7, -3]} startRot={[-1.5, 0, 0]}
          endPos={[0, 0, 0]} endRot={[0, 0, 0]}
          scrollY={scrollY} floatIntensity={2.5} floatSpeed={1.2}
        >
          <group ref={headRef}>
            {/* Matte Techwear Hood/Dome */}
            <RoundedBox args={[1.4, 1.6, 1.4]} radius={0.6} position={[0, 0.3, -0.1]} material={materials.matteDark} />
            
            {/* White glossy cheek guards */}
            <RoundedBox args={[1.45, 0.7, 1.0]} radius={0.2} position={[0, -0.1, 0.3]} material={materials.glossyWhite} />
            
            {/* Giant seamless glass visor */}
            <Box args={[1.5, 0.6, 0.8]} position={[0, 0.4, 0.4]} material={materials.visorGlass} />
            
            {/* Underlying glowing LED grid (inside the visor) */}
            <Box args={[1.2, 0.15, 0.1]} position={[0, 0.45, 0.6]} material={materials.neonPink} />
            <Box args={[1.2, 0.05, 0.1]} position={[0, 0.25, 0.62]} material={materials.neonCyan} />
            
            {/* DJ-Style Tech Ear Cups */}
            <Cylinder args={[0.4, 0.4, 1.55]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.2, -0.1]} material={materials.metallicAccent} />
            <Cylinder args={[0.2, 0.2, 1.65]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.2, -0.1]} material={materials.neonPurple} />
            
            {/* Floating Halo Ring */}
            <group position={[0, 1.4, -0.2]} rotation={[0.2, 0, 0]} ref={haloRef}>
              <Torus args={[0.9, 0.04, 16, 64]} material={materials.neonCyan} />
              {/* Halo accents */}
              <Sphere args={[0.1, 16, 16]} position={[0.9, 0, 0]} material={materials.glossyWhite} />
              <Sphere args={[0.1, 16, 16]} position={[-0.9, 0, 0]} material={materials.glossyWhite} />
            </group>

            {/* Tech Neck */}
            <Cylinder args={[0.4, 0.5, 0.6]} position={[0, -0.8, 0]} material={materials.matteDark} />
            <Cylinder args={[0.55, 0.6, 0.2]} position={[0, -1.1, 0]} material={materials.metallicAccent} />
          </group>
        </AnimatedPart>
      </group>

      {/* ============================================ */}
      {/* === TORSO — Puffer Vest & Tactical Harness === */}
      {/* ============================================ */}
      <AnimatedPart
        startPos={[-8, 6, -10]} startRot={[1, 2, -1]}
        endPos={[0, 0.5, 0]} endRot={[0, 0, 0]}
        scrollY={scrollY} floatIntensity={2} floatSpeed={1.2}
      >
        {/* Core undersuit */}
        <Cylinder args={[0.9, 0.8, 2.5]} position={[0, -0.2, 0]} material={materials.matteDark} />
        
        {/* Puffer Tech Vest */}
        <RoundedBox args={[2.8, 1.8, 1.6]} radius={0.4} position={[0, 0.6, 0]} material={materials.glossyWhite} />
        {/* High Vest Collar */}
        <RoundedBox args={[1.6, 0.6, 1.4]} radius={0.2} position={[0, 1.6, -0.2]} material={materials.glossyWhite} />
        
        {/* Tactical Chest Straps */}
        <Box args={[0.15, 2.0, 1.7]} position={[-0.8, 0.6, 0]} rotation={[0.1, 0, 0]} material={materials.strapMaterial} />
        <Box args={[0.15, 2.0, 1.7]} position={[0.8, 0.6, 0]} rotation={[0.1, 0, 0]} material={materials.strapMaterial} />
        
        {/* Chest Plate / Badge */}
        <Box args={[1.2, 0.8, 0.2]} position={[0, 0.7, 0.75]} material={materials.matteDark} />
        {/* Glowing Equalizer instead of arc reactor */}
        <LEDEqualizer position={[0, 0.7, 0.86]} />
        
        {/* Asymmetrical Neon Decal */}
        <Box args={[0.4, 0.1, 0.1]} position={[-1.0, 1.0, 0.75]} rotation={[0, 0, 0.2]} material={materials.neonPink} />

        {/* Lower torso abdomen plates */}
        <RoundedBox args={[2.0, 1.2, 1.3]} radius={0.15} position={[0, -0.8, 0]} material={materials.matteDark} />
        <Box args={[1.0, 0.8, 0.2]} position={[0, -0.8, 0.65]} material={materials.metallicAccent} />

        {/* Tactical Techwear Belt */}
        <RoundedBox args={[2.2, 0.4, 1.4]} radius={0.1} position={[0, -1.8, 0]} material={materials.strapMaterial} />
        {/* Floating pouches */}
        <RoundedBox args={[0.6, 0.7, 0.5]} radius={0.15} position={[-0.7, -1.9, 0.7]} material={materials.glossyWhite} />
        <RoundedBox args={[0.5, 0.6, 0.5]} radius={0.15} position={[0.7, -1.9, 0.7]} material={materials.glossyWhite} />
        {/* Glowing belt buckle signet */}
        <Box args={[0.5, 0.25, 0.15]} position={[0, -1.8, 0.7]} material={materials.neonCyan} />
      </AnimatedPart>

      {/* ============================================ */}
      {/* === LEFT ARM — Asymmetrical Bomber Sleeve === */}
      {/* ============================================ */}
      <AnimatedPart
        startPos={[6, 9, -6]} startRot={[-1.5, 0.5, 2]}
        endPos={[-2.2, 1.2, 0]} endRot={[0, 0, 0]}
        scrollY={scrollY} floatIntensity={2.5} floatSpeed={1.5}
      >
        {/* Huge Oversized Bomber Shoulder */}
        <Sphere args={[0.9, 32, 32]} scale={[1, 1.1, 1]} position={[0, 0.2, 0]} material={materials.glossyWhite} />
        {/* Glowing shoulder ring */}
        <Cylinder args={[0.92, 0.92, 0.1]} position={[0, -0.2, 0]} material={materials.neonPink} />
        
        {/* Bicep sleeve */}
        <Cylinder args={[0.65, 0.55, 1.5]} position={[0, -0.9, 0]} material={materials.matteDark} />
        
        {/* Forearm Prosthetic component */}
        <RoundedBox args={[0.7, 1.8, 0.7]} radius={0.15} position={[0, -2.6, 0]} material={materials.glossyWhite} />
        <Box args={[0.1, 1.2, 0.75]} position={[0.3, -2.6, 0]} material={materials.neonPurple} /> {/* Side glow */}
        
        {/* Cyber Hand */}
        <CyberHand position={[0, -3.8, 0]} side="left" scrollY={scrollY} />
      </AnimatedPart>

      {/* ============================================ */}
      {/* === RIGHT ARM — Exposed Cyber Tech === */}
      {/* ============================================ */}
      <AnimatedPart
        startPos={[-10, -5, 5]} startRot={[0.5, -1, -0.5]}
        endPos={[2.2, 1.2, 0]} endRot={[0, 0, 0]}
        scrollY={scrollY} floatIntensity={2} floatSpeed={1.8}
      >
        {/* Strapped low-profile shoulder */}
        <RoundedBox args={[1.3, 0.8, 1.3]} radius={0.2} position={[0, 0, 0]} material={materials.matteDark} />
        <Box args={[1.35, 0.1, 1.35]} position={[0, 0.2, 0]} material={materials.neonCyan} />
        
        {/* Bicep exposed cyber-muscles (cylinders) */}
        <Cylinder args={[0.2, 0.2, 1.5]} position={[-0.25, -1.0, 0]} material={materials.metallicAccent} />
        <Cylinder args={[0.2, 0.2, 1.5]} position={[0.25, -1.0, 0]} material={materials.metallicAccent} />
        
        {/* Forearm Prosthetic component */}
        <RoundedBox args={[0.7, 1.8, 0.7]} radius={0.15} position={[0, -2.6, 0]} material={materials.matteDark} />
        <Box args={[0.1, 1.2, 0.75]} position={[-0.3, -2.6, 0]} material={materials.neonCyan} /> {/* Side glow */}
        
        <CyberHand position={[0, -3.8, 0]} side="right" scrollY={scrollY} />
      </AnimatedPart>

      {/* ============================================ */}
      {/* === LEFT LEG — Baggy Cargo Tech === */}
      {/* ============================================ */}
      <AnimatedPart
        startPos={[-5, -12, -8]} startRot={[2, 0, -1]}
        endPos={[-1.0, -2.3, 0]} endRot={[0, 0, 0]}
        scrollY={scrollY} floatIntensity={1.5} floatSpeed={1.0}
      >
        {/* Hip Joint */}
        <Sphere args={[0.4, 16, 16]} position={[0, -0.2, 0]} material={materials.metallicAccent} />
        
        {/* Baggy Thigh Cargo pants */}
        <RoundedBox args={[1.4, 2.2, 1.4]} radius={0.3} position={[0, -1.2, 0]} material={materials.matteDark} />
        {/* Cargo Straps */}
        <Box args={[1.45, 0.2, 1.45]} position={[0, -1.8, 0]} material={materials.strapMaterial} />
        <Box args={[1.45, 0.2, 1.45]} position={[0, -0.8, 0]} material={materials.strapMaterial} />
        {/* Huge Cargo Pocket */}
        <RoundedBox args={[0.5, 1.2, 0.8]} radius={0.1} position={[-0.7, -1.2, 0.2]} material={materials.glossyWhite} />
        
        {/* Knee Guard */}
        <RoundedBox args={[0.8, 0.6, 0.8]} radius={0.1} position={[0, -2.6, 0.2]} material={materials.glossyWhite} />
        <Box args={[0.9, 0.1, 0.1]} position={[0, -2.6, 0.6]} material={materials.neonPink} />

        {/* Lower Leg Tube / Sock */}
        <Cylinder args={[0.5, 0.4, 2.0]} position={[0, -3.8, 0]} material={materials.matteDark} />
        <Cylinder args={[0.55, 0.55, 0.8]} position={[0, -3.5, 0]} material={materials.strapMaterial} />

        {/* Chunky Sci-Fi Sneaker */}
        <RoundedBox args={[1.2, 0.8, 2.0]} radius={0.2} position={[0, -5.0, 0.2]} material={materials.glossyWhite} />
        <RoundedBox args={[1.4, 0.3, 2.2]} radius={0.1} position={[0, -5.4, 0.2]} material={materials.matteDark} />
        {/* Sneaker Air Bubble / Glow */}
        <Box args={[1.5, 0.1, 0.8]} position={[0, -5.4, -0.4]} material={materials.neonCyan} />
      </AnimatedPart>

      {/* ============================================ */}
      {/* === RIGHT LEG — Asymmetrical Cargo === */}
      {/* ============================================ */}
      <AnimatedPart
        startPos={[10, -9, -3]} startRot={[-1.5, 1, 0.5]}
        endPos={[1.0, -2.3, 0]} endRot={[0, 0, 0]}
        scrollY={scrollY} floatIntensity={1.8} floatSpeed={1.3}
      >
        {/* Hip Joint */}
        <Sphere args={[0.4, 16, 16]} position={[0, -0.2, 0]} material={materials.metallicAccent} />
        
        {/* Baggy Thigh Cargo pants */}
        <RoundedBox args={[1.4, 2.2, 1.4]} radius={0.3} position={[0, -1.2, 0]} material={materials.matteDark} />
        <Box args={[1.45, 0.2, 1.45]} position={[0, -1.4, 0]} material={materials.strapMaterial} />
        
        {/* Decal / Glow strip on right thigh */}
        <Box args={[0.1, 1.4, 0.1]} position={[0.7, -1.2, 0.7]} material={materials.neonPurple} />
        
        {/* Knee Guard */}
        <RoundedBox args={[0.8, 0.6, 0.8]} radius={0.1} position={[0, -2.6, 0.2]} material={materials.glossyWhite} />

        {/* Lower Leg exposed armor plates */}
        <Cylinder args={[0.5, 0.4, 2.0]} position={[0, -3.8, 0]} material={materials.matteDark} />
        <RoundedBox args={[0.6, 1.5, 0.6]} radius={0.1} position={[0, -3.8, 0.1]} material={materials.glossyWhite} />

        {/* Chunky Sci-Fi Sneaker */}
        <RoundedBox args={[1.2, 0.8, 2.0]} radius={0.2} position={[0, -5.0, 0.2]} material={materials.matteDark} />
        <RoundedBox args={[1.4, 0.3, 2.2]} radius={0.1} position={[0, -5.4, 0.2]} material={materials.glossyWhite} />
        {/* Sneaker Air Bubble / Glow */}
        <Box args={[1.5, 0.1, 0.8]} position={[0, -5.4, -0.4]} material={materials.neonPink} />
      </AnimatedPart>

    </group>
  );
}
