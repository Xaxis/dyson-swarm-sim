import { StellarProperties, SpectralClass } from "../types";
import { SIGMA, SOLAR_MASS, SOLAR_RADIUS, SOLAR_LUMINOSITY, SOLAR_TEMPERATURE, AU } from "../constants";

/**
 * Stellar physics calculations
 */

/**
 * Calculate luminosity from mass using mass-luminosity relation
 * L/L☉ = (M/M☉)^α
 */
export function calculateLuminosityFromMass(massInSolarMasses: number): number {
    let alpha: number;

    if (massInSolarMasses < 0.43) {
        alpha = 2.62;
    } else if (massInSolarMasses < 2.0) {
        alpha = 2.3;
    } else if (massInSolarMasses < 55.0) {
        alpha = 3.5;
    } else {
        alpha = 3.5; // Approximate for very massive stars
    }

    return Math.pow(massInSolarMasses, alpha);
}

/**
 * Calculate radius from mass using mass-radius relation (main sequence)
 * R/R☉ ≈ (M/M☉)^0.8 for M > 1 M☉
 * R/R☉ ≈ (M/M☉)^0.57 for M < 1 M☉
 */
export function calculateRadiusFromMass(massInSolarMasses: number): number {
    if (massInSolarMasses >= 1.0) {
        return Math.pow(massInSolarMasses, 0.8);
    } else {
        return Math.pow(massInSolarMasses, 0.57);
    }
}

/**
 * Calculate effective temperature from luminosity and radius using Stefan-Boltzmann law
 * L = 4πR²σT⁴
 * T = (L / (4πR²σ))^(1/4)
 */
export function calculateTemperatureFromLuminosityAndRadius(
    luminosityInSolarLuminosities: number,
    radiusInSolarRadii: number
): number {
    const luminosityWatts = luminosityInSolarLuminosities * SOLAR_LUMINOSITY;
    const radiusMeters = radiusInSolarRadii * SOLAR_RADIUS;

    const temp4 = luminosityWatts / (4 * Math.PI * radiusMeters * radiusMeters * SIGMA);
    return Math.pow(temp4, 0.25);
}

/**
 * Calculate luminosity from temperature and radius using Stefan-Boltzmann law
 * L = 4πR²σT⁴
 */
export function calculateLuminosityFromTemperatureAndRadius(
    temperatureKelvin: number,
    radiusInSolarRadii: number
): number {
    const radiusMeters = radiusInSolarRadii * SOLAR_RADIUS;
    const luminosityWatts = 4 * Math.PI * radiusMeters * radiusMeters * SIGMA * Math.pow(temperatureKelvin, 4);
    return luminosityWatts / SOLAR_LUMINOSITY;
}

/**
 * Determine spectral class from temperature
 */
export function getSpectralClassFromTemperature(temperatureKelvin: number): SpectralClass {
    if (temperatureKelvin >= 30000) return "O";
    if (temperatureKelvin >= 10000) return "B";
    if (temperatureKelvin >= 7500) return "A";
    if (temperatureKelvin >= 6000) return "F";
    if (temperatureKelvin >= 5200) return "G";
    if (temperatureKelvin >= 3700) return "K";
    return "M";
}

/**
 * Get typical temperature range for spectral class
 */
export function getTemperatureRangeForSpectralClass(spectralClass: SpectralClass): [number, number] {
    const ranges: Record<SpectralClass, [number, number]> = {
        O: [30000, 50000],
        B: [10000, 30000],
        A: [7500, 10000],
        F: [6000, 7500],
        G: [5200, 6000],
        K: [3700, 5200],
        M: [2400, 3700],
    };
    return ranges[spectralClass];
}

/**
 * Get physics-accurate mass range for spectral class (main sequence stars)
 *
 * @param spectralClass - Spectral class (O, B, A, F, G, K, M)
 * @returns [minMass, maxMass] in solar masses
 */
export function getMassRangeForSpectralClass(spectralClass: SpectralClass): [number, number] {
    const ranges: Record<SpectralClass, [number, number]> = {
        O: [16, 90],      // O-type: Very massive, hot blue stars
        B: [2.1, 16],     // B-type: Massive blue-white stars
        A: [1.4, 2.1],    // A-type: White stars (e.g., Sirius)
        F: [1.04, 1.4],   // F-type: Yellow-white stars
        G: [0.8, 1.04],   // G-type: Yellow stars (e.g., Sun)
        K: [0.45, 0.8],   // K-type: Orange stars
        M: [0.08, 0.45],  // M-type: Red dwarfs (smallest main sequence stars)
    };
    return ranges[spectralClass];
}

/**
 * Get appropriate spectral class for a given mass (main sequence)
 *
 * @param massInSolarMasses - Star mass in solar masses
 * @returns Spectral class that matches the mass
 */
export function getSpectralClassFromMass(massInSolarMasses: number): SpectralClass {
    if (massInSolarMasses >= 16) return "O";
    if (massInSolarMasses >= 2.1) return "B";
    if (massInSolarMasses >= 1.4) return "A";
    if (massInSolarMasses >= 1.04) return "F";
    if (massInSolarMasses >= 0.8) return "G";
    if (massInSolarMasses >= 0.45) return "K";
    return "M";
}

/**
 * Calculate solar intensity at a given distance
 * I(d) = L / (4πd²)
 */
export function calculateSolarIntensity(luminosityInSolarLuminosities: number, distanceMeters: number): number {
    const luminosityWatts = luminosityInSolarLuminosities * SOLAR_LUMINOSITY;
    return luminosityWatts / (4 * Math.PI * distanceMeters * distanceMeters);
}

