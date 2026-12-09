import { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function FloatingWireframe({ position, scale, speed, color }) {
  const meshRef = useRef(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += delta * speed * 0.25;
    meshRef.current.rotation.y += delta * speed * 0.35;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.45} floatIntensity={0.8}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={color}
          wireframe
          transparent
          opacity={0.22}
          roughness={0.4}
        />
      </mesh>
    </Float>
  );
}

function SubtleParticles() {
  const pointsRef = useRef(null);

  const positions = useMemo(() => {
    const count = 55;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 14 - 7;
      arr[i * 3 + 1] = (Math.cos(i * 78.233) * 12345.678 % 1) * 9 - 4.5;
      arr[i * 3 + 2] = -2 - (i % 5) * 0.9;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02;
  });

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.045}
        color="#f59e0b"
        transparent
        opacity={0.42}
        sizeAttenuation
      />
    </points>
  );
}

export default function AmbientThreeScene() {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 opacity-75">
      <WebGLErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6], fov: 48 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 5, 3]} intensity={0.9} color="#fda4af" />
          <FloatingWireframe position={[-4.2, 2.1, -1.5]} scale={1.15} speed={0.55} color="#f43f5e" />
          <FloatingWireframe position={[4.3, -1.8, -2]} scale={1.35} speed={0.45} color="#fbbf24" />
          <FloatingWireframe position={[3.4, 2.5, -3]} scale={0.75} speed={0.65} color="#38bdf8" />
          <SubtleParticles />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
