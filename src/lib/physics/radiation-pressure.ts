import { RadiationPressure, MaterialProperties } from "../types";
import { C, G } from "../constants";
import { calculateSolarIntensity } from "./stellar-physics";

/**
 * Radiation pressure physics calculations
 */

/**
 * Calculate radiation pressure from intensity
 * P_rad = I/c
 */
export function calculateRadiationPressure(intensityWattsPerM2: number): number {
    return intensityWattsPerM2 / C;
}

/**
 * Calculate radiation force on a collector
 * F_rad = (I/c) × A × (1 + ρ) × cos(θ)
 * 
 * @param intensity - Solar intensity at collector position (W/m²)
 * @param area - Collector area (m²)
 * @param reflectivity - Material reflectivity (0-1)
 * @param angleOfIncidence - Angle between surface normal and sun direction (radians)
 */
export function calculateRadiationForce(
    intensity: number,
    area: number,
    reflectivity: number,
    angleOfIncidence: number = 0
): number {
    const pressure = calculateRadiationPressure(intensity);
    return pressure * area * (1 + reflectivity) * Math.cos(angleOfIncidence);
}

/**
 * Calculate radiation acceleration on a collector
 * a_rad = F_rad / m
 */
export function calculateRadiationAcceleration(
    intensity: number,
    area: number,
    mass: number,
    reflectivity: number,
    angleOfIncidence: number = 0
): number {
    const force = calculateRadiationForce(intensity, area, reflectivity, angleOfIncidence);
    return force / mass;
}

/**
 * Calculate lightness parameter (β)
 * β = F_rad / F_grav
 * 
 * For a spherical particle:
 * β = (3L(1+ρ)) / (16πGMc × ρ_material × r_particle)
 * 
 * For a flat collector, we use:
 * β = F_rad / F_grav at a specific distance
 */
export function calculateLightnessParameter(
    stellarLuminosityWatts: number,
    stellarMassKg: number,
    collectorArea: number,
    collectorMass: number,
    reflectivity: number,
    distanceMeters: number
): number {
    // Calculate radiation force
    const intensity = stellarLuminosityWatts / (4 * Math.PI * distanceMeters * distanceMeters);
    const radiationForce = calculateRadiationForce(intensity, collectorArea, reflectivity, 0);

    // Calculate gravitational force
    const gravitationalForce = (G * stellarMassKg * collectorMass) / (distanceMeters * distanceMeters);

    return radiationForce / gravitationalForce;
}

/**
 * Calculate statite equilibrium distance
 * Distance where radiation pressure exactly balances gravity for a given orientation
 * 
 * Solving: F_rad = F_grav
 * (L × A × (1+ρ) × cos(θ)) / (4πd²c) = GMm/d²
 * 
 * d = sqrt((L × A × (1+ρ) × cos(θ)) / (4πGMmc))
 */
export function calculateStatiteEquilibriumDistance(
    stellarLuminosityWatts: number,
    stellarMassKg: number,
    collectorArea: number,
    collectorMass: number,
    reflectivity: number,
    angleOfIncidence: number = 0
): number {
    const numerator = stellarLuminosityWatts * collectorArea * (1 + reflectivity) * Math.cos(angleOfIncidence);
    const denominator = 4 * Math.PI * G * stellarMassKg * collectorMass * C;

    return Math.sqrt(numerator / denominator);
}

/**
 * Check if a collector can achieve statite equilibrium (β >= 1)
 */
export function canAchieveStatiteEquilibrium(
    stellarLuminosityWatts: number,
    stellarMassKg: number,
    collectorArea: number,
    collectorMass: number,
    reflectivity: number,
    distanceMeters: number
): boolean {
    const beta = calculateLightnessParameter(
        stellarLuminosityWatts,
        stellarMassKg,
        collectorArea,
        collectorMass,
        reflectivity,
        distanceMeters
    );
    return beta >= 1.0;
}

/**
 * Calculate radiation pressure parameters for a collector
 */
export function calculateRadiationPressureParameters(
    stellarLuminosityInSolarLuminosities: number,
    stellarMassInSolarMasses: number,
    collectorArea: number,
    collectorMass: number,
    material: MaterialProperties,
    distanceMeters: number,
    angleOfIncidence: number = 0
): RadiationPressure {
    const stellarLuminosityWatts = stellarLuminosityInSolarLuminosities * 3.828e26;
    const stellarMassKg = stellarMassInSolarMasses * 1.989e30;

    const intensity = calculateSolarIntensity(stellarLuminosityInSolarLuminosities, distanceMeters);
    const pressure = calculateRadiationPressure(intensity);
    const force = calculateRadiationForce(intensity, collectorArea, material.reflectivity, angleOfIncidence);
    const acceleration = force / collectorMass;
    const lightnessParameter = calculateLightnessParameter(
        stellarLuminosityWatts,
        stellarMassKg,
        collectorArea,
        collectorMass,
        material.reflectivity,
        distanceMeters
    );

    return {
        intensity,
        pressure,
        force,
        acceleration,
        lightnessParameter,
    };
}

/**
 * Calculate radiation pressure acceleration vector
 * Returns acceleration in the direction away from the star
 */
export function calculateRadiationAccelerationVector(
    collectorPosition: [number, number, number],
    starPosition: [number, number, number],
    stellarLuminosityInSolarLuminosities: number,
    collectorArea: number,
    collectorMass: number,
    reflectivity: number
): [number, number, number] {
    // Vector from star to collector
    const dx = collectorPosition[0] - starPosition[0];
    const dy = collectorPosition[1] - starPosition[1];
    const dz = collectorPosition[2] - starPosition[2];

    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance < 1e-10) {
        return [0, 0, 0];
    }

    // Unit vector from star to collector
    const ux = dx / distance;
    const uy = dy / distance;
    const uz = dz / distance;

    // Calculate intensity and acceleration magnitude
    const intensity = calculateSolarIntensity(stellarLuminosityInSolarLuminosities, distance);
    const accelerationMagnitude = calculateRadiationAcceleration(intensity, collectorArea, collectorMass, reflectivity, 0);

    // Acceleration vector (pointing away from star)
    return [ux * accelerationMagnitude, uy * accelerationMagnitude, uz * accelerationMagnitude];
}

