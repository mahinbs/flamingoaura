import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Articulated Three.js friendly white ceramic robot aligned with the
 * Flamingo Aura character spec and Storyboard (Shots 01-11).
 *
 * All pointer tracking and animation updates happen inside useFrame using refs
 * so cursor movement triggers zero React re-renders.
 */
function FlamingoRobotModel({
  pointerRef,
  animationMode = "idle",
  isPaused = false,
  scrollProgressRef,
  entranceProgressRef,
  isMobile = false,
}) {
  const rootRef = useRef();
  const bodyBounceRef = useRef();
  const neckRef = useRef();
  const headRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const leftIrisRef = useRef();
  const rightIrisRef = useRef();
  const aiCoreRef = useRef();
  const haloGroupRef = useRef();
  const orbitalRing1Ref = useRef();
  const orbitalRing2Ref = useRef();
  const rightShoulderRef = useRef();
  const rightElbowRef = useRef();
  const rightHandRef = useRef();
  const leftShoulderRef = useRef();
  const leftElbowRef = useRef();
  const xrayGroupRef = useRef();

  const simTimeRef = useRef(0);
  const blinkStateRef = useRef({ nextBlinkAt: 2.2, blinkingUntil: 0 });

  const isXray = animationMode === "xray";

  const materials = useMemo(() => {
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f5f7fb"),
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
      transparent: isXray,
      opacity: isXray ? 0.22 : 1.0,
      depthWrite: !isXray,
    });

    const jointDark = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#232934"),
      roughness: 0.34,
      metalness: 0.78,
      transparent: isXray,
      opacity: isXray ? 0.35 : 1.0,
    });

    const accentTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#131823"),
      roughness: 0.28,
      metalness: 0.65,
      transparent: isXray,
      opacity: isXray ? 0.45 : 1.0,
    });

    const visorGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#04060b"),
      roughness: 0.06,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: isXray,
      opacity: isXray ? 0.25 : 1.0,
    });

    const cyanGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#63bccb"),
      emissive: new THREE.Color("#36d9f4"),
      emissiveIntensity: 2.3,
      roughness: 0.15,
      metalness: 0.1,
    });

    const pinkGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e91e72"),
      emissive: new THREE.Color("#e91e72"),
      emissiveIntensity: 1.9,
      roughness: 0.2,
      metalness: 0.1,
    });

    const xrayWire = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#63bccb"),
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });

    return {
      ceramic,
      jointDark,
      accentTrim,
      visorGlass,
      cyanGlow,
      pinkGlow,
      xrayWire,
    };
  }, [isXray]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!isPaused) {
      simTimeRef.current += dt;
    }
    const t = simTimeRef.current;

    const entrance = entranceProgressRef ? entranceProgressRef.current : 1;
    const scrollProg = scrollProgressRef ? scrollProgressRef.current : 0;

    // Root entrance & scroll motion (never rotates body toward cursor)
    if (rootRef.current) {
      const targetScale = THREE.MathUtils.lerp(0.82, isMobile ? 0.88 : 1.0, entrance);
      rootRef.current.scale.setScalar(targetScale);

      const scrollRotY =
        animationMode === "scroll"
          ? Math.sin(t * 0.65) * 0.45
          : scrollProg * Math.PI * 0.32;
      const scrollLiftY =
        animationMode === "scroll"
          ? Math.sin(t * 0.9) * 0.12
          : -scrollProg * 0.22;

      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        -0.14 + scrollRotY,
        6,
        dt
      );
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        -0.32 + scrollLiftY + (1 - entrance) * -0.45,
        6,
        dt
      );
    }

    // Gentle floating & breathing
    if (bodyBounceRef.current) {
      const floatAmp = animationMode === "tracking" ? 0.025 : 0.055;
      bodyBounceRef.current.position.y = Math.sin(t * 1.55) * floatAmp;
      bodyBounceRef.current.rotation.z = Math.sin(t * 0.85) * 0.014;
    }

    // Pointer tracking (Eyes move strongly; head follows subtly; body never follows)
    const pointer = pointerRef ? pointerRef.current : { x: 0, y: 0, active: false };
    let targetX = pointer.active ? pointer.x : 0;
    let targetY = pointer.active ? pointer.y : 0;

    if (!pointer.active && animationMode === "tracking") {
      targetX = Math.sin(t * 1.1) * 0.72;
      targetY = Math.cos(t * 0.8) * 0.45;
    }

    const headYaw = THREE.MathUtils.clamp(targetX * 0.24, -0.26, 0.26);
    const headPitch = THREE.MathUtils.clamp(-targetY * 0.15, -0.16, 0.16);
    const idleHeadSway = pointer.active ? 0 : Math.sin(t * 0.95) * 0.045;
    const waveTilt = animationMode === "wave" ? 0.07 : 0;

    if (neckRef.current) {
      neckRef.current.rotation.y = THREE.MathUtils.damp(
        neckRef.current.rotation.y,
        headYaw * 0.45 + idleHeadSway * 0.5,
        6,
        dt
      );
    }

    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        headYaw * 0.75 + idleHeadSway,
        7,
        dt
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        headPitch + Math.sin(t * 1.2) * 0.02,
        7,
        dt
      );
      headRef.current.rotation.z = THREE.MathUtils.damp(
        headRef.current.rotation.z,
        waveTilt + Math.cos(t * 0.75) * 0.02,
        5,
        dt
      );
    }

    // Eye blinking scheduler
    const blink = blinkStateRef.current;
    if (!isPaused && t >= blink.nextBlinkAt) {
      blink.blinkingUntil = t + 0.16;
      blink.nextBlinkAt = t + 3.2 + ((Math.sin(t * 7.1) + 1) * 1.1);
    }
    const isBlinking = t < blink.blinkingUntil;
    const blinkScaleY = isBlinking ? 0.12 : 1.0;

    // Independent eye tracking (stronger than head movement)
    const eyeYaw = THREE.MathUtils.clamp(targetX * 0.32, -0.34, 0.34);
    const eyePitch = THREE.MathUtils.clamp(-targetY * 0.22, -0.24, 0.24);
    const eyeOffsetX = THREE.MathUtils.clamp(targetX * 0.065, -0.075, 0.075);
    const eyeOffsetY = THREE.MathUtils.clamp(targetY * 0.048, -0.055, 0.055);

    [leftEyeRef.current, rightEyeRef.current].forEach((eyeGroup, idx) => {
      if (!eyeGroup) return;
      const baseX = idx === 0 ? -0.175 : 0.175;
      eyeGroup.position.x = THREE.MathUtils.damp(
        eyeGroup.position.x,
        baseX + eyeOffsetX,
        14,
        dt
      );
      eyeGroup.position.y = THREE.MathUtils.damp(
        eyeGroup.position.y,
        0.015 + eyeOffsetY,
        14,
        dt
      );
      eyeGroup.rotation.y = THREE.MathUtils.damp(eyeGroup.rotation.y, eyeYaw, 14, dt);
      eyeGroup.rotation.x = THREE.MathUtils.damp(eyeGroup.rotation.x, eyePitch, 14, dt);
      eyeGroup.scale.y = THREE.MathUtils.damp(eyeGroup.scale.y, blinkScaleY, 26, dt);
    });

    // Vision scan ring pulse (Storyboard Shot 03)
    const irisSpin = t * 0.9;
    if (leftIrisRef.current) leftIrisRef.current.rotation.z = irisSpin;
    if (rightIrisRef.current) rightIrisRef.current.rotation.z = -irisSpin;

    // Friendly waving animation (Right arm raised naturally)
    const activeWave =
      animationMode === "wave" ||
      (animationMode === "idle" && Math.sin(t * 0.35) > 0.15);

    const shoulderRaise = activeWave ? 2.15 : 0.65;
    const shoulderWaveSway = activeWave ? Math.sin(t * 5.2) * 0.18 : Math.sin(t * 1.4) * 0.04;
    const elbowBend = activeWave ? 0.72 + Math.sin(t * 5.2 + 0.5) * 0.24 : 0.35;
    const handWave = activeWave ? Math.sin(t * 5.2 + 0.9) * 0.28 : 0.06;

    if (rightShoulderRef.current) {
      rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        rightShoulderRef.current.rotation.z,
        shoulderRaise + shoulderWaveSway,
        6,
        dt
      );
      rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
        rightShoulderRef.current.rotation.x,
        activeWave ? -0.25 : -0.1,
        6,
        dt
      );
    }
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
        rightElbowRef.current.rotation.z,
        elbowBend,
        7,
        dt
      );
    }
    if (rightHandRef.current) {
      rightHandRef.current.rotation.z = THREE.MathUtils.damp(
        rightHandRef.current.rotation.z,
        handWave,
        8,
        dt
      );
    }

    // Left arm calm idle counter-balance
    if (leftShoulderRef.current) {
      leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        leftShoulderRef.current.rotation.z,
        -0.18 + Math.sin(t * 1.5 + 1.2) * 0.04,
        5,
        dt
      );
    }
    if (leftElbowRef.current) {
      leftElbowRef.current.rotation.z = THREE.MathUtils.damp(
        leftElbowRef.current.rotation.z,
        -0.24 + Math.cos(t * 1.3) * 0.03,
        5,
        dt
      );
    }

    // AI Core pulse (Storyboard Shot 04)
    if (aiCoreRef.current) {
      const pulse = 1 + Math.sin(t * 2.6) * 0.08;
      aiCoreRef.current.scale.setScalar(pulse);
    }

    // Storyboard Halo & Orbital Rings (Shots 07 & 11)
    if (haloGroupRef.current) {
      haloGroupRef.current.rotation.z = Math.sin(t * 0.25) * 0.08;
    }
    if (orbitalRing1Ref.current) {
      orbitalRing1Ref.current.rotation.z = t * 0.35;
      orbitalRing1Ref.current.rotation.x = 1.15 + Math.sin(t * 0.4) * 0.1;
    }
    if (orbitalRing2Ref.current) {
      orbitalRing2Ref.current.rotation.z = -t * 0.28;
      orbitalRing2Ref.current.rotation.y = 0.4 + Math.cos(t * 0.35) * 0.12;
    }

    if (xrayGroupRef.current) {
      xrayGroupRef.current.rotation.y = t * 0.6;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.32, 0]}>
      {/* Storyboard Shot 11: Split Flamingo Pink + Brand Cyan Halo */}
      <group ref={haloGroupRef} position={[0, 0.38, -0.9]}>
        <mesh rotation={[0, 0, Math.PI * 0.5]}>
          <torusGeometry args={[1.55, 0.026, 20, 96, Math.PI]} />
          <primitive object={materials.pinkGlow} attach="material" />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI * 0.5]}>
          <torusGeometry args={[1.55, 0.026, 20, 96, Math.PI]} />
          <primitive object={materials.cyanGlow} attach="material" />
        </mesh>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[1.7, 0.006, 12, 96]} />
          <meshBasicMaterial color="#2498a7" transparent opacity={0.35} />
        </mesh>
      </group>

      {/* Storyboard Shot 07: Orbital Telemetry Rings */}
      <mesh ref={orbitalRing1Ref} position={[0, 0.25, 0]} rotation={[1.15, 0.2, 0]}>
        <torusGeometry args={[1.28, 0.007, 12, 96]} />
        <meshBasicMaterial color="#63bccb" transparent opacity={0.42} />
      </mesh>
      <mesh ref={orbitalRing2Ref} position={[0, 0.25, 0]} rotation={[-1.05, -0.3, 0]}>
        <torusGeometry args={[1.15, 0.006, 12, 96]} />
        <meshBasicMaterial color="#e91e72" transparent opacity={0.28} />
      </mesh>

      {/* Main Floating Robot Body Assembly */}
      <group ref={bodyBounceRef}>
        {/* ================= HEAD & NECK ================= */}
        <group ref={neckRef} position={[0, 0.66, 0]}>
          {/* Mechanical Neck Column */}
          <mesh position={[0, 0.02, 0]} material={materials.jointDark}>
            <cylinderGeometry args={[0.14, 0.17, 0.16, 24]} />
          </mesh>
          <mesh position={[0, 0.04, 0]} material={materials.accentTrim}>
            <torusGeometry args={[0.155, 0.022, 12, 32]} />
          </mesh>

          <group ref={headRef} position={[0, 0.44, 0]}>
            {/* Rounded White Ceramic Helmet Shell */}
            <mesh material={materials.ceramic} castShadow receiveShadow>
              <sphereGeometry args={[0.52, 40, 32]} />
            </mesh>
            {/* Helmet Crest Ridge */}
            <mesh position={[0, 0.46, -0.04]} rotation={[0.15, 0, 0]} material={materials.ceramic}>
              <boxGeometry args={[0.24, 0.12, 0.56]} />
            </mesh>

            {/* Curved Black OLED Face Visor */}
            <mesh position={[0, -0.02, 0.16]} scale={[0.92, 0.72, 0.86]} material={materials.visorGlass}>
              <sphereGeometry args={[0.45, 36, 28]} />
            </mesh>
            {/* Visor Rim Trim */}
            <mesh position={[0, -0.02, 0.37]} rotation={[0, 0, 0]} material={materials.jointDark}>
              <torusGeometry args={[0.37, 0.02, 14, 48]} />
            </mesh>

            {/* Left & Right Rounded Side Ear Modules */}
            {[-1, 1].map((side) => (
              <group
                key={side}
                position={[side * 0.51, 0.01, -0.02]}
                rotation={[0, 0, side * Math.PI * 0.5]}
              >
                <mesh material={materials.jointDark}>
                  <cylinderGeometry args={[0.15, 0.15, 0.08, 28]} />
                </mesh>
                <mesh position={[0, 0.035, 0]} material={materials.ceramic}>
                  <cylinderGeometry args={[0.115, 0.115, 0.04, 28]} />
                </mesh>
                <mesh position={[0, 0.056, 0]} rotation={[Math.PI * 0.5, 0, 0]} material={materials.cyanGlow}>
                  <torusGeometry args={[0.082, 0.01, 10, 28]} />
                </mesh>
              </group>
            ))}

            {/* Independent Left Eye */}
            <group ref={leftEyeRef} position={[-0.175, 0.015, 0.49]}>
              <mesh material={materials.cyanGlow}>
                <torusGeometry args={[0.082, 0.014, 14, 32]} />
              </mesh>
              <group ref={leftIrisRef}>
                <mesh material={materials.cyanGlow}>
                  <ringGeometry args={[0.038, 0.054, 24]} />
                </mesh>
                <mesh position={[0, 0, 0.004]} material={materials.cyanGlow}>
                  <circleGeometry args={[0.022, 20]} />
                </mesh>
              </group>
            </group>

            {/* Independent Right Eye */}
            <group ref={rightEyeRef} position={[0.175, 0.015, 0.49]}>
              <mesh material={materials.cyanGlow}>
                <torusGeometry args={[0.082, 0.014, 14, 32]} />
              </mesh>
              <group ref={rightIrisRef}>
                <mesh material={materials.cyanGlow}>
                  <ringGeometry args={[0.038, 0.054, 24]} />
                </mesh>
                <mesh position={[0, 0, 0.004]} material={materials.cyanGlow}>
                  <circleGeometry args={[0.022, 20]} />
                </mesh>
              </group>
            </group>

            {/* X-Ray Internal Neural Core (Storyboard Shot 06) */}
            {isXray && (
              <group ref={xrayGroupRef}>
                <mesh material={materials.xrayWire}>
                  <icosahedronGeometry args={[0.26, 2]} />
                </mesh>
                <mesh material={materials.pinkGlow}>
                  <sphereGeometry args={[0.09, 16, 16]} />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* ================= TORSO & AI CORE ================= */}
        <group position={[0, 0.16, 0]}>
          {/* Upper Glossy Ceramic Chest */}
          <mesh position={[0, 0.18, 0]} scale={[1.08, 0.92, 0.78]} material={materials.ceramic} castShadow>
            <sphereGeometry args={[0.42, 32, 28]} />
          </mesh>
          {/* Shoulder Collar Accent */}
          <mesh position={[0, 0.44, 0]} material={materials.jointDark}>
            <cylinderGeometry args={[0.25, 0.34, 0.1, 24]} />
          </mesh>

          {/* AI Core Chest Reactor (Storyboard Shot 04) */}
          <group position={[0, 0.22, 0.315]}>
            <mesh material={materials.jointDark}>
              <torusGeometry args={[0.105, 0.016, 12, 32]} />
            </mesh>
            <mesh ref={aiCoreRef} position={[0, 0, 0.008]} material={materials.cyanGlow}>
              <torusGeometry args={[0.068, 0.01, 12, 28]} />
            </mesh>
            <mesh position={[0, 0, 0.006]} material={materials.pinkGlow}>
              <circleGeometry args={[0.032, 20]} />
            </mesh>
          </group>

          {/* Mechanical Abdomen */}
          <mesh position={[0, -0.14, 0]} material={materials.jointDark}>
            <cylinderGeometry args={[0.28, 0.23, 0.28, 24]} />
          </mesh>
          <mesh position={[0, -0.14, 0]} rotation={[Math.PI * 0.5, 0, 0]} material={materials.accentTrim}>
            <torusGeometry args={[0.265, 0.018, 12, 32]} />
          </mesh>

          {/* Pelvis Armor */}
          <mesh position={[0, -0.34, 0]} scale={[1.05, 0.68, 0.78]} material={materials.ceramic}>
            <sphereGeometry args={[0.31, 24, 20]} />
          </mesh>

          {isXray && (
            <mesh position={[0, 0.14, 0]} material={materials.xrayWire}>
              <cylinderGeometry args={[0.22, 0.16, 0.52, 16, 4, true]} />
            </mesh>
          )}
        </group>

        {/* ================= RIGHT ARM (FRIENDLY WAVING ARM) ================= */}
        <group ref={rightShoulderRef} position={[0.5, 0.44, 0]}>
          {/* Shoulder Ball */}
          <mesh material={materials.jointDark}>
            <sphereGeometry args={[0.105, 20, 20]} />
          </mesh>
          {/* Upper Arm */}
          <mesh position={[0, -0.19, 0]} material={materials.ceramic}>
            <capsuleGeometry args={[0.085, 0.2, 12, 20]} />
          </mesh>
          {/* Elbow Pivot */}
          <group ref={rightElbowRef} position={[0, -0.38, 0]}>
            <mesh material={materials.jointDark}>
              <sphereGeometry args={[0.082, 18, 18]} />
            </mesh>
            {/* Forearm */}
            <mesh position={[0, -0.17, 0]} material={materials.ceramic}>
              <capsuleGeometry args={[0.075, 0.18, 12, 20]} />
            </mesh>
            {/* Mechanical Hand */}
            <group ref={rightHandRef} position={[0, -0.34, 0]}>
              <mesh material={materials.jointDark}>
                <sphereGeometry args={[0.06, 14, 14]} />
              </mesh>
              <mesh position={[0, -0.06, 0]} material={materials.ceramic}>
                <boxGeometry args={[0.11, 0.11, 0.055]} />
              </mesh>
              {/* 4 Fingers + Thumb */}
              {[-0.038, -0.013, 0.013, 0.038].map((fx, i) => (
                <mesh
                  key={i}
                  position={[fx, -0.145, 0]}
                  material={materials.ceramic}
                >
                  <capsuleGeometry args={[0.012, 0.045, 6, 10]} />
                </mesh>
              ))}
              <mesh
                position={[-0.07, -0.075, 0.015]}
                rotation={[0, 0, 0.65]}
                material={materials.ceramic}
              >
                <capsuleGeometry args={[0.013, 0.038, 6, 10]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ================= LEFT ARM (RELAXED POSE) ================= */}
        <group ref={leftShoulderRef} position={[-0.5, 0.44, 0]}>
          <mesh material={materials.jointDark}>
            <sphereGeometry args={[0.105, 20, 20]} />
          </mesh>
          <mesh position={[0, -0.19, 0]} material={materials.ceramic}>
            <capsuleGeometry args={[0.085, 0.2, 12, 20]} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -0.38, 0]}>
            <mesh material={materials.jointDark}>
              <sphereGeometry args={[0.082, 18, 18]} />
            </mesh>
            <mesh position={[0, -0.17, 0]} material={materials.ceramic}>
              <capsuleGeometry args={[0.075, 0.18, 12, 20]} />
            </mesh>
            <group position={[0, -0.34, 0]}>
              <mesh material={materials.jointDark}>
                <sphereGeometry args={[0.06, 14, 14]} />
              </mesh>
              <mesh position={[0, -0.06, 0]} material={materials.ceramic}>
                <boxGeometry args={[0.11, 0.11, 0.055]} />
              </mesh>
              {[-0.038, -0.013, 0.013, 0.038].map((fx, i) => (
                <mesh
                  key={i}
                  position={[fx, -0.14, 0]}
                  material={materials.ceramic}
                >
                  <capsuleGeometry args={[0.012, 0.042, 6, 10]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>

        {/* ================= COMPACT LEGS & BOOTS ================= */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.17, -0.25, 0]}>
            {/* Hip Joint */}
            <mesh material={materials.jointDark}>
              <sphereGeometry args={[0.095, 18, 18]} />
            </mesh>
            {/* Thigh */}
            <mesh position={[0, -0.22, 0]} material={materials.ceramic}>
              <capsuleGeometry args={[0.1, 0.22, 12, 20]} />
            </mesh>
            {/* Knee Joint */}
            <mesh position={[0, -0.42, 0.02]} material={materials.jointDark}>
              <sphereGeometry args={[0.088, 18, 18]} />
            </mesh>
            {/* Shin / Boot */}
            <mesh position={[0, -0.64, 0.02]} material={materials.ceramic}>
              <capsuleGeometry args={[0.095, 0.24, 12, 20]} />
            </mesh>
            {/* Foot Base */}
            <mesh position={[0, -0.82, 0.07]} scale={[1, 0.55, 1.45]} material={materials.ceramic}>
              <sphereGeometry args={[0.11, 18, 14]} />
            </mesh>
            <mesh position={[0, -0.85, 0.07]} material={materials.jointDark}>
              <cylinderGeometry args={[0.11, 0.12, 0.04, 20]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* High-Tech Lab Platform Glow (Storyboard Shot 01) */}
      <group position={[0, -1.24, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.64, 48]} />
          <meshBasicMaterial color="#63bccb" transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
          <circleGeometry args={[0.92, 48]} />
          <meshBasicMaterial color="#090d18" transparent opacity={0.7} />
        </mesh>
      </group>
    </group>
  );
}

export default FlamingoRobotModel;
