import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type MouseRef = React.MutableRefObject<{ x: number; y: number }>;

const NODE_COLORS = ['#6366F1', '#8B5CF6', '#10B981'];

interface RingCfg {
  radius: number;
  tube: number;
  color: string;
  opacity: number;
  tilt: [number, number];
  spin: number;
}

const RINGS: RingCfg[] = [
  { radius: 1.5, tube: 0.006, color: '#6366F1', opacity: 0.85, tilt: [1.15, 0.4], spin: 0.0042 },
  { radius: 1.85, tube: 0.007, color: '#8B5CF6', opacity: 0.8, tilt: [0.5, 1.25], spin: -0.0034 },
  { radius: 2.2, tube: 0.006, color: '#10B981', opacity: 0.78, tilt: [1.5, -0.6], spin: 0.003 },
];

const buildNodes = () => {
  const count = 26;
  const nodes: { x: number; y: number; z: number; c: string }[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = phi * i;
    nodes.push({
      x: r * Math.cos(theta),
      y,
      z: r * Math.sin(theta),
      c: NODE_COLORS[i % NODE_COLORS.length],
    });
  }
  return nodes;
};

interface RingOrbitProps {
  cfg: RingCfg;
}

const RingOrbit: React.FC<RingOrbitProps> = ({ cfg }) => {
  const spinRef = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    if (!spinRef.current) return;
    spinRef.current.rotation.z += cfg.spin * delta * 60;
  });

  return (
    <group rotation={[cfg.tilt[0], cfg.tilt[1], 0]}>
        <mesh ref={spinRef} rotation={[0, 0, 0]}>
          <torusGeometry args={[cfg.radius, cfg.tube, 12, 128]} />
          <meshBasicMaterial color={cfg.color} transparent opacity={cfg.opacity} />
        </mesh>
        <mesh>
          <torusGeometry args={[cfg.radius, cfg.tube + 0.014, 12, 128]} />
          <meshBasicMaterial color={cfg.color} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
  );
};

export const NeuralOrbital3D: React.FC<{ mouseRef: MouseRef }> = ({ mouseRef }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const coreRef = useRef<THREE.Group>(null!);

  const nodes = useMemo(buildNodes, []);
  const nodeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(nodes.map(n => [n.x, n.y, n.z]).flat(), 3));
    return g;
  }, [nodes]);
  const linkGeo = useMemo(() => {
    const pts: number[] = [];
    nodes.forEach(n => {
      pts.push(n.x, n.y, n.z, 0, 0, 0);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [nodes]);
  const cloudGeo = useMemo(() => {
    const pts: number[] = [];
    const n = 130;
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
        Math.random() * 2 - 1
      );
      if (v.length() > 0.86) v.setLength(0.86);
      pts.push(v.x, v.y, v.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  useFrame(() => {
    if (!groupRef.current || !coreRef.current) return;
    const g = groupRef.current;
    g.rotation.y += 0.0018;
    const targetX = -mouseRef.current.y * 0.4;
    const targetY = mouseRef.current.x * 0.65;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, 0.055);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, mouseRef.current.x * 0.08, 0.05);
    coreRef.current.rotation.y += 0.0022;
    coreRef.current.rotation.z -= 0.0014;
  });

  return (
    <group ref={groupRef} scale={1.2}>
      {/* Center glow */}
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshBasicMaterial color="#4F46E5" transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Neural core */}
      <group ref={coreRef}>
        <mesh>
          <sphereGeometry args={[0.88, 24, 24]} />
          <meshBasicMaterial color="#8B5CF6" wireframe transparent opacity={0.22} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.12, 24, 24]} />
          <meshBasicMaterial color="#6366F1" wireframe transparent opacity={0.18} />
        </mesh>
        <points geometry={cloudGeo}>
          <pointsMaterial size={0.022} color="#6366F1" transparent opacity={0.7} sizeAttenuation depthWrite={false} />
        </points>
        <points geometry={nodeGeo}>
          <pointsMaterial size={0.052} color="#8B5CF6" transparent opacity={0.9} sizeAttenuation depthWrite={false} />
        </points>
        <line geometry={linkGeo}>
          <lineBasicMaterial color="#6366F1" transparent opacity={0.4} />
        </line>
        {nodes.map((n, i) => (
          <mesh key={i} position={[n.x, n.y, n.z]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshBasicMaterial color={n.c} />
          </mesh>
        ))}
      </group>

      {/* Orbital rings */}
      {RINGS.map((cfg, i) => (
        <RingOrbit key={i} cfg={cfg} innerRef={groupRef} />
      ))}
    </group>
  );
};