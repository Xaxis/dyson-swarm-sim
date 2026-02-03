"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { SwarmCollector } from "@/lib/types";

interface SwarmCollectorMeshProps {
    collector: SwarmCollector;
    showHeatMap?: boolean;
}

/**
 * Individual swarm collector mesh
 * Renders a single collector with color based on temperature or type
 */
export function SwarmCollectorMesh({ collector, showHeatMap = false }: SwarmCollectorMeshProps) {
    const meshRef = useRef<THREE.Mesh>(null);

    // Calculate visual size based on area (logarithmic scale)
    const visualSize = Math.max(0.01, Math.log10(collector.area + 1) * 0.005);

    // Color based on heat map or collector type
    const color = useMemo(() => {
        if (showHeatMap) {
            // Heat map: blue (cold) to red (hot)
            // Temperature range: 200K (cold) to 2000K (hot)
            const t = Math.max(0, Math.min(1, (collector.temperature - 200) / 1800));
            const r = Math.floor(t * 255);
            const b = Math.floor((1 - t) * 255);
            return new THREE.Color(`rgb(${r}, 100, ${b})`);
        } else {
            // Color by collector type
            switch (collector.type) {
                case "photovoltaic":
                    return new THREE.Color(0x3b82f6); // Blue
                case "thermal":
                    return new THREE.Color(0xef4444); // Red
                case "hybrid":
                    return new THREE.Color(0x8b5cf6); // Purple
                case "statite":
                    return new THREE.Color(0xfbbf24); // Amber
                default:
                    return new THREE.Color(0x6b7280); // Gray
            }
        }
    }, [collector.type, collector.temperature, showHeatMap]);

    // Emissive intensity based on power output
    const emissiveIntensity = useMemo(() => {
        // Scale power output to 0-1 range (assuming max ~1MW per collector)
        return Math.min(1, collector.powerOutput / 1e6) * 0.5;
    }, [collector.powerOutput]);

    return (
        <mesh ref={meshRef} position={collector.position}>
            <sphereGeometry args={[visualSize, 8, 8]} />
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={emissiveIntensity}
                metalness={0.8}
                roughness={0.2}
            />
        </mesh>
    );
}

