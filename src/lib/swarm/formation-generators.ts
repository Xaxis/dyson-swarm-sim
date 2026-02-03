import { SwarmCollector, SwarmConfiguration, SwarmFormation, OrbitalElements } from "../types";
import { AU } from "../constants";
import { DEFAULT_MATERIALS } from "../materials";

/**
 * Formation pattern generators for Dyson swarm collectors
 */

/**
 * Generate a ring swarm formation
 * All collectors at same orbital radius, distributed evenly in longitude
 */
export function generateRingFormation(config: SwarmConfiguration): SwarmCollector[] {
    const collectors: SwarmCollector[] = [];
    const baseRadius = config.orbitalRadius * AU; // Convert AU to meters
    const angleStep = (2 * Math.PI) / config.numCollectors;
    const [minInclination, maxInclination] = config.inclinationRange || [0, 15];

    for (let i = 0; i < config.numCollectors; i++) {
        const angle = i * angleStep;

        // Add slight random variation to radius (±5%)
        const radiusVariation = 1.0 + (Math.random() - 0.5) * 0.1;
        const radius = baseRadius * radiusVariation;

        // Random inclination within range (in degrees, convert to radians)
        const inclinationDeg = minInclination + Math.random() * (maxInclination - minInclination);
        const inclination = (inclinationDeg * Math.PI) / 180;

        // Position in orbital plane, then rotate by inclination
        const xPlane = radius * Math.cos(angle);
        const zPlane = radius * Math.sin(angle);

        // Apply inclination rotation around x-axis
        const x = xPlane;
        const y = zPlane * Math.sin(inclination);
        const z = zPlane * Math.cos(inclination);

        // Calculate orbital velocity (circular orbit)
        const orbitalSpeed = Math.sqrt((6.674e-11 * 1.989e30) / radius);

        // Velocity perpendicular to position in orbital plane
        const vxPlane = -orbitalSpeed * Math.sin(angle);
        const vzPlane = orbitalSpeed * Math.cos(angle);

        // Apply inclination rotation to velocity
        const vx = vxPlane;
        const vy = vzPlane * Math.sin(inclination);
        const vz = vzPlane * Math.cos(inclination);

        collectors.push({
            id: `collector-${i}`,
            type: config.collectorType,
            position: [x, y, z],
            velocity: [vx, vy, vz],
            area: config.collectorArea,
            mass: config.collectorMass,
            material: config.material || DEFAULT_MATERIALS[config.collectorType],
            temperature: 300, // Initial temperature (K)
            efficiency: 0,
            powerOutput: 0,
            orbitalElements: {
                semiMajorAxis: radius / AU,
                eccentricity: 0,
                inclination: inclinationDeg,
                longitudeOfAscendingNode: 0,
                argumentOfPeriapsis: 0,
                meanAnomaly: (i * 360) / config.numCollectors,
            },
        });
    }

    return collectors;
}

/**
 * Generate a multi-ring swarm formation
 * Multiple rings at different radii with offset angles
 */
export function generateMultiRingFormation(config: SwarmConfiguration): SwarmCollector[] {
    const collectors: SwarmCollector[] = [];
    const [minRadius, maxRadius] = config.orbitalRadiusRange || [config.orbitalRadius * 0.8, config.orbitalRadius * 1.2];
    const [minInclination, maxInclination] = config.inclinationRange || [0, 15];
    const numRings = Math.ceil(Math.sqrt(config.numCollectors / 10)); // Heuristic
    const collectorsPerRing = Math.floor(config.numCollectors / numRings);

    for (let ring = 0; ring < numRings; ring++) {
        const baseRadius = (minRadius + (maxRadius - minRadius) * (ring / (numRings - 1))) * AU;
        const angleOffset = (ring * Math.PI) / numRings; // Offset each ring
        const angleStep = (2 * Math.PI) / collectorsPerRing;

        // Each ring has a different base inclination
        const ringInclinationDeg = minInclination + (maxInclination - minInclination) * (ring / numRings);

        for (let i = 0; i < collectorsPerRing; i++) {
            const angle = i * angleStep + angleOffset;

            // Add slight variation to radius
            const radiusVariation = 1.0 + (Math.random() - 0.5) * 0.05;
            const radius = baseRadius * radiusVariation;

            // Add slight variation to inclination
            const inclinationDeg = ringInclinationDeg + (Math.random() - 0.5) * 2;
            const inclination = (inclinationDeg * Math.PI) / 180;

            // Position with inclination
            const xPlane = radius * Math.cos(angle);
            const zPlane = radius * Math.sin(angle);

            const x = xPlane;
            const y = zPlane * Math.sin(inclination);
            const z = zPlane * Math.cos(inclination);

            const orbitalSpeed = Math.sqrt((6.674e-11 * 1.989e30) / radius);

            const vxPlane = -orbitalSpeed * Math.sin(angle);
            const vzPlane = orbitalSpeed * Math.cos(angle);

            const vx = vxPlane;
            const vy = vzPlane * Math.sin(inclination);
            const vz = vzPlane * Math.cos(inclination);

            const collectorIndex = ring * collectorsPerRing + i;
            collectors.push({
                id: `collector-${collectorIndex}`,
                type: config.collectorType,
                position: [x, y, z],
                velocity: [vx, vy, vz],
                area: config.collectorArea,
                mass: config.collectorMass,
                material: config.material || DEFAULT_MATERIALS[config.collectorType],
                temperature: 300,
                efficiency: 0,
                powerOutput: 0,
                orbitalElements: {
                    semiMajorAxis: radius / AU,
                    eccentricity: 0,
                    inclination: inclinationDeg,
                    longitudeOfAscendingNode: 0,
                    argumentOfPeriapsis: 0,
                    meanAnomaly: (i * 360) / collectorsPerRing,
                },
            });
        }
    }

    return collectors;
}

