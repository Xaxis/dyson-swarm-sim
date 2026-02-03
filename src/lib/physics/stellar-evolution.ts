/**
 * Stellar Evolution Physics
 *
 * Simulates stellar death, supernovae, and compact object formation
 * Based on real astrophysics thresholds and processes
 */

import { StellarProperties } from "../types";
import { G, C, SOLAR_MASS, SOLAR_RADIUS, SOLAR_LUMINOSITY, SIGMA, AU } from "../constants";

// Stellar evolution mass thresholds (in solar masses)
const CHANDRASEKHAR_LIMIT = 1.4; // M☉ - Maximum white dwarf mass
const TOV_LIMIT = 2.5; // M☉ - Maximum neutron star mass (approximate, range 2.0-2.5)
const SUPERNOVA_THRESHOLD = 8.0; // M☉ - Minimum mass for core-collapse supernova
const STELLAR_BH_THRESHOLD = 3.0; // M☉ - Minimum remnant mass for stellar black hole (after supernova)
const DIRECT_COLLAPSE_THRESHOLD = 25.0; // M☉ - Minimum mass for direct collapse to black hole (no supernova)
const INTERMEDIATE_BH_THRESHOLD = 100.0; // M☉ - Intermediate-mass black hole
const SUPERMASSIVE_BH_THRESHOLD = 100000.0; // M☉ - Supermassive black hole

// Eddington luminosity constant
const EDDINGTON_LIMIT_FACTOR = 1.26e38; // erg/s per solar mass

/**
 * Calculate Schwarzschild radius for a given mass
 * Rs = 2GM/c²
 *
 * @param massInSolarMasses - Mass in solar masses
 * @returns Schwarzschild radius in AU
 */
export function calculateSchwarzschildRadius(massInSolarMasses: number): number {
    const massKg = massInSolarMasses * SOLAR_MASS;
    const rsMeters = (2 * G * massKg) / (C * C);
    return rsMeters / AU; // Convert to AU
}

export type StellarState =
    | "main-sequence"
    | "red-giant"
    | "supergiant"
    | "white-dwarf"
    | "neutron-star"
    | "black-hole-stellar"        // 3-100 M☉ (stellar-mass black holes)
    | "black-hole-intermediate"   // 100-100,000 M☉ (intermediate-mass black holes)
    | "black-hole-supermassive"   // 100,000+ M☉ (supermassive black holes in galactic centers)
    | "nova-explosion"            // White dwarf thermonuclear explosion
    | "supernova-explosion"       // Core-collapse supernova
    | "unstable";

export interface StellarEvolutionState {
    state: StellarState;
    isStable: boolean;
    warningMessage?: string;
    criticalMessage?: string;
    timeToCollapse?: number; // seconds until catastrophic event
    schwarzschildRadius?: number; // AU - for black holes
    eventHorizon?: number; // AU - for black holes
}

/**
 * Determine stellar state and stability based on mass, luminosity, and radius
 */
export function calculateStellarEvolution(
    stellarProperties: StellarProperties
): StellarEvolutionState {
    const { mass, luminosity, radius, temperature } = stellarProperties;

    // Check for black hole formation (with type classification)
    // Black holes form when remnant mass > TOV limit (~2.5 M☉)
    // For compact objects (small radius), check if mass exceeds TOV limit
    if (mass >= STELLAR_BH_THRESHOLD && radius < 0.001) {
        const schwarzschildRadius = calculateSchwarzschildRadius(mass);

        // Classify black hole type by mass
        let state: StellarState;
        let typeDescription: string;

        if (mass >= SUPERMASSIVE_BH_THRESHOLD) {
            state = "black-hole-supermassive";
            typeDescription = "SUPERMASSIVE BLACK HOLE";
        } else if (mass >= INTERMEDIATE_BH_THRESHOLD) {
            state = "black-hole-intermediate";
            typeDescription = "INTERMEDIATE-MASS BLACK HOLE";
        } else {
            state = "black-hole-stellar";
            typeDescription = "STELLAR-MASS BLACK HOLE";
        }

        return {
            state,
            isStable: true,
            criticalMessage: `⚫ ${typeDescription} - Schwarzschild radius: ${schwarzschildRadius.toFixed(6)} AU (${mass.toFixed(1)} M☉)`,
            schwarzschildRadius,
            eventHorizon: schwarzschildRadius,
        };
    }

    // Check for neutron star (post-supernova remnant)
    if (mass >= CHANDRASEKHAR_LIMIT && mass < TOV_LIMIT && radius < 0.00001) {
        return {
            state: "neutron-star",
            isStable: true,
            criticalMessage: "⭐ NEUTRON STAR - Ultra-dense stellar remnant",
        };
    }

    // Check for white dwarf
    if (mass <= CHANDRASEKHAR_LIMIT && radius < 0.02) {
        return {
            state: "white-dwarf",
            isStable: true,
            warningMessage: "White dwarf - Stellar remnant supported by electron degeneracy pressure",
        };
    }

    // Check for supernova conditions
    if (mass >= SUPERNOVA_THRESHOLD) {
        // Check if star is unstable (high mass, high luminosity)
        const eddingtonLuminosity = EDDINGTON_LIMIT_FACTOR * mass / 3.828e33; // Convert to L☉

        if (luminosity > eddingtonLuminosity * 0.9) {
            // Determine if it will form black hole or neutron star
            // Stars > ~25 M☉ undergo direct collapse to black hole
            // Stars 8-25 M☉ explode as supernova, leaving neutron star or small black hole
            const willFormBlackHole = mass >= DIRECT_COLLAPSE_THRESHOLD;

            return {
                state: "supernova-explosion",
                isStable: false,
                criticalMessage: willFormBlackHole
                    ? `💥 SUPERNOVA! Star will collapse into BLACK HOLE!`
                    : `💥 SUPERNOVA! Star will collapse into NEUTRON STAR!`,
                warningMessage: "Radiation pressure exceeds gravitational binding - stellar explosion in progress",
                timeToCollapse: 100, // 100 seconds to collapse
            };
        }

        // Supergiant phase (pre-supernova)
        if (radius > 10) {
            return {
                state: "supergiant",
                isStable: true,
                warningMessage: `⚠️ Supergiant star - Will end in supernova (M > ${SUPERNOVA_THRESHOLD} M☉)`,
            };
        }

        return {
            state: "main-sequence",
            isStable: true,
            warningMessage: `⚠️ Massive star - Will eventually undergo core-collapse supernova`,
        };
    }

    // Red giant phase
    if (radius > 5 && temperature < 5000) {
        return {
            state: "red-giant",
            isStable: true,
            warningMessage: "Red giant phase - Will eventually shed outer layers and form white dwarf",
        };
    }

    // Check for physical impossibilities
    if (radius < 0.001 && mass > TOV_LIMIT) {
        // Too massive to be a neutron star, too small to be anything else
        const schwarzschildRadius = calculateSchwarzschildRadius(mass);

        // Classify black hole type
        let state: StellarState;
        if (mass >= SUPERMASSIVE_BH_THRESHOLD) {
            state = "black-hole-supermassive";
        } else if (mass >= INTERMEDIATE_BH_THRESHOLD) {
            state = "black-hole-intermediate";
        } else {
            state = "black-hole-stellar";
        }

        return {
            state,
            isStable: true,
            criticalMessage: `⚫ COLLAPSED TO BLACK HOLE - Mass exceeds TOV limit (${TOV_LIMIT} M☉)`,
            schwarzschildRadius,
            eventHorizon: schwarzschildRadius,
        };
    }

    // Normal main-sequence star
    return {
        state: "main-sequence",
        isStable: true,
    };
}

