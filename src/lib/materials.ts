import { MaterialProperties } from "./types";

/**
 * Predefined material properties for Dyson swarm collectors
 */

/**
 * Aluminum - Common structural and reflective material
 */
export const ALUMINUM: MaterialProperties = {
    name: "Aluminum",
    reflectivity: 0.88,
    absorptivity: 0.12,
    emissivity: 0.05,
    density: 2700, // kg/m³
    specificHeat: 900, // J/(kg⋅K)
    thermalConductivity: 205, // W/(m⋅K)
};

/**
 * Silver - High reflectivity coating
 */
export const SILVER: MaterialProperties = {
    name: "Silver",
    reflectivity: 0.97,
    absorptivity: 0.03,
    emissivity: 0.02,
    density: 10490, // kg/m³
    specificHeat: 235, // J/(kg⋅K)
    thermalConductivity: 429, // W/(m⋅K)
};

/**
 * Dielectric Mirror - Ultra-high reflectivity
 */
export const DIELECTRIC_MIRROR: MaterialProperties = {
    name: "Dielectric Mirror",
    reflectivity: 0.995,
    absorptivity: 0.005,
    emissivity: 0.01,
    density: 2200, // kg/m³ (approximate for multilayer coating)
    specificHeat: 700, // J/(kg⋅K)
    thermalConductivity: 1.4, // W/(m⋅K)
};

/**
 * Carbon Nanotubes - High absorption (for thermal collectors)
 */
export const CARBON_NANOTUBES: MaterialProperties = {
    name: "Carbon Nanotubes",
    reflectivity: 0.02,
    absorptivity: 0.98,
    emissivity: 0.95,
    density: 1600, // kg/m³
    specificHeat: 710, // J/(kg⋅K)
    thermalConductivity: 3000, // W/(m⋅K) (along tube axis)
};

/**
 * Silicon - Photovoltaic cells
 */
export const SILICON: MaterialProperties = {
    name: "Silicon",
    reflectivity: 0.30,
    absorptivity: 0.70,
    emissivity: 0.60,
    density: 2329, // kg/m³
    specificHeat: 700, // J/(kg⋅K)
    thermalConductivity: 150, // W/(m⋅K)
};

/**
 * Gallium Arsenide - High-efficiency PV
 */
export const GALLIUM_ARSENIDE: MaterialProperties = {
    name: "Gallium Arsenide",
    reflectivity: 0.25,
    absorptivity: 0.75,
    emissivity: 0.55,
    density: 5316, // kg/m³
    specificHeat: 330, // J/(kg⋅K)
    thermalConductivity: 55, // W/(m⋅K)
};

/**
 * Carbon Fiber - Lightweight structural material
 */
export const CARBON_FIBER: MaterialProperties = {
    name: "Carbon Fiber",
    reflectivity: 0.10,
    absorptivity: 0.90,
    emissivity: 0.85,
    density: 1600, // kg/m³
    specificHeat: 710, // J/(kg⋅K)
    thermalConductivity: 7, // W/(m⋅K)
};

/**
 * Graphene - Ultra-lightweight, high strength
 */
export const GRAPHENE: MaterialProperties = {
    name: "Graphene",
    reflectivity: 0.02,
    absorptivity: 0.98,
    emissivity: 0.90,
    density: 2200, // kg/m³ (for practical sheets)
    specificHeat: 710, // J/(kg⋅K)
    thermalConductivity: 5000, // W/(m⋅K)
};

/**
 * Aerogel - Ultra-lightweight insulation
 */
export const AEROGEL: MaterialProperties = {
    name: "Aerogel",
    reflectivity: 0.80,
    absorptivity: 0.20,
    emissivity: 0.30,
    density: 100, // kg/m³ (can be as low as 1 kg/m³)
    specificHeat: 1000, // J/(kg⋅K)
    thermalConductivity: 0.015, // W/(m⋅K)
};

/**
 * Kapton - Thermal insulation film
 */
export const KAPTON: MaterialProperties = {
    name: "Kapton",
    reflectivity: 0.15,
    absorptivity: 0.85,
    emissivity: 0.75,
    density: 1420, // kg/m³
    specificHeat: 1090, // J/(kg⋅K)
    thermalConductivity: 0.12, // W/(m⋅K)
};

/**
 * All available materials
 */
export const MATERIALS: Record<string, MaterialProperties> = {
    aluminum: ALUMINUM,
    silver: SILVER,
    dielectricMirror: DIELECTRIC_MIRROR,
    carbonNanotubes: CARBON_NANOTUBES,
    silicon: SILICON,
    galliumArsenide: GALLIUM_ARSENIDE,
    carbonFiber: CARBON_FIBER,
    graphene: GRAPHENE,
    aerogel: AEROGEL,
    kapton: KAPTON,
};

/**
 * Get material by name (case-insensitive)
 */
export function getMaterial(name: string): MaterialProperties | undefined {
    const key = Object.keys(MATERIALS).find((k) => k.toLowerCase() === name.toLowerCase());
    return key ? MATERIALS[key] : undefined;
}

/**
 * Default material for each collector type
 */
export const DEFAULT_MATERIALS: Record<string, MaterialProperties> = {
    photovoltaic: SILICON,
    thermal: CARBON_NANOTUBES,
    hybrid: GALLIUM_ARSENIDE,
    statite: DIELECTRIC_MIRROR,
};