/**
 * Generate a spherical shell swarm formation
 * Collectors distributed on a sphere using Fibonacci sphere algorithm
 */
export function generateShellFormation(config: SwarmConfiguration): SwarmCollector[] {
    const collectors: SwarmCollector[] = [];
    const radius = config.orbitalRadius * AU;
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < config.numCollectors; i++) {
        // Fibonacci sphere distribution
        const theta = (2 * Math.PI * i) / goldenRatio;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / config.numCollectors);

        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.sin(phi) * Math.sin(theta);
        const z = radius * Math.cos(phi);

        // Calculate orbital velocity perpendicular to position vector
        const orbitalSpeed = Math.sqrt((6.674e-11 * 1.989e30) / radius);
        const posNorm = Math.sqrt(x * x + y * y + z * z);

        // Velocity perpendicular to position (simplified)
        const vx = -orbitalSpeed * Math.sin(theta);
        const vy = orbitalSpeed * Math.cos(theta);
        const vz = 0;

        collectors.push({
            id: `collector-${i}`,
            type: config.collectorType,
            position: [x, y, z],
            velocity: [vx, vy, vz],
            area: config.collectorArea,
            mass: config.collectorMass,
            material: config.material || DEFAULT_MATERIALS[config.collectorType],
            temperature: 300,
            efficiency: 0,
            powerOutput: 0,
        });
    }

    return collectors;
}


/**
 * Generate nested shells swarm formation
 * Multiple concentric spherical shells at different radii
 */
export function generateNestedShellsFormation(config: SwarmConfiguration): SwarmCollector[] {
    const collectors: SwarmCollector[] = [];
    const [minRadius, maxRadius] = config.orbitalRadiusRange || [config.orbitalRadius * 0.5, config.orbitalRadius * 1.5];
    const numShells = Math.ceil(Math.cbrt(config.numCollectors / 10)); // Heuristic
    const collectorsPerShell = Math.floor(config.numCollectors / numShells);

    for (let shell = 0; shell < numShells; shell++) {
        const radius = (minRadius + (maxRadius - minRadius) * (shell / (numShells - 1))) * AU;
        const goldenRatio = (1 + Math.sqrt(5)) / 2;

        for (let i = 0; i < collectorsPerShell; i++) {
            const theta = (2 * Math.PI * i) / goldenRatio;
            const phi = Math.acos(1 - (2 * (i + 0.5)) / collectorsPerShell);

            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);

            const orbitalSpeed = Math.sqrt((6.674e-11 * 1.989e30) / radius);
            const vx = -orbitalSpeed * Math.sin(theta);
            const vy = orbitalSpeed * Math.cos(theta);
            const vz = 0;

            const collectorIndex = shell * collectorsPerShell + i;
            collectors.push({
                id: `collector-${collectorIndex}`,
                type: config.collectorType,
                position: [x, y, z],
                velocity: [vx, vy, vz],
                area: config.collectorArea,
                mass: config.collectorMass,
                material: config.material || DEFAULT_MATERIALS[config.collectorType],
                temperature: 300,
                efficiency: 0,
                powerOutput: 0,
            });
        }
    }

    return collectors;
}

/**
 * Generate statite cloud formation
 * Non-Keplerian positions using radiation pressure balance
 * Statites can hover at arbitrary positions where F_rad = F_grav
 */
