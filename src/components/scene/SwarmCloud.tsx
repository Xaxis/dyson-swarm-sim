"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { SwarmCollector } from "@/lib/types";
import { AU } from "@/lib/constants";

interface SwarmCloudProps {
    collectors: SwarmCollector[];
    showHeatMap?: boolean;
    onHover?: (collector: SwarmCollector | null, mousePos: { x: number; y: number }) => void;
    onClick?: (collector: SwarmCollector | null) => void;
    selectedCollectorId?: string | null;
}

/**
 * Optimized swarm renderer using instanced meshes
 * Renders thousands of collectors efficiently
 *
 * EACH COLLECTOR IS INDIVIDUALLY SIMULATED WITH FULL PHYSICS:
 * - Position: Calculated from orbital mechanics (Keplerian orbits)
 * - Velocity: Orbital velocity + radiation pressure forces
 * - Temperature: Thermal equilibrium from Stefan-Boltzmann law
 * - Power Output: Based on solar flux, efficiency, and collector area
 * - Efficiency: Material-dependent photovoltaic/thermal conversion
 * - Color: Shows collector type or temperature (heat map mode)
 * - Size: Scales slightly with power output to show performance
 * - Brightness: Varies with efficiency to show individual physics
 */
export function SwarmCloud({
    collectors,
    showHeatMap = false,
    onHover,
    onClick,
    selectedCollectorId
}: SwarmCloudProps) {
    const instancedMeshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const { camera, raycaster, pointer, gl } = useThree();

    // Calculate visual size (uniform for all collectors for instancing) - MUCH LARGER
    const visualSize = 0.015; // Even bigger!

    // Handle pointer move for hover detection
    const handlePointerMove = (event: any) => {
        if (!instancedMeshRef.current || !onHover) return;

        // Update raycaster with current pointer position
        raycaster.setFromCamera(pointer, camera);

        // Raycast against the instanced mesh
        const intersects = raycaster.intersectObject(instancedMeshRef.current);

        if (intersects.length > 0 && intersects[0].instanceId !== undefined) {
            const instanceId = intersects[0].instanceId;
            setHoveredIndex(instanceId);

            // Get mouse position in screen coordinates
            const rect = gl.domElement.getBoundingClientRect();
            const mousePos = {
                x: event.clientX || rect.left + (pointer.x + 1) * rect.width / 2,
                y: event.clientY || rect.top + (-pointer.y + 1) * rect.height / 2
            };

            onHover(collectors[instanceId], mousePos);
        } else {
            setHoveredIndex(null);
            onHover(null, { x: 0, y: 0 });
        }
    };

    // Handle click for selection
    const handleClick = (event: any) => {
        if (!instancedMeshRef.current || !onClick) return;

        // Stop propagation so background click doesn't fire
        event.stopPropagation();

        raycaster.setFromCamera(pointer, camera);
        const intersects = raycaster.intersectObject(instancedMeshRef.current);

        if (intersects.length > 0 && intersects[0].instanceId !== undefined) {
            const instanceId = intersects[0].instanceId;
            onClick(collectors[instanceId]);
        } else {
            onClick(null);
        }
    };

    // Update instance matrices and colors
    useEffect(() => {
        if (!instancedMeshRef.current) return;

        const mesh = instancedMeshRef.current;
        const colorArray = new Float32Array(collectors.length * 3);

        collectors.forEach((collector, i) => {
            // Set position - CONVERT FROM METERS TO AU for visualization
            const posAU = [
                collector.position[0] / AU,
                collector.position[1] / AU,
                collector.position[2] / AU
            ];
            dummy.position.set(posAU[0], posAU[1], posAU[2]);

            // Scale based on power output (subtle variation to show individual physics)
            const powerScale = collector.powerOutput > 0
                ? 1.0 + (collector.powerOutput / 1e9) * 0.2  // Slight size increase for high power
                : 1.0;
            dummy.scale.set(powerScale, powerScale, powerScale);

            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);

            // Set color based on physics state
            let color: THREE.Color;
            if (showHeatMap) {
                // Heat map: blue (cold) to red (hot) - shows thermal physics
                const t = Math.max(0, Math.min(1, (collector.temperature - 200) / 1800));
                const r = t;
                const g = 0.4 * (1 - Math.abs(t - 0.5) * 2); // Peak at mid-temp
                const b = 1 - t;
                color = new THREE.Color(r, g, b);
            } else {
                // Color by collector type - shows different collector physics
                switch (collector.type) {
                    case "photovoltaic":
                        color = new THREE.Color(0x3b82f6); // Blue - PV cells
                        break;
                    case "thermal":
                        color = new THREE.Color(0xef4444); // Red - thermal collectors
                        break;
                    case "hybrid":
                        color = new THREE.Color(0x8b5cf6); // Purple - hybrid systems
                        break;
                    case "statite":
                        color = new THREE.Color(0xfbbf24); // Amber - radiation pressure balanced
                        break;
                    default:
                        color = new THREE.Color(0x6b7280); // Gray
                }

                // Brighten based on efficiency (shows individual collector performance)
                const efficiencyBoost = collector.efficiency * 0.3;
                color.r = Math.min(1, color.r + efficiencyBoost);
                color.g = Math.min(1, color.g + efficiencyBoost);
                color.b = Math.min(1, color.b + efficiencyBoost);
            }

            // Highlight hovered collector
            if (i === hoveredIndex) {
                color.r = Math.min(1, color.r * 1.5);
                color.g = Math.min(1, color.g * 1.5);
                color.b = Math.min(1, color.b * 1.5);
            }

            // Highlight selected collector (brighter than hover)
            if (collector.id === selectedCollectorId) {
                color.r = 1.0;
                color.g = 1.0;
                color.b = 1.0;
            }

            colorArray[i * 3] = color.r;
            colorArray[i * 3 + 1] = color.g;
            colorArray[i * 3 + 2] = color.b;
        });

        mesh.instanceMatrix.needsUpdate = true;

        // Update colors
        if (mesh.geometry.attributes.color) {
            mesh.geometry.attributes.color.needsUpdate = true;
        } else {
            mesh.geometry.setAttribute("color", new THREE.InstancedBufferAttribute(colorArray, 3));
        }
    }, [collectors, showHeatMap, dummy, hoveredIndex, selectedCollectorId]);

    // Create color array for initial render
    const colorArray = useMemo(() => {
        const colors = new Float32Array(collectors.length * 3);
        collectors.forEach((collector, i) => {
            // Default blue color
            colors[i * 3] = 0.23;
            colors[i * 3 + 1] = 0.51;
            colors[i * 3 + 2] = 0.96;
        });
        return colors;
    }, [collectors.length]);

    if (collectors.length === 0) return null;

    return (
        <instancedMesh
            ref={instancedMeshRef}
            args={[undefined, undefined, collectors.length]}
            onPointerMove={handlePointerMove}
            onClick={handleClick}
        >
            <sphereGeometry args={[visualSize, 16, 16]}>
                <instancedBufferAttribute attach="attributes-color" args={[colorArray, 3]} />
            </sphereGeometry>
            <meshStandardMaterial
                vertexColors
                metalness={0.9}
                roughness={0.1}
                emissive={new THREE.Color(0x4488ff)}
                emissiveIntensity={0.3}
            />
        </instancedMesh>
    );
}

