import React from 'react';
import { Canvas } from '@react-three/fiber';
import { NeuralOrbital3D, type MouseRef } from './NeuralOrbital3D';

class OrbitalGuard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export const OrbitalScene: React.FC<{ mouseRef: MouseRef }> = ({ mouseRef }) => (
  <OrbitalGuard>
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.6], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      frameloop="always"
    >
      <NeuralOrbital3D mouseRef={mouseRef} />
    </Canvas>
  </OrbitalGuard>
);