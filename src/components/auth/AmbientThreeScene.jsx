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

function CursorReactiveRig() {
  const rigRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);

  useFrame((state, delta) => {
    if (rigRef.current) {
      // Smooth MotionSites-style cursor parallax damping
      const targetX = state.pointer.y * 0.14;
      const targetY = state.pointer.x * 0.22;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, delta * 3);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, delta * 3);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.12;
      ring1Ref.current.rotation.x += delta * 0.05;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.09;
      ring2Ref.current.rotation.y += delta * 0.07;
    }
  });

  return (
    <group ref={rigRef} position={[-1.4, 0, -2]}>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.45}>
        <mesh ref={ring1Ref} rotation={[0.5, 0.2, 0]}>
          <torusGeometry args={[2.5, 0.018, 16, 100]} />
          <meshStandardMaterial
            color="#e1314e"
            emissive="#9e1b32"
            emissiveIntensity={0.6}
            transparent
            opacity={0.45}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-0.4, 0.6, 0.3]}>
          <torusGeometry args={[1.85, 0.014, 16, 90]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#b45309"
            emissiveIntensity={0.5}
            transparent
            opacity={0.35}
            roughness={0.25}
            metalness={0.8}
          />
        </mesh>
      </Float>
    </group>
  );
}

function DepthParticles() {
  const pointsRef = useRef(null);

  const positions = useMemo(() => {
    const count = 80;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (((Math.sin(i * 17.31) * 43758.5453) % 1) + 1) % 1 * 16 - 8;
      arr[i * 3 + 1] = (((Math.cos(i * 63.17) * 24634.6345) % 1) + 1) % 1 * 10 - 5;
      arr[i * 3 + 2] = -2 - (i % 5) * 0.9;
    }
    return arr;
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.018 + state.pointer.x * 0.08;
    pointsRef.current.rotation.x = state.pointer.y * 0.05;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial size={0.038} color="#f4f4f5" transparent opacity={0.38} sizeAttenuation />
    </points>
  );
}

export default function AmbientThreeScene() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] opacity-80">
      <WebGLErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6], fov: 45 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={0.6} />
          <pointLight position={[4, 4, 4]} intensity={1.2} color="#fda4af" />
          <CursorReactiveRig />
          <DepthParticles />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
