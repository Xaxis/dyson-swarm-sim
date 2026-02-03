import { CelestialBody } from "./types";

/**
 * Physical constants
 */
export const G = 6.6743e-11; // Gravitational constant (m^3 kg^-1 s^-2)
export const AU = 1.495978707e11; // Astronomical Unit in meters
export const SECONDS_PER_DAY = 86400;
export const C = 299792458; // Speed of light in m/s
export const SIGMA = 5.670374419e-8; // Stefan-Boltzmann constant (W⋅m⁻²⋅K⁻⁴)

/**
 * Solar constants (reference values)
 */
export const SOLAR_MASS = 1.989e30; // kg
export const SOLAR_RADIUS = 696000000; // meters (696,000 km)
export const SOLAR_LUMINOSITY = 3.828e26; // Watts
export const SOLAR_TEMPERATURE = 5778; // Kelvin (effective temperature)
export const SOLAR_CONSTANT_1AU = 1361; // W/m² at 1 AU

/**
 * Solar system bodies
 */
export const SUN: CelestialBody = {
    name: "Sun",
    mass: SOLAR_MASS,
    radius: 696000, // km (for visualization)
    color: 0xfdb813,
};

export const EARTH: CelestialBody = {
    name: "Earth",
    mass: 5.972e24,
    radius: 6371,
    color: 0x4a90e2,
    orbitalElements: {
        semiMajorAxis: 1.0,
        eccentricity: 0.0167,
        inclination: 0.0,
        longitudeOfAscendingNode: 0.0,
        argumentOfPeriapsis: 102.9,
        meanAnomaly: 0.0,
    },
};

export const VENUS: CelestialBody = {
    name: "Venus",
    mass: 4.867e24,
    radius: 6052,
    color: 0xffc649,
    orbitalElements: {
        semiMajorAxis: 0.723,
        eccentricity: 0.0068,
        inclination: 3.39,
        longitudeOfAscendingNode: 76.68,
        argumentOfPeriapsis: 131.53,
        meanAnomaly: 0.0,
    },
};

export const MARS: CelestialBody = {
    name: "Mars",
    mass: 6.417e23,
    radius: 3390,
    color: 0xdc4c3e,
    orbitalElements: {
        semiMajorAxis: 1.524,
        eccentricity: 0.0934,
        inclination: 1.85,
        longitudeOfAscendingNode: 49.57,
        argumentOfPeriapsis: 336.04,
        meanAnomaly: 0.0,
    },
};

export const JUPITER: CelestialBody = {
    name: "Jupiter",
    mass: 1.8982e27,
    radius: 69911,
    color: 0xc88b3a,
    orbitalElements: {
        semiMajorAxis: 5.2044,
        eccentricity: 0.0489,
        inclination: 1.303,
        longitudeOfAscendingNode: 100.47,
        argumentOfPeriapsis: 273.87,
        meanAnomaly: 20.02,
    },
};

export const SATURN: CelestialBody = {
    name: "Saturn",
    mass: 5.6834e26,
    radius: 58232,
    color: 0xfad5a5,
    orbitalElements: {
        semiMajorAxis: 9.5826,
        eccentricity: 0.0565,
        inclination: 2.485,
        longitudeOfAscendingNode: 113.66,
        argumentOfPeriapsis: 339.39,
        meanAnomaly: 317.02,
    },
};

export const MERCURY: CelestialBody = {
    name: "Mercury",
    mass: 3.3011e23,
    radius: 2440,
    color: 0x8c7853,
    orbitalElements: {
        semiMajorAxis: 0.387,
        eccentricity: 0.2056,
        inclination: 7.005,
        longitudeOfAscendingNode: 48.33,
        argumentOfPeriapsis: 29.12,
        meanAnomaly: 174.8,
    },
};

export const MOON: CelestialBody = {
    name: "Moon",
    mass: 7.342e22,
    radius: 1737,
    color: 0xaaaaaa,
    parentBodyIndex: 3, // Orbits Earth (index 3 in BODIES array)
    orbitalElements: {
        // Geocentric orbital elements (Moon orbits Earth)
        semiMajorAxis: 0.00257, // 384,400 km = 0.00257 AU
        eccentricity: 0.0549,
        inclination: 5.145, // Relative to ecliptic
        longitudeOfAscendingNode: 125.08,
        argumentOfPeriapsis: 318.15,
        meanAnomaly: 0.0,
    },
};

export const BODIES = [SUN, MERCURY, VENUS, EARTH, MOON, MARS, JUPITER, SATURN];

