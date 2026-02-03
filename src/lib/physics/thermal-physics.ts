import { ThermalState, MaterialProperties, CollectorType } from "../types";
import { SIGMA } from "../constants";

/**
 * Thermal physics calculations
 */

/**
 * Calculate blackbody radiation power
 * P_radiated = ε × σ × A × T⁴
 */
export function calculateBlackbodyRadiation(
    emissivity: number,
    area: number,
    temperatureKelvin: number
): number {
    return emissivity * SIGMA * area * Math.pow(temperatureKelvin, 4);
}

/**
 * Calculate absorbed power
 * P_absorbed = α × I × A × cos(θ)
 */
export function calculateAbsorbedPower(
    absorptivity: number,
    intensity: number,
    area: number,
    angleOfIncidence: number = 0
): number {
    return absorptivity * intensity * area * Math.cos(angleOfIncidence);
}

/**
 * Calculate photovoltaic efficiency with temperature dependence
 * η_PV(T) = η_ref × [1 - β_temp × (T - T_ref)]
 * 
 * @param referenceEfficiency - Efficiency at reference temperature (typically 25°C)
 * @param temperatureCelsius - Current temperature in Celsius
 * @param referenceTemperature - Reference temperature in Celsius (default 25°C)
 * @param temperatureCoefficient - Temperature coefficient (default -0.004 per °C)
 */
export function calculatePVEfficiency(
    referenceEfficiency: number,
    temperatureCelsius: number,
    referenceTemperature: number = 25,
    temperatureCoefficient: number = -0.004
): number {
    const efficiency = referenceEfficiency * (1 + temperatureCoefficient * (temperatureCelsius - referenceTemperature));
    return Math.max(0, Math.min(1, efficiency)); // Clamp between 0 and 1
}

/**
 * Calculate Carnot efficiency for thermal collectors
 * η_Carnot = 1 - T_cold/T_hot
 */
export function calculateCarnotEfficiency(hotTemperatureKelvin: number, coldTemperatureKelvin: number): number {
    return 1 - coldTemperatureKelvin / hotTemperatureKelvin;
}

/**
 * Calculate practical thermal efficiency
 * η_thermal = η_Carnot × η_mechanical × efficiency_factor
 */
export function calculateThermalEfficiency(
    hotTemperatureKelvin: number,
    coldTemperatureKelvin: number,
    mechanicalEfficiency: number = 0.85,
    efficiencyFactor: number = 0.7
): number {
    const carnotEfficiency = calculateCarnotEfficiency(hotTemperatureKelvin, coldTemperatureKelvin);
    return carnotEfficiency * mechanicalEfficiency * efficiencyFactor;
}

/**
 * Calculate equilibrium temperature
 * Solving: P_absorbed = P_radiated + P_converted
 * α × I × A = ε × σ × A × T⁴ + P_electrical
 * 
 * T_eq = [(α × I - P_electrical/A) / (ε × σ)]^(1/4)
 */
export function calculateEquilibriumTemperature(
    absorptivity: number,
    emissivity: number,
    intensity: number,
    powerConvertedPerArea: number = 0
): number {
    const numerator = absorptivity * intensity - powerConvertedPerArea;
    const denominator = emissivity * SIGMA;

    if (numerator <= 0) {
        return 0; // No equilibrium (more power converted than absorbed)
    }

    return Math.pow(numerator / denominator, 0.25);
}

/**
 * Calculate thermal state for a collector
 */
export function calculateThermalState(
    collectorType: CollectorType,
    material: MaterialProperties,
    intensity: number,
    area: number,
    currentTemperatureKelvin: number,
    angleOfIncidence: number = 0
): ThermalState {
    // Calculate absorbed power
    const powerAbsorbed = calculateAbsorbedPower(material.absorptivity, intensity, area, angleOfIncidence);

    // Calculate radiated power
    const powerRadiated = calculateBlackbodyRadiation(material.emissivity, area, currentTemperatureKelvin);

    // Calculate converted power based on collector type
    let powerConverted = 0;
    let efficiency = 0;

    switch (collectorType) {
        case "photovoltaic": {
            const tempCelsius = currentTemperatureKelvin - 273.15;
            efficiency = calculatePVEfficiency(0.30, tempCelsius); // 30% reference efficiency
            powerConverted = powerAbsorbed * efficiency;
            break;
        }
        case "thermal": {
            const coldTemp = 300; // Assume 300K radiator
            efficiency = calculateThermalEfficiency(currentTemperatureKelvin, coldTemp);
            powerConverted = powerAbsorbed * efficiency;
            break;
        }
        case "hybrid": {
            const tempCelsius = currentTemperatureKelvin - 273.15;
            const pvEfficiency = calculatePVEfficiency(0.25, tempCelsius);
            const thermalEfficiency = calculateThermalEfficiency(currentTemperatureKelvin, 300);
            efficiency = pvEfficiency + thermalEfficiency * 0.5; // Hybrid combines both
            powerConverted = powerAbsorbed * efficiency;
            break;
        }
        case "statite": {
            // Statites don't convert energy, just reflect
            efficiency = 0;
            powerConverted = 0;
            break;
        }
    }

    // Calculate equilibrium temperature
    const equilibriumTemperature = calculateEquilibriumTemperature(
        material.absorptivity,
        material.emissivity,
        intensity,
        powerConverted / area
    );

    return {
        temperature: currentTemperatureKelvin,
        powerAbsorbed,
        powerRadiated,
        powerConverted,
        equilibriumTemperature,
    };
}

/**
 * Calculate required radiator area for waste heat
 * A_radiator = P_waste / (ε × σ × T⁴)
 */
export function calculateRequiredRadiatorArea(
    wasteHeatWatts: number,
    emissivity: number,
    temperatureKelvin: number
): number {
    return wasteHeatWatts / (emissivity * SIGMA * Math.pow(temperatureKelvin, 4));
}