/**
 * Trigger a nova event (white dwarf thermonuclear explosion)
 * Returns modified stellar properties for nova state
 *
 * @param stellarProperties - Current stellar properties
 * @returns Modified properties for nova explosion
 */
export function triggerNova(stellarProperties: StellarProperties): StellarProperties {
    // Nova: White dwarf accretes material and undergoes thermonuclear explosion
    // Star survives but ejects outer layers

    return {
        ...stellarProperties,
        // Temporarily increase luminosity (nova flash)
        luminosity: stellarProperties.luminosity * 10000,
        // Slightly increase radius (expanding shell)
        radius: stellarProperties.radius * 1.5,
        // Increase temperature
        temperature: stellarProperties.temperature * 1.2,
    };
}

/**
 * Trigger a supernova event (core-collapse explosion)
 * Returns modified stellar properties for supernova state
 *
 * @param stellarProperties - Current stellar properties
 * @returns Modified properties for supernova explosion
 */
export function triggerSupernova(stellarProperties: StellarProperties): StellarProperties {
    const { mass } = stellarProperties;

    // Check if star is massive enough for supernova
    if (mass < SUPERNOVA_THRESHOLD) {
        console.warn(`Star mass ${mass} M☉ is below supernova threshold (${SUPERNOVA_THRESHOLD} M☉)`);
        return stellarProperties;
    }

    // Calculate Eddington luminosity
    const eddingtonLuminosity = EDDINGTON_LIMIT_FACTOR * mass / 3.828e33;

    return {
        ...stellarProperties,
        // Massive luminosity increase (supernova flash)
        luminosity: eddingtonLuminosity * 1.1, // Exceed Eddington limit
        // Expand radius dramatically
        radius: stellarProperties.radius * 5,
        // Extreme temperature
        temperature: 100000,
    };
}

/**
 * Check if a star can undergo a nova event
 *
 * @param stellarProperties - Current stellar properties
 * @returns true if star can go nova
 */
export function canTriggerNova(stellarProperties: StellarProperties): boolean {
    const { mass, radius } = stellarProperties;

    // Nova requires a white dwarf (low mass, small radius)
    return mass <= CHANDRASEKHAR_LIMIT && radius < 0.02;
}

/**
 * Check if a star can undergo a supernova event
 *
 * @param stellarProperties - Current stellar properties
 * @returns true if star can go supernova
 */
export function canTriggerSupernova(stellarProperties: StellarProperties): boolean {
    const { mass } = stellarProperties;

    // Supernova requires massive star
    return mass >= SUPERNOVA_THRESHOLD;
}


/**
 * Check if stellar parameters are physically impossible
 * Validates Stefan-Boltzmann law: L = 4πR²σT⁴
 */
export function checkStellarPhysicsViolations(
    stellarProperties: StellarProperties
): string[] {
    const violations: string[] = [];
    const { mass, radius, luminosity, temperature } = stellarProperties;

    // Stefan-Boltzmann check using proper constants
    const radiusMeters = radius * SOLAR_RADIUS;
    const luminosityWatts = 4 * Math.PI * radiusMeters * radiusMeters * SIGMA * Math.pow(temperature, 4);
    const expectedLuminosity = luminosityWatts / SOLAR_LUMINOSITY;

    const luminosityError = Math.abs(luminosity - expectedLuminosity) / expectedLuminosity;

    if (luminosityError > 0.1) {
        violations.push(`Stefan-Boltzmann law violated by ${(luminosityError * 100).toFixed(1)}%`);
    }

    return violations;
}

