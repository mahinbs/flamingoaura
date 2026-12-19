import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function supportsWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch (err) {
    return false;
  }
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

const CIRCUIT_ROUTES = [
  {
    points: [
      [-1.35, -0.15, 1.45],
      [-0.75, -0.15, 1.45],
      [-0.45, 0.32, 0.95],
      [-0.1, 0.55, 0.55],
    ],
    speed: 0.34,
    offset: 0.0,
  },
  {
    points: [
      [-1.05, -0.18, 1.25],
      [-0.5, -0.18, 1.25],
      [-0.22, 0.25, 0.85],
      [0.12, 0.5, 0.45],
    ],
    speed: 0.34,
    offset: 0.25,
  },
  {
    points: [
      [-1.85, 0.42, 0.45],
      [-1.65, 1.15, 0.2],
      [-0.95, 1.75, -0.35],
      [0.35, 1.78, -0.75],
      [1.45, 1.35, -0.35],
    ],
    speed: 0.26,
    offset: 0.15,
  },
  {
    points: [
      [0.55, 0.42, 0.2],
      [1.15, 0.42, 0.55],
      [1.55, 0.15, 1.1],
      [1.85, -0.1, 1.2],
    ],
    speed: 0.38,
    offset: 0.5,
  },
  {
    points: [
      [-1.4, -0.22, 0.2],
      [-1.95, -0.22, 0.85],
      [-1.2, -0.25, 1.65],
      [-0.1, -0.22, 1.7],
      [0.95, -0.22, 1.45],
    ],
    speed: 0.29,
    offset: 0.65,
  },
  {
    points: [
      [0.65, 0.72, -0.55],
      [1.15, 0.92, -0.2],
      [1.65, 0.68, 0.55],
      [1.75, 0.12, 0.85],
    ],
    speed: 0.32,
    offset: 0.82,
  },
];

function CircuitConduit({
  points,
  speed,
  offset,
  paused,
  glowMat,
  tubeMat,
  pulseGeo,
}) {
  const pulseRef = useRef();

  const { curve, tubeGeo } = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const catmull = new THREE.CatmullRomCurve3(vectors, false, "catmullrom", 0.35);
    const geometry = new THREE.TubeGeometry(catmull, 28, 0.018, 6, false);
    return { curve: catmull, tubeGeo: geometry };
  }, [points]);

  useFrame(({ clock }) => {
    if (!pulseRef.current || paused) return;
    const t = (clock.getElapsedTime() * speed + offset) % 1;
    const pos = curve.getPointAt(t);
    pulseRef.current.position.copy(pos);
  });

  return (
    <group>
      <mesh geometry={tubeGeo} material={tubeMat} />
      <mesh ref={pulseRef} geometry={pulseGeo} material={glowMat} />
    </group>
  );
}

