import { SwarmCollector, PhysicsForces } from "../types";
import { AU } from "../constants";

/**
 * Comprehensive swarm statistics
 */
export interface SwarmStatistics {
    // Position statistics (in AU)
    position: {
        min: number;
        max: number;
        mean: number;
        median: number;
        spread: number; // Standard deviation
    };
    
    // Velocity statistics (in km/s)
    velocity: {
        min: number;
        max: number;
        mean: number;
        median: number;
        spread: number;
    };
    
    // Temperature statistics (in K)
    temperature: {
        min: number;
        max: number;
        mean: number;
        median: number;
        spread: number;
    };
    
    // Efficiency statistics (0-1)
    efficiency: {
        min: number;
        max: number;
        mean: number;
        median: number;
        spread: number;
    };
    
    // Power output statistics (in TW)
    powerOutput: {
        min: number;
        max: number;
        mean: number;
        median: number;
        total: number;
    };
    
    // Orbital parameters
    orbital: {
        meanRadius: number; // AU
        eccentricityMean: number;
        inclinationSpread: number; // degrees
    };
    
    // Formation integrity
    formation: {
        cohesion: number; // 0-1, how well collectors maintain formation
        stability: number; // 0-1, how stable the formation is
    };
}

/**
 * Calculate comprehensive statistics from collector array
 */
export function calculateSwarmStatistics(collectors: SwarmCollector[]): SwarmStatistics {
    if (collectors.length === 0) {
        return getEmptyStatistics();
    }
    
    // Extract arrays for each metric
    const distances = collectors.map(c => 
        Math.sqrt(c.position[0]**2 + c.position[1]**2 + c.position[2]**2) / AU
    );
    
    const speeds = collectors.map(c =>
        Math.sqrt(c.velocity[0]**2 + c.velocity[1]**2 + c.velocity[2]**2) / 1000 // km/s
    );
    
    const temperatures = collectors.map(c => c.temperature);
    const efficiencies = collectors.map(c => c.efficiency);
    const powerOutputs = collectors.map(c => c.powerOutput / 1e12); // TW
    
    return {
        position: calculateStats(distances),
        velocity: calculateStats(speeds),
        temperature: calculateStats(temperatures),
        efficiency: calculateStats(efficiencies),
        powerOutput: {
            ...calculateStats(powerOutputs),
            total: powerOutputs.reduce((sum, p) => sum + p, 0)
        },
        orbital: calculateOrbitalStats(collectors),
        formation: calculateFormationIntegrity(collectors)
    };
}

/**
 * Calculate min/max/mean/median/spread for an array
 */
function calculateStats(values: number[]): { min: number; max: number; mean: number; median: number; spread: number } {
    if (values.length === 0) {
        return { min: 0, max: 0, mean: 0, median: 0, spread: 0 };
    }
    
    const sorted = [...values].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const median = sorted[Math.floor(sorted.length / 2)];
    
    // Standard deviation
    const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
    const spread = Math.sqrt(variance);
    
    return { min, max, mean, median, spread };
}

/**
 * Calculate orbital parameter statistics
 */
function calculateOrbitalStats(collectors: SwarmCollector[]): { meanRadius: number; eccentricityMean: number; inclinationSpread: number } {
    const distances = collectors.map(c =>
        Math.sqrt(c.position[0]**2 + c.position[1]**2 + c.position[2]**2) / AU
    );
    
    const meanRadius = distances.reduce((sum, d) => sum + d, 0) / distances.length;
    
    // Eccentricity approximation (simplified)
    const eccentricities = collectors
        .filter(c => c.orbitalElements)
        .map(c => c.orbitalElements!.eccentricity);
    const eccentricityMean = eccentricities.length > 0
        ? eccentricities.reduce((sum, e) => sum + e, 0) / eccentricities.length
        : 0;
    
    // Inclination spread
    const inclinations = collectors
        .filter(c => c.orbitalElements)
        .map(c => c.orbitalElements!.inclination);
    const inclinationSpread = inclinations.length > 0
        ? Math.sqrt(inclinations.reduce((sum, i) => sum + i**2, 0) / inclinations.length)
        : 0;
    
    return { meanRadius, eccentricityMean, inclinationSpread };
}

/**
 * Calculate formation integrity metrics
 */
function calculateFormationIntegrity(collectors: SwarmCollector[]): { cohesion: number; stability: number } {
    // Cohesion: how tightly packed the collectors are (inverse of position spread)
    const distances = collectors.map(c =>
        Math.sqrt(c.position[0]**2 + c.position[1]**2 + c.position[2]**2)
    );
    const meanDist = distances.reduce((sum, d) => sum + d, 0) / distances.length;
    const variance = distances.reduce((sum, d) => sum + (d - meanDist)**2, 0) / distances.length;
    const spread = Math.sqrt(variance);
    const cohesion = Math.max(0, 1 - (spread / meanDist)); // 1 = perfect cohesion, 0 = very spread out
    
    // Stability: how consistent velocities are (inverse of velocity spread)
    const speeds = collectors.map(c =>
        Math.sqrt(c.velocity[0]**2 + c.velocity[1]**2 + c.velocity[2]**2)
    );
    const meanSpeed = speeds.reduce((sum, s) => sum + s, 0) / speeds.length;
    const speedVariance = speeds.reduce((sum, s) => sum + (s - meanSpeed)**2, 0) / speeds.length;
    const speedSpread = Math.sqrt(speedVariance);
    const stability = meanSpeed > 0 ? Math.max(0, 1 - (speedSpread / meanSpeed)) : 1;
    
    return { cohesion, stability };
}

/**
 * Get empty statistics object
 */
function getEmptyStatistics(): SwarmStatistics {
    const emptyStats = { min: 0, max: 0, mean: 0, median: 0, spread: 0 };
    return {
        position: emptyStats,
        velocity: emptyStats,
        temperature: emptyStats,
        efficiency: emptyStats,
        powerOutput: { ...emptyStats, total: 0 },
        orbital: { meanRadius: 0, eccentricityMean: 0, inclinationSpread: 0 },
        formation: { cohesion: 0, stability: 0 }
    };
}

/**
 * Get active physics forces as array
 */
export function getActivePhysicsForces(forces: PhysicsForces): string[] {
    const active: string[] = [];
    if (forces.gravity) active.push("Gravity");
    if (forces.radiationPressure) active.push("Radiation Pressure");
    if (forces.poyntingRobertson) active.push("Poynting-Robertson");
    if (forces.solarWind) active.push("Solar Wind");
    if (forces.yarkovsky) active.push("Yarkovsky");
    if (forces.planetaryPerturbations) active.push("Planetary Perturbations");
    return active;
}