export function generateStatiteCloudFormation(config: SwarmConfiguration): SwarmCollector[] {
    const collectors: SwarmCollector[] = [];
    const baseRadius = config.orbitalRadius * AU;

    // Statites can be positioned in a cloud around the star
    // Using spherical distribution with varying radii
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < config.numCollectors; i++) {
        const theta = (2 * Math.PI * i) / goldenRatio;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / config.numCollectors);

        // Vary radius slightly for 3D cloud effect
        const radiusVariation = 0.9 + Math.random() * 0.2; // 90% to 110%
        const radius = baseRadius * radiusVariation;

        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.sin(phi) * Math.sin(theta);
        const z = radius * Math.cos(phi);

        // Statites have zero velocity (maintained by radiation pressure)
        collectors.push({
            id: `collector-${i}`,
            type: "statite",
            position: [x, y, z],
            velocity: [0, 0, 0],
            area: config.collectorArea,
            mass: config.collectorMass,
            material: config.material || DEFAULT_MATERIALS["statite"],
            temperature: 300,
            efficiency: 0,
            powerOutput: 0,
        });
    }

    return collectors;
}

/**
 * Generate Klemperer rosette formation
 * N bodies in a regular polygon, rotating as a rigid body around their common barycenter
 *
 * PHYSICS NOTE: Klemperer rosettes are UNSTABLE - any perturbation causes growing oscillations.
 * This implementation creates the initial configuration, but the system will drift over time.
 *
 * For even N: Can have alternating heavy/light masses
 * For odd N: All masses must be equal
 *
 * Reference: Klemperer, W.B. (1962). "Some properties of rosette configurations"
 */
export function generateKlempererRosetteFormation(config: SwarmConfiguration): SwarmCollector[] {
    const collectors: SwarmCollector[] = [];
    const radius = config.orbitalRadius * AU;
    const angleStep = (2 * Math.PI) / config.numCollectors;
    const n = config.numCollectors;

    // For a Klemperer rosette, the angular velocity depends on:
    // 1. Mutual gravitational attraction between bodies
    // 2. The geometry of the configuration
    //
    // For a simplified approximation with equal masses in a regular polygon:
    // ω² ≈ (G × M_total) / R³ × f(n)
    // where f(n) is a geometry factor that depends on the number of bodies
    //
    // For large n, this approaches the Keplerian case: ω² = GM/R³
    // For small n, the geometry factor is more complex
    //
    // Simplified approach: Use Keplerian velocity as baseline
    // (This is an approximation - true rosette dynamics are more complex)
    const G = 6.674e-11;
    const M_star = 1.989e30; // Solar mass
    const omega = Math.sqrt((G * M_star) / Math.pow(radius, 3));

    // For even number of collectors, alternate between heavy and light masses
    // (This is more stable than equal masses for even N)
    const useAlternatingMasses = n % 2 === 0 && n >= 4;
    const heavyMass = config.collectorMass * 1.2; // 20% heavier
    const lightMass = config.collectorMass * 0.8; // 20% lighter

    for (let i = 0; i < n; i++) {
        const angle = i * angleStep;

        // Position in XY plane (ecliptic plane)
        const x = radius * Math.cos(angle);
        const y = radius * Math.sin(angle);
        const z = 0; // Rosette in ecliptic plane

        // Velocity for rigid body rotation (perpendicular to radius vector)
        // v = ω × r, where ω is along z-axis
        const vx = -omega * y;
        const vy = omega * x;
        const vz = 0;

        // Alternate masses for even-numbered rosettes
        const mass = useAlternatingMasses ? (i % 2 === 0 ? heavyMass : lightMass) : config.collectorMass;

        collectors.push({
            id: `collector-${i}`,
            type: config.collectorType,
            position: [x, y, z],
            velocity: [vx, vy, vz],
            area: config.collectorArea,
            mass: mass,
            material: config.material || DEFAULT_MATERIALS[config.collectorType],
            temperature: 300,
            efficiency: 0,
            powerOutput: 0,
            orbitalElements: {
                semiMajorAxis: config.orbitalRadius,
                eccentricity: 0,
                inclination: 0,
                longitudeOfAscendingNode: 0,
                argumentOfPeriapsis: 0,
                meanAnomaly: (i * 360) / n,
            },
        });
    }

    return collectors;
}

/**
 * Main formation generator dispatcher
 */
export function generateSwarmFormation(config: SwarmConfiguration): SwarmCollector[] {
    switch (config.formation) {
        case "ring":
            return generateRingFormation(config);
        case "multi-ring":
            return generateMultiRingFormation(config);
        case "shell":
            return generateShellFormation(config);
        case "nested-shells":
            return generateNestedShellsFormation(config);
        case "statite-cloud":
            return generateStatiteCloudFormation(config);
        case "klemperer-rosette":
            return generateKlempererRosetteFormation(config);
        case "custom":
            // For custom formations, return empty array (user will provide collectors)
            return [];
        default:
            return generateRingFormation(config);
    }
}


