"use client";

import { useRef, useMemo, useState, memo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { StellarProperties } from "@/lib/types";
import { StellarEvolutionState } from "@/lib/physics/stellar-evolution";
import { blackHoleVertexShader, blackHoleFragmentShader } from "@/shaders/blackHoleShader";
import { createGalaxyTexture, createAccretionDiskTexture } from "@/lib/textures/blackHoleTextures";

interface StarProps {
    stellarProperties: StellarProperties;
    stellarEvolution: StellarEvolutionState;
}

/**
 * Calculate visual radius for star rendering
 * Ensures compact objects (white dwarfs, neutron stars) have minimum visible size
 */
function calculateVisualRadius(radius: number, state: string): number {
    const baseRadius = radius * 0.3;

    // Ensure minimum visible size for compact objects
    if (state === "white-dwarf") {
        return Math.max(baseRadius, 0.05); // Minimum 0.05 AU
    } else if (state === "neutron-star") {
        return Math.max(baseRadius, 0.03); // Minimum 0.03 AU
    }

    return baseRadius;
}

/**
 * Calculate star color based on temperature (blackbody radiation)
 */
function calculateStarColor(temperature: number): THREE.Color {
    if (temperature > 10000) {
        return new THREE.Color(0x9bb0ff); // Blue-white (O, B stars)
    } else if (temperature > 7500) {
        return new THREE.Color(0xcad7ff); // White (A stars)
    } else if (temperature > 6000) {
        return new THREE.Color(0xf8f7ff); // Yellow-white (F stars)
    } else if (temperature > 5200) {
        return new THREE.Color(0xfdb813); // Yellow (G stars - Sun-like)
    } else if (temperature > 3700) {
        return new THREE.Color(0xff8c42); // Orange (K stars)
    } else {
        return new THREE.Color(0xff6b35); // Red (M stars)
    }
}

/**
 * Star component with physics-accurate rendering
 * Supports all stellar types: main-sequence, white dwarf, neutron star, black holes
 * Includes nova and supernova explosion animations
 */
function StarComponent({ stellarProperties, stellarEvolution }: StarProps) {
    // Refs for mesh manipulation
    const meshRef = useRef<THREE.Mesh>(null);
    const groupRef = useRef<THREE.Group>(null);
    const glow1Ref = useRef<THREE.Mesh>(null);
    const glow2Ref = useRef<THREE.Mesh>(null);
    const glow3Ref = useRef<THREE.Mesh>(null);
    const glow4Ref = useRef<THREE.Mesh>(null);
    const blackHoleRef = useRef<THREE.Mesh>(null);
    const blackHoleShaderRef = useRef<THREE.ShaderMaterial>(null);

    // Store current rendered radius - updated imperatively in useFrame
    const currentRadiusRef = useRef<number>(stellarProperties.radius * 0.3);

    // Animation state
    const [supernovaProgress, setSupernovaProgress] = useState(0);
    const [novaProgress, setNovaProgress] = useState(0);
    const previousStateRef = useRef<string>(stellarEvolution?.state || "main-sequence");

    // Current stellar state
    const currentState = stellarEvolution?.state || "main-sequence";

    // Get camera for black hole shader
    const { camera } = useThree();

    // Star color - only recalculate when temperature changes
    const starColor = useMemo(
        () => calculateStarColor(stellarProperties.temperature),
        [stellarProperties.temperature]
    );

    // Procedural surface texture (sunspots, active regions, granulation)
    // Generated once and cached - no dependencies to prevent flickering during size changes
    const surfaceTexture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d')!;

        // Base color gradient (center brighter than limb)
        const gradient = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.4, '#ffeeaa');
        gradient.addColorStop(0.8, '#ffcc66');
        gradient.addColorStop(1, '#ff9933');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1024, 1024);

        // Add granulation (convection cells)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let i = 0; i < 200; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 1024;
            const radius = Math.random() * 8 + 2;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Add sunspots (darker regions)
        ctx.fillStyle = 'rgba(50, 25, 0, 0.4)';
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 1024;
            const radius = Math.random() * 25 + 10;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Add active regions (brighter areas)
        ctx.fillStyle = 'rgba(255, 255, 220, 0.5)';
        for (let i = 0; i < 40; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 1024;
            const radius = Math.random() * 20 + 5;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }, []); // Empty dependency array - generate once and cache

    // Black hole shader textures and material
    const blackHoleTextures = useMemo(() => {
        if (!currentState.includes("black-hole")) return null;
        return {
            galaxy: createGalaxyTexture(),
            accretionDisk: createAccretionDiskTexture()
        };
    }, [currentState]);

    const blackHoleShaderMaterial = useMemo(() => {
        if (!currentState.includes("black-hole") || !blackHoleTextures) return null;

        return new THREE.ShaderMaterial({
            uniforms: {
                resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
                time: { value: 0 },
                galaxyTexture: { value: blackHoleTextures.galaxy },
                accretionDiskTexture: { value: blackHoleTextures.accretionDisk },
                schwarzschildRadius: { value: 1.0 }
            },
            vertexShader: blackHoleVertexShader,
            fragmentShader: blackHoleFragmentShader,
            side: THREE.DoubleSide,
            transparent: true,
            depthWrite: false
        });
    }, [currentState, blackHoleTextures]);

    // Animation loop - handles rotation, explosion animations, and DIRECT radius updates
    useFrame((state, delta) => {
        // Reset animation progress when state changes
        if (previousStateRef.current !== currentState) {
            if (currentState === "nova-explosion") {
                setNovaProgress(0);
            }
            if (currentState === "supernova-explosion" || currentState === "unstable") {
                setSupernovaProgress(0);
            }
            previousStateRef.current = currentState;
        }

        // Calculate target radius DIRECTLY from props - bypass React memoization
        const targetRadius = calculateVisualRadius(stellarProperties.radius, currentState);

        // Smooth interpolation to prevent jitter from floating point precision issues
        // Use exponential smoothing for buttery-smooth transitions
        const smoothingFactor = 0.2; // Higher = faster response, lower = smoother
        currentRadiusRef.current += (targetRadius - currentRadiusRef.current) * smoothingFactor;

        // Update all mesh scales DIRECTLY - all in same frame
        if (meshRef.current && glow1Ref.current && glow2Ref.current && glow3Ref.current && glow4Ref.current) {
            meshRef.current.scale.setScalar(currentRadiusRef.current);
            glow1Ref.current.scale.setScalar(currentRadiusRef.current * 1.3);
            glow2Ref.current.scale.setScalar(currentRadiusRef.current * 1.7);
            glow3Ref.current.scale.setScalar(currentRadiusRef.current * 2.2);
            glow4Ref.current.scale.setScalar(currentRadiusRef.current * 3.0);
        }

        // Rotate normal stars
        if (groupRef.current && !currentState.includes("black-hole")) {
            groupRef.current.rotation.y += delta * 0.05;
        }

        // Nova animation (5 seconds)
        if (currentState === "nova-explosion") {
            setNovaProgress((prev) => Math.min(prev + delta * 0.2, 1));
        }

        // Supernova animation (15 seconds - slower and more visible)
        if (currentState === "unstable" || currentState === "supernova-explosion") {
            setSupernovaProgress((prev) => Math.min(prev + delta * 0.067, 1));
        }

        // Black hole shader animation
        if (currentState.includes("black-hole")) {
            if (blackHoleShaderRef.current) {
                blackHoleShaderRef.current.uniforms.time.value = state.clock.elapsedTime;
            }
            if (blackHoleRef.current && camera) {
                blackHoleRef.current.lookAt(camera.position);
            }
        }
    });

    // ========================================
    // RENDERING
    // ========================================

    // Black hole rendering (shader-based with gravitational lensing)
    if (currentState.includes("black-hole")) {
        // Display size based on black hole type (not physical size)
        let renderSize: number;
        if (currentState === "black-hole-supermassive") {
            renderSize = 3.0;
        } else if (currentState === "black-hole-intermediate") {
            renderSize = 2.0;
        } else {
            renderSize = 1.5;
        }

        return (
            <group ref={groupRef}>
                <mesh ref={blackHoleRef}>
                    <planeGeometry args={[renderSize * 2, renderSize * 2, 1, 1]} />
                    {blackHoleShaderMaterial && (
                        <primitive
                            object={blackHoleShaderMaterial}
                            ref={blackHoleShaderRef}
                            attach="material"
                        />
                    )}
                </mesh>
            </group>
        );
    }

    // Normal star rendering (main-sequence, white dwarf, neutron star)
    // Using unit spheres (radius 1.0) and controlling size via scale for smooth updates
    return (
        <group ref={groupRef}>
            {/* Main star body */}
            <mesh ref={meshRef}>
                <sphereGeometry args={[1.0, 64, 64]} />
                <meshBasicMaterial color={starColor} map={surfaceTexture} />
            </mesh>

            {/* Multi-layer glow effect for better visual quality */}
            {/* Layer 1: Inner bright glow */}
            <mesh ref={glow1Ref}>
                <sphereGeometry args={[1.0, 32, 32]} />
                <meshBasicMaterial
                    color={starColor}
                    transparent
                    opacity={0.4}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </mesh>

            {/* Layer 2: Middle glow */}
            <mesh ref={glow2Ref}>
                <sphereGeometry args={[1.0, 32, 32]} />
                <meshBasicMaterial
                    color={starColor}
                    transparent
                    opacity={0.25}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </mesh>

            {/* Layer 3: Outer glow */}
            <mesh ref={glow3Ref}>
                <sphereGeometry args={[1.0, 32, 32]} />
                <meshBasicMaterial
                    color={starColor}
                    transparent
                    opacity={0.12}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </mesh>

            {/* Layer 4: Extended corona */}
            <mesh ref={glow4Ref}>
                <sphereGeometry args={[1.0, 16, 16]} />
                <meshBasicMaterial
                    color={starColor}
                    transparent
                    opacity={0.05}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </mesh>

            {/* Nova explosion (white dwarf thermonuclear explosion) */}
            {currentState === "nova-explosion" && (
                <>
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + novaProgress * 1.5), 32, 32]} />
                        <meshBasicMaterial
                            color={0xffffff}
                            transparent
                            opacity={Math.max(0, 0.9 - novaProgress * 0.9)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + novaProgress * 6), 32, 32]} />
                        <meshBasicMaterial
                            color={0xffaa44}
                            transparent
                            opacity={Math.max(0, 0.6 - novaProgress * 0.6)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + novaProgress * 10), 32, 32]} />
                        <meshBasicMaterial
                            color={0xff6633}
                            transparent
                            opacity={Math.max(0, 0.4 - novaProgress * 0.4)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>
                </>
            )}

            {/* Supernova explosion (core-collapse - DRAMATIC AND VISIBLE) */}
            {(currentState === "unstable" || currentState === "supernova-explosion") && (
                <>
                    {/* Intense core flash - extremely bright */}
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + supernovaProgress * 3), 64, 64]} />
                        <meshBasicMaterial
                            color={supernovaProgress < 0.2 ? 0xffffff : supernovaProgress < 0.5 ? 0xffffee : 0xffffcc}
                            transparent
                            opacity={Math.max(0, 1.0 - supernovaProgress)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Inner shockwave - blue-white hot */}
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + supernovaProgress * 8), 64, 64]} />
                        <meshBasicMaterial
                            color={0xaaccff}
                            transparent
                            opacity={Math.max(0, 0.9 - supernovaProgress * 0.8)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Main shockwave - orange-yellow */}
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + supernovaProgress * 18), 64, 64]} />
                        <meshBasicMaterial
                            color={0xffaa33}
                            transparent
                            opacity={Math.max(0, 0.85 - supernovaProgress * 0.75)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Outer shockwave - red-orange */}
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + supernovaProgress * 28), 64, 64]} />
                        <meshBasicMaterial
                            color={0xff5522}
                            transparent
                            opacity={Math.max(0, 0.7 - supernovaProgress * 0.65)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Extended blast wave - deep red */}
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + supernovaProgress * 40), 64, 64]} />
                        <meshBasicMaterial
                            color={0xcc2211}
                            transparent
                            opacity={Math.max(0, 0.5 - supernovaProgress * 0.5)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Trailing glow - faint red */}
                    <mesh>
                        <sphereGeometry args={[currentRadiusRef.current * (1 + supernovaProgress * 55), 32, 32]} />
                        <meshBasicMaterial
                            color={0x882211}
                            transparent
                            opacity={Math.max(0, 0.3 - supernovaProgress * 0.3)}
                            blending={THREE.AdditiveBlending}
                            depthWrite={false}
                        />
                    </mesh>
                </>
            )}
        </group>
    );
}

// Export without memo - let it re-render freely
// Radius updates are handled imperatively in useFrame, not through React rendering
export const Star = StarComponent;
