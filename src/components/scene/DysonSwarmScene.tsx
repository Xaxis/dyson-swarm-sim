"use client";

import { useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Star } from "./Star";
import { SwarmCloud } from "./SwarmCloud";
import { StarField } from "./StarField";
import { CelestialBodyMesh } from "./CelestialBodyMesh";
import { OrbitPath } from "./OrbitPath";
import { StellarProperties, SwarmCollector, BodyState, CelestialBody } from "@/lib/types";
import { StellarEvolutionState } from "@/lib/physics/stellar-evolution";
import * as THREE from "three";

interface DysonSwarmSceneProps {
    stellarProperties: StellarProperties;
    stellarEvolution: StellarEvolutionState;
    swarmCollectors: SwarmCollector[];
    showSwarm: boolean;
    showHeatMap?: boolean;
    bodyStates: BodyState[];
    bodies: CelestialBody[];
    showOrbits?: boolean;
    showLabels?: boolean;
    onCollectorHover?: (collector: SwarmCollector | null, mousePos: { x: number; y: number }) => void;
    onCollectorClick?: (collector: SwarmCollector | null) => void;
    selectedCollectorId?: string | null;
}

/**
 * Main 3D scene for Dyson Swarm visualization
 * Integrates star, swarm collectors, and celestial bodies
 */
export function DysonSwarmScene({
    stellarProperties,
    stellarEvolution,
    swarmCollectors,
    showSwarm,
    showHeatMap = false,
    bodyStates,
    bodies,
    showOrbits = true,
    showLabels = true,
    onCollectorHover,
    onCollectorClick,
    selectedCollectorId,
}: DysonSwarmSceneProps) {
    const cameraRef = useRef<THREE.PerspectiveCamera>(null);
    const controlsRef = useRef<any>(null);

    // Auto-zoom camera based on stellar radius
    useEffect(() => {
        if (cameraRef.current && controlsRef.current) {
            const visualRadius = stellarProperties.radius * 0.3;
            // Calculate appropriate camera distance to keep star in view
            // Larger stars need more distance
            const targetDistance = Math.max(3, visualRadius * 8);

            // Smoothly move camera
            const currentDistance = cameraRef.current.position.length();
            if (Math.abs(currentDistance - targetDistance) > 0.5) {
                const direction = cameraRef.current.position.clone().normalize();
                cameraRef.current.position.copy(direction.multiplyScalar(targetDistance));
                controlsRef.current.update();
            }
        }
    }, [stellarProperties.radius]);

    // Handle click on empty space to deselect
    const handleBackgroundClick = () => {
        if (onCollectorClick) {
            onCollectorClick(null);
        }
    };

    return (
        <Canvas onClick={handleBackgroundClick}>
            {/* Camera - Auto-adjusts based on star size */}
            <PerspectiveCamera ref={cameraRef} makeDefault position={[3, 2, 3]} fov={60} />

            {/* Camera controls */}
            <OrbitControls
                ref={controlsRef}
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                minDistance={0.5}
                maxDistance={200}
                zoomSpeed={1.2}
            />

            {/* Lighting - Same as apophis */}
            <ambientLight intensity={0.3} />
            <pointLight position={[0, 0, 0]} intensity={2} />

            {/* Star field background */}
            <StarField />

            {/* Central star */}
            <group onClick={(e) => e.stopPropagation()}>
                <Star stellarProperties={stellarProperties} stellarEvolution={stellarEvolution} />
            </group>

            {/* Swarm collectors */}
            {showSwarm && swarmCollectors.length > 0 && (
                <SwarmCloud
                    collectors={swarmCollectors}
                    showHeatMap={showHeatMap}
                    onHover={onCollectorHover}
                    onClick={onCollectorClick}
                    selectedCollectorId={selectedCollectorId}
                />
            )}

            {/* Celestial bodies */}
            {bodies.map((body, index) => {
                const state = bodyStates[index];
                if (!state) return null;

                return (
                    <group key={body.name}>
                        {/* Orbit path */}
                        {showOrbits && body.orbitalElements && (
                            <OrbitPath elements={body.orbitalElements} color={body.color} />
                        )}

                        {/* Body mesh */}
                        <CelestialBodyMesh
                            body={body}
                            state={state}
                            isSelected={false}
                            showLabel={showLabels}
                            onClick={() => {}}
                        />
                    </group>
                );
            })}
        </Canvas>
    );
}

