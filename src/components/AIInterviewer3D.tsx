import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type InterviewerState = 'idle' | 'speaking' | 'listening' | 'warning';

interface MorphingSphereProps {
  state: InterviewerState;
}

const STATE_COLORS: Record<InterviewerState, THREE.Color> = {
  idle: new THREE.Color('#8B5CF6'),
  speaking: new THREE.Color('#8B5CF6'),
  listening: new THREE.Color('#4F8EF7'),
  warning: new THREE.Color('#F59E0B'),
};

const MorphingSphere: React.FC<MorphingSphereProps> = ({ state }) => {
  const matRef = useRef<THREE.MeshStandardMaterial>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const colorRef = useRef(new THREE.Color('#8B5CF6'));

  const base = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 4);
    const attr = g.attributes.position;
    const arr = new Float32Array(attr.count * 3);
    for (let i = 0; i < attr.count; i++) arr.set([attr.getX(i), attr.getY(i), attr.getZ(i)], i * 3);
    g.dispose();
    return arr;
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base), 3));
    return g;
  }, [base]);

  useEffect(() => () => {
    geo.dispose();
  }, [geo]);

  // Vertex morphing + shared material/group updates are imperative 3D work owned
  // by the render loop (not React state), so this block is intentionally excluded
  // from the react-hooks/immutability check that guards values passed to hooks.
  /* eslint-disable react-hooks/immutability */
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    const pos = geo.attributes.position;
    const arr = pos.array as Float32Array;
    const count = pos.count;

    const amp =
      state === 'speaking' ? 0.16
      : state === 'listening' ? 0.09
      : state === 'warning' ? 0.18
      : 0.05;
    const speed = state === 'warning' ? 9 : state === 'speaking' ? 3.1 : 2.2;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = base[i3];
      const y = base[i3 + 1];
      const z = base[i3 + 2];
      const n =
        Math.sin(x * 4.2 + t * speed) +
        Math.sin(y * 3.6 - t * speed * 0.8) +
        Math.sin(z * 4.6 + t * speed * 0.6) +
        Math.sin((x + y + z) * 2.4 + t * speed * 0.45);
      let scale = 1 + (n / 4) * amp;

      if (state === 'listening') {
        const l = Math.sqrt(x * x + y * y + z * z);
        scale += 0.05 * Math.abs(Math.sin(t * 2.1 - l * 7.5));
      }
      if (state === 'warning') scale += 0.04 * Math.sin(t * 12);

      arr[i3] = x * scale;
      arr[i3 + 1] = y * scale;
      arr[i3 + 2] = z * scale;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.boundingSphere?.copy(new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1.25));

    // smooth color transitions
    colorRef.current.lerp(STATE_COLORS[state], 0.08);
    if (matRef.current) {
      matRef.current.color.copy(colorRef.current);
      matRef.current.emissive.copy(colorRef.current).multiplyScalar(
        state === 'warning' ? 0.35 + 0.15 * Math.sin(t * 10) : 0.22
      );
    }

    // subtle floating + rotation
    if (groupRef.current) {
      groupRef.current.rotation.y += state === 'warning' ? 0.03 : 0.004;
      groupRef.current.position.y = Math.sin(t * 1.2) * 0.08;
      const pulse = state === 'speaking' ? 1 + 0.03 * Math.sin(t * 5) : 1;
      groupRef.current.scale.setScalar(pulse);
    }
    if (glowRef.current) {
      const m = glowRef.current.material as THREE.MeshBasicMaterial;
      (m.color as THREE.Color).copy(colorRef.current);
      const opacity = state === 'warning' ? 0.22 : 0.15;
      m.opacity = opacity + Math.sin(t * 3) * 0.04;
    }
  });
  /* eslint-enable react-hooks/immutability */

  const matColor = state === 'warning' ? '#F59E0B' : state === 'listening' ? '#4F8EF7' : '#8B5CF6';

  return (
    <group ref={groupRef}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.45, 32, 32]} />
        <meshBasicMaterial color={matColor} transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh geometry={geo}>
        <meshStandardMaterial
          ref={matRef}
          color={matColor}
          emissive={matColor}
          emissiveIntensity={0.3}
          roughness={0.35}
          metalness={0.15}
          flatShading
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.12, 1]} />
        <meshBasicMaterial color={matColor} wireframe transparent opacity={0.16} />
      </mesh>
    </group>
  );
};

const InterviewerLights: React.FC = () => (
  <>
    <ambientLight intensity={0.35} />
    <pointLight position={[2.4, 2.6, 3]} intensity={40} color="#A78BFA" />
    <pointLight position={[-3, -2, 2]} intensity={26} color="#10B981" />
    <pointLight position={[0, 1.4, -3]} intensity={20} color="#4F8EF7" />
  </>
);

class InterviewerGuard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export const AIInterviewer3D: React.FC<{ state: InterviewerState; size?: number }> = ({ state, size = 220 }) => (
  <InterviewerGuard>
    <div
      className="relative"
      style={{ width: size, height: size }}
      data-interviewer-state={state}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 3.1], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <InterviewerLights />
        <MorphingSphere state={state} />
      </Canvas>
    </div>
  </InterviewerGuard>
);