/**
 * Calculate solar intensity at a given distance in AU
 */
export function calculateSolarIntensityAtAU(luminosityInSolarLuminosities: number, distanceAU: number): number {
    return calculateSolarIntensity(luminosityInSolarLuminosities, distanceAU * AU);
}

/**
 * Create stellar properties from mass (auto-calculate other properties)
 */
export function createStellarPropertiesFromMass(massInSolarMasses: number, age: number = 4.6): StellarProperties {
    const luminosity = calculateLuminosityFromMass(massInSolarMasses);
    const radius = calculateRadiusFromMass(massInSolarMasses);
    const temperature = calculateTemperatureFromLuminosityAndRadius(luminosity, radius);
    const spectralClass = getSpectralClassFromTemperature(temperature);

    return {
        mass: massInSolarMasses,
        radius,
        luminosity,
        temperature,
        spectralClass,
        age,
    };
}

/**
 * Create stellar properties with manual overrides
 */
export function createStellarProperties(
    mass: number,
    options?: {
        radius?: number;
        luminosity?: number;
        temperature?: number;
        spectralClass?: SpectralClass;
        age?: number;
    }
): StellarProperties {
    // Start with auto-calculated values
    const auto = createStellarPropertiesFromMass(mass, options?.age);

    // Apply overrides
    const radius = options?.radius ?? auto.radius;
    const luminosity = options?.luminosity ?? auto.luminosity;
    const temperature = options?.temperature ?? auto.temperature;
    const spectralClass = options?.spectralClass ?? auto.spectralClass;

    return {
        mass,
        radius,
        luminosity,
        temperature,
        spectralClass,
        age: options?.age ?? auto.age,
    };
}

/**
 * Stellar type definitions for UI selection
 */
export type StellarType =
    | "main-sequence"
    | "red-giant"
    | "supergiant"
    | "white-dwarf"
    | "neutron-star"
    | "black-hole-stellar"
    | "black-hole-intermediate"
    | "black-hole-supermassive";

/**
 * Create stellar properties from stellar type
 * Provides physics-accurate defaults for each stellar type
 */
export function createStellarPropertiesFromType(
    stellarType: StellarType,
    customMass?: number
): StellarProperties {
    switch (stellarType) {
        case "main-sequence": {
            // Default to Sun-like star, or use custom mass
            const mass = customMass ?? 1.0;
            return createStellarPropertiesFromMass(mass);
        }

        case "red-giant": {
            // Red giants: expanded radius, lower temperature
            const mass = customMass ?? 1.0;
            const luminosity = calculateLuminosityFromMass(mass) * 100; // Much brighter
            const radius = 50; // Expanded to ~50 R☉
            const temperature = calculateTemperatureFromLuminosityAndRadius(luminosity, radius);
            const spectralClass = getSpectralClassFromTemperature(temperature);

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 10, // Old star
            };
        }

        case "supergiant": {
            // Supergiants: very massive, very large
            const mass = customMass ?? 20.0;
            const luminosity = calculateLuminosityFromMass(mass) * 10;
            const radius = 100; // Huge radius
            const temperature = calculateTemperatureFromLuminosityAndRadius(luminosity, radius);
            const spectralClass = getSpectralClassFromTemperature(temperature);

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 0.01, // Young, short-lived
            };
        }

        case "white-dwarf": {
            // White dwarfs: low mass, tiny radius, hot
            const mass = customMass ?? 0.6; // Typical white dwarf mass
            const radius = 0.01; // Earth-sized (~0.01 R☉)
            const temperature = 10000; // Hot surface
            const luminosity = calculateLuminosityFromTemperatureAndRadius(temperature, radius);
            const spectralClass = getSpectralClassFromTemperature(temperature);

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 10, // Old stellar remnant
            };
        }

        case "neutron-star": {
            // Neutron stars: ~1.4-2.5 M☉, tiny radius
            const mass = customMass ?? 1.4; // Typical neutron star mass
            const radius = 0.000005; // ~10 km radius
            const temperature = 1000000; // Extremely hot
            const luminosity = calculateLuminosityFromTemperatureAndRadius(temperature, radius);
            const spectralClass = "O"; // Hottest classification

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 10, // Old stellar remnant
            };
        }

        case "black-hole-stellar": {
            // Stellar-mass black holes: 3-100 M☉
            // Typical stellar-mass black holes are 5-20 M☉
            const mass = customMass ?? 10.0; // Default to 10 M☉ (typical stellar BH)
            const radius = 0.00001; // Tiny (triggers black hole state)
            const temperature = 100000; // Accretion disk temperature
            const luminosity = 0.001; // Minimal luminosity
            const spectralClass = "O";

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 10,
            };
        }

        case "black-hole-intermediate": {
            // Intermediate-mass black holes: 100-100,000 M☉
            const mass = customMass ?? 1000.0;
            const radius = 0.00001;
            const temperature = 100000;
            const luminosity = 0.01;
            const spectralClass = "O";

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 10,
            };
        }

        case "black-hole-supermassive": {
            // Supermassive black holes: 100,000+ M☉
            const mass = customMass ?? 1000000.0;
            const radius = 0.00001;
            const temperature = 100000;
            const luminosity = 0.1;
            const spectralClass = "O";

            return {
                mass,
                radius,
                luminosity,
                temperature,
                spectralClass,
                age: 13, // As old as the universe
            };
        }

        default:
            return createStellarPropertiesFromMass(1.0);
    }
}