function IsometricArchitectureScene({ pointerRef, paused = false }) {
  const rootRef = useRef();
  const panelRefs = [useRef(), useRef(), useRef()];
  const donutRef = useRef();
  const coreCubeRef = useRef();
  const leftFloatingCubeRef = useRef();
  const chartGroupRef = useRef();

  const materials = useMemo(() => {
    const baseSlate = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#131a34"),
      roughness: 0.38,
      metalness: 0.72,
    });
    const baseTeal = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1a4d5c"),
      roughness: 0.32,
      metalness: 0.64,
    });
    const deepTower = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#192246"),
      roughness: 0.34,
      metalness: 0.68,
    });
    const glassPanel = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#73d4e3"),
      roughness: 0.14,
      metalness: 0.2,
      transparent: true,
      opacity: 0.52,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const pulseGeo = new THREE.SphereGeometry(0.052, 8, 8);
    const pinkBlock = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e91e72"),
      emissive: new THREE.Color("#ff68b4"),
      emissiveIntensity: 0.48,
      roughness: 0.28,
      metalness: 0.35,
    });
    const pinkGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ff84c4"),
      emissive: new THREE.Color("#ff68b4"),
      emissiveIntensity: 2.3,
      roughness: 0.2,
    });
    const cyanGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#63bccb"),
      emissive: new THREE.Color("#46dff7"),
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const circuitTube = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ff68b4"),
      emissive: new THREE.Color("#e91e72"),
      emissiveIntensity: 1.35,
      roughness: 0.25,
    });

    return {
      baseSlate,
      baseTeal,
      deepTower,
      glassPanel,
      pinkBlock,
      pinkGlow,
      cyanGlow,
      circuitTube,
      pulseGeo,
    };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    const t = clock.getElapsedTime();
    const pointer = pointerRef?.current || { x: 0, y: 0, active: false };
    const dt = Math.min(0.05, delta);
    const lerpSpeed = 1 - Math.exp(-dt * 5.5);

    const idleYaw = paused ? 0 : Math.sin(t * 0.42) * 0.14;
    const idlePitch = paused ? 0 : Math.cos(t * 0.35) * 0.04;
    const idleFloatY = paused ? 0 : Math.sin(t * 1.05) * 0.09;

    const targetYaw = idleYaw + (pointer.active ? pointer.x * 0.28 : 0);
    const targetPitch = idlePitch + (pointer.active ? pointer.y * 0.14 : 0);

    rootRef.current.rotation.y +=
      (targetYaw - rootRef.current.rotation.y) * lerpSpeed;
    rootRef.current.rotation.x +=
      (targetPitch - rootRef.current.rotation.x) * lerpSpeed;
    rootRef.current.position.y +=
      (idleFloatY - rootRef.current.position.y) * lerpSpeed;

    if (paused) return;

    // Subtle harmonic breathing along Z between the 3 stacked glass compute panels
    const zOffsets = [0.64, 0.22, -0.2];
    panelRefs.forEach((ref, idx) => {
      if (!ref.current) return;
      ref.current.position.z =
        zOffsets[idx] + Math.sin(t * 1.4 + idx * 0.9) * 0.045;
    });

    if (donutRef.current) {
      donutRef.current.rotation.z = t * 0.95;
      donutRef.current.rotation.y = Math.sin(t * 0.6) * 0.25;
    }

    if (coreCubeRef.current) {
      coreCubeRef.current.rotation.y = t * 0.55;
      coreCubeRef.current.position.y = 0.55 + Math.sin(t * 1.8) * 0.05;
    }

    if (leftFloatingCubeRef.current) {
      leftFloatingCubeRef.current.position.y =
        0.52 + Math.sin(t * 1.6 + 1.1) * 0.06;
    }

    if (chartGroupRef.current) {
      chartGroupRef.current.position.y = 0.25 + Math.sin(t * 1.2 + 0.5) * 0.04;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Main Tiered Isometric Base Platforms */}
      <RoundedBox
        args={[3.6, 0.24, 3.2]}
        radius={0.08}
        smoothness={2}
        position={[0.15, -0.52, 0.15]}
        material={materials.baseSlate}
      />
      <RoundedBox
        args={[2.75, 0.2, 2.35]}
        radius={0.06}
        smoothness={2}
        position={[0.15, -0.32, 0.05]}
        material={materials.baseTeal}
      />
      <RoundedBox
        args={[2.25, 0.14, 1.9]}
        radius={0.05}
        smoothness={2}
        position={[0.15, -0.17, 0]}
        material={materials.baseSlate}
      />

      {/* Front-Left Compute Hub Pad */}
      <RoundedBox
        args={[1.05, 0.26, 0.72]}
        radius={0.05}
        smoothness={2}
        position={[-0.95, -0.25, 1.22]}
        material={materials.deepTower}
      />
      <mesh position={[-0.95, -0.11, 1.22]} material={materials.pinkGlow}>
        <boxGeometry args={[0.72, 0.03, 0.42]} />
      </mesh>

      {/* Left Pink & Cyan Processor Cube Stack */}
      <RoundedBox
        args={[0.68, 0.22, 0.68]}
        radius={0.05}
        smoothness={2}
        position={[-1.78, -0.18, 0.35]}
        material={materials.baseSlate}
      />
      <RoundedBox
        args={[0.52, 0.22, 0.52]}
        radius={0.05}
        smoothness={2}
        position={[-1.78, 0.08, 0.35]}
        material={materials.pinkBlock}
      />
      <RoundedBox
        ref={leftFloatingCubeRef}
        args={[0.42, 0.32, 0.42]}
        radius={0.05}
        smoothness={2}
        position={[-1.78, 0.52, 0.35]}
        material={materials.glassPanel}
      />

      {/* Bottom-Front Crystalline Data Cube Platform */}
      <RoundedBox
        args={[0.85, 0.18, 0.85]}
        radius={0.04}
        smoothness={2}
        position={[0.2, -0.45, 1.55]}
        material={materials.deepTower}
      />
      <RoundedBox
        args={[0.52, 0.34, 0.52]}
        radius={0.04}
        smoothness={2}
        position={[0.2, -0.2, 1.55]}
        material={materials.glassPanel}
      />

      {/* Right Stepped Pink Stair Blocks (matching bottom-right steps) */}
      <RoundedBox
        args={[0.52, 0.16, 1.25]}
        radius={0.04}
        smoothness={2}
        position={[1.42, -0.48, 0.88]}
        material={materials.baseTeal}
      />
      {[0, 1, 2].map((step) => (
        <RoundedBox
          key={`step-${step}`}
          args={[0.42, 0.16, 0.32]}
          radius={0.03}
          smoothness={2}
          position={[1.42, -0.3 + step * 0.14, 1.15 - step * 0.3]}
          material={materials.pinkBlock}
        />
      ))}

      {/* Three Stacked Center Frosted Glass Panels */}
      {[0, 1, 2].map((idx) => (
        <RoundedBox
          key={`center-panel-${idx}`}
          ref={panelRefs[idx]}
          args={[1.48, 1.18, 0.06]}
          radius={0.06}
          smoothness={2}
          position={[-0.08 + idx * 0.16, 0.58 + idx * 0.08, 0.64 - idx * 0.42]}
          material={materials.glassPanel}
        />
      ))}

      {/* Floating Glowing Compute Core Inside Panels */}
      <RoundedBox
        ref={coreCubeRef}
        args={[0.42, 0.42, 0.42]}
        radius={0.06}
        smoothness={2}
        position={[0.05, 0.55, 0.25]}
        material={materials.pinkBlock}
      />

      {/* Rear Left Frosted Panels */}
      <RoundedBox
        args={[0.88, 0.92, 0.05]}
        radius={0.05}
        smoothness={2}
        position={[-1.08, 1.05, -0.62]}
        material={materials.glassPanel}
      />
      <RoundedBox
        args={[0.88, 0.92, 0.05]}
        radius={0.05}
        smoothness={2}
        position={[-0.78, 1.18, -0.88]}
        material={materials.glassPanel}
      />

      {/* Rear Vertical Architectural Server Monoliths */}
      <RoundedBox
        args={[0.72, 1.92, 0.45]}
        radius={0.06}
        smoothness={2}
        position={[1.1, 0.55, -1.1]}
        material={materials.deepTower}
      />
      <RoundedBox
        args={[0.62, 1.25, 0.55]}
        radius={0.06}
        smoothness={2}
        position={[1.55, 0.15, -0.38]}
        material={materials.baseTeal}
      />
      <mesh position={[1.1, 1.28, -0.86]} material={materials.pinkGlow}>
        <boxGeometry args={[0.48, 0.04, 0.02]} />
      </mesh>
      <mesh position={[1.1, 1.14, -0.86]} material={materials.cyanGlow}>
        <boxGeometry args={[0.36, 0.03, 0.02]} />
      </mesh>

      {/* Right Glass Analytics Panel & Mini Bars */}
      <group
        ref={chartGroupRef}
        position={[1.76, 0.25, 0.72]}
        rotation={[0, -0.58, 0]}
      >
        <RoundedBox
          args={[0.92, 0.85, 0.05]}
          radius={0.05}
          smoothness={2}
          material={materials.glassPanel}
        />
        {[-0.22, -0.07, 0.08, 0.23].map((bx, i) => (
          <mesh
            key={`bar-${bx}`}
            position={[bx, -0.14 + i * 0.05, 0.04]}
            material={i % 2 === 0 ? materials.pinkBlock : materials.cyanGlow}
          >
            <boxGeometry args={[0.08, 0.2 + i * 0.11, 0.03]} />
          </mesh>
        ))}
      </group>

      {/* Top-Right Rotating Dual-Color Telemetry Donut Ring */}
      <group ref={donutRef} position={[1.65, 1.42, -0.18]}>
        <mesh material={materials.cyanGlow}>
          <torusGeometry args={[0.24, 0.045, 14, 36, Math.PI * 1.15]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI * 1.2]} material={materials.pinkGlow}>
          <torusGeometry args={[0.24, 0.045, 14, 36, Math.PI * 0.75]} />
        </mesh>
      </group>

      {/* Animated Pink Data Conduits & Travelling Light Pulses */}
      {CIRCUIT_ROUTES.map((route, idx) => (
        <CircuitConduit
          key={`conduit-${idx}`}
          points={route.points}
          speed={route.speed}
          offset={route.offset}
          paused={paused}
          glowMat={materials.pinkGlow}
          tubeMat={materials.circuitTube}
          pulseGeo={materials.pulseGeo}
        />
      ))}
    </group>
  );
}

