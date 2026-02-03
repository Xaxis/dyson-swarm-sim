/**
 * Orbital elements defining an orbit
 */
export interface OrbitalElements {
    semiMajorAxis: number; // AU
    eccentricity: number; // 0-1
    inclination: number; // degrees
    longitudeOfAscendingNode: number; // degrees
    argumentOfPeriapsis: number; // degrees
    meanAnomaly: number; // degrees
}

/**
 * Celestial body data
 */
export interface CelestialBody {
    name: string;
    mass: number; // kg
    radius: number; // km
    color: number; // hex color
    orbitalElements?: OrbitalElements;
    parentBodyIndex?: number; // Index of parent body in BODIES array (for moons)
}

/**
 * Body state (position and velocity)
 */
export interface BodyState {
    position: [number, number, number]; // meters
    velocity: [number, number, number]; // m/s
}

/**
 * Simulation configuration
 */
export interface SimulationConfig {
    timeScale: number;
    timeStep: number; // seconds
    integrationMethod: "euler" | "verlet" | "rk4";
    enablePerturbations: boolean;
}

/**
 * Integration method type
 */
export type IntegrationMethod = "euler" | "verlet" | "rk4";

/**
 * Stellar properties
 */
export interface StellarProperties {
    mass: number; // Solar masses (M☉)
    radius: number; // Solar radii (R☉)
    luminosity: number; // Solar luminosities (L☉)
    temperature: number; // Kelvin
    spectralClass: SpectralClass;
    age: number; // Gyr
}

/**
 * Spectral classification
 */
export type SpectralClass = "O" | "B" | "A" | "F" | "G" | "K" | "M";
export type SpectralSubclass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type LuminosityClass = "Ia" | "Ib" | "II" | "III" | "IV" | "V" | "VI" | "VII";

/**
 * Material properties for collectors
 */
export interface MaterialProperties {
    name: string;
    reflectivity: number; // 0-1 (ρ)
    absorptivity: number; // 0-1 (α)
    emissivity: number; // 0-1 (ε)
    density: number; // kg/m³
    specificHeat: number; // J/(kg⋅K)
    thermalConductivity: number; // W/(m⋅K)
}

/**
 * Collector types
 */
export type CollectorType = "photovoltaic" | "thermal" | "hybrid" | "statite";

/**
 * Dyson swarm collector
 */
export interface SwarmCollector {
    id: string;
    type: CollectorType;
    position: [number, number, number]; // meters
    velocity: [number, number, number]; // m/s
    area: number; // m²
    mass: number; // kg
    material: MaterialProperties;
    temperature: number; // K
    efficiency: number; // 0-1
    powerOutput: number; // W
    orbitalElements?: OrbitalElements;
}

/**
 * Swarm formation pattern
 */
export type SwarmFormation = "ring" | "multi-ring" | "shell" | "nested-shells" | "statite-cloud" | "klemperer-rosette" | "custom";

/**
 * Swarm configuration
 */
export interface SwarmConfiguration {
    formation: SwarmFormation;
    numCollectors: number;
    orbitalRadius: number; // AU
    orbitalRadiusRange?: [number, number]; // AU [min, max]
    inclinationRange: [number, number]; // degrees [min, max]
    collectorType: CollectorType;
    collectorArea: number; // m²
    collectorMass: number; // kg
    material: MaterialProperties;
}

/**
 * Physics forces configuration
 */
export interface PhysicsForces {
    gravity: boolean;
    radiationPressure: boolean;
    poyntingRobertson: boolean;
    solarWind: boolean;
    yarkovsky: boolean;
    planetaryPerturbations: boolean;
}

/**
 * Energy collection statistics
 */
export interface EnergyStatistics {
    totalPowerCollected: number; // W
    averageEfficiency: number; // 0-1
    coveragePercentage: number; // 0-100
    luminosityReduction: number; // 0-1
    infraredLuminosity: number; // W
    averageTemperature: number; // K
}

/**
 * Radiation pressure parameters
 */
export interface RadiationPressure {
    intensity: number; // W/m² at distance
    pressure: number; // Pa
    force: number; // N
    acceleration: number; // m/s²
    lightnessParameter: number; // β (dimensionless)
}

/**
 * Thermal state
 */
export interface ThermalState {
    temperature: number; // K
    powerAbsorbed: number; // W
    powerRadiated: number; // W
    powerConverted: number; // W
    equilibriumTemperature: number; // K
}