function IsometricFallbackSvg() {
  return (
    <div className="fa-iso3d-fallback" aria-hidden="true">
      <svg viewBox="0 0 400 320" fill="none">
        <defs>
          <linearGradient id="faIsoFallbackPink" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff68b4" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#63bccb" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <polygon
          points="200,45 330,115 200,185 70,115"
          fill="rgba(25, 34, 70, 0.65)"
          stroke="url(#faIsoFallbackPink)"
          strokeWidth="1.5"
        />
        <polygon
          points="200,85 310,145 200,205 90,145"
          fill="rgba(115, 212, 227, 0.16)"
          stroke="#63bccb"
          strokeWidth="1.2"
        />
        <polygon
          points="200,125 290,175 200,225 110,175"
          fill="rgba(255, 104, 180, 0.14)"
          stroke="#ff68b4"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function IsometricArchitecture3D({ pointerRef, inView = true }) {
  const [canWebGL, setCanWebGL] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setCanWebGL(supportsWebGL());
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq) {
      const update = () => setReducedMotion(mq.matches);
      update();
      mq.addEventListener?.("change", update);
      return () => mq.removeEventListener?.("change", update);
    }
    return undefined;
  }, []);

  if (!canWebGL) {
    return <IsometricFallbackSvg />;
  }

  const paused = reducedMotion || !inView;

  return (
    <CanvasErrorBoundary fallback={<IsometricFallbackSvg />}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={paused ? "demand" : "always"}
        camera={{ position: [5.4, 3.85, 5.4], fov: 35, near: 0.1, far: 50 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <ambientLight intensity={0.75} color="#b8c4ff" />
        <directionalLight
          position={[5, 8, 6]}
          intensity={1.7}
          color="#e8f7ff"
        />
        <directionalLight
          position={[-6, 3, -4]}
          intensity={1.15}
          color="#63bccb"
        />
        <pointLight
          position={[1.5, 2.2, 2.8]}
          intensity={2.4}
          distance={12}
          color="#ff68b4"
        />
        <pointLight
          position={[-2.2, 0.6, 1.5]}
          intensity={1.6}
          distance={10}
          color="#e91e72"
        />

        <IsometricArchitectureScene pointerRef={pointerRef} paused={paused} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}

export default IsometricArchitecture3D;
