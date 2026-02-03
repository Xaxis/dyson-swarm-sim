import { SwarmCollector, StellarProperties, PhysicsForces, EnergyStatistics } from "../types";
import { SOLAR_MASS } from "../constants";
import { calculateSolarIntensity } from "../physics/stellar-physics";
import { calculateThermalState } from "../physics/thermal-physics";
import { FormationPhysicsStrategy, getFormationPhysicsStrategy } from "./formation-physics-strategy";

/**
 * Swarm simulator with formation-aware physics integration
 */
export class SwarmSimulator {
    private collectors: SwarmCollector[];
    private stellarProperties: StellarProperties;
    private physicsForces: PhysicsForces;
    private stellarMass: number; // kg
    private physicsStrategy: FormationPhysicsStrategy;
    private formation: string;

    constructor(
        collectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces,
        formation: string = "ring"
    ) {
        // Validate inputs
        if (!collectors || !Array.isArray(collectors)) {
            throw new Error("SwarmSimulator: collectors must be an array");
        }

        if (!stellarProperties || typeof stellarProperties !== "object") {
            throw new Error("SwarmSimulator: stellarProperties is required");
        }

        if (!physicsForces || typeof physicsForces !== "object") {
            throw new Error("SwarmSimulator: physicsForces is required");
        }

        this.collectors = collectors;
        this.stellarProperties = stellarProperties;
        this.physicsForces = physicsForces;
        this.stellarMass = stellarProperties.mass * SOLAR_MASS;
        this.formation = formation;

        // Get formation-specific physics strategy (with error handling)
        try {
            this.physicsStrategy = getFormationPhysicsStrategy(formation);
        } catch (error) {
            console.error(`Failed to create physics strategy for formation "${formation}":`, error);
            // Fallback to Keplerian orbit strategy
            this.physicsStrategy = getFormationPhysicsStrategy("ring");
        }

        // Initialize thermal state for all collectors
        this.initializeCollectorStates();
    }

    /**
     * Initialize thermal state and power output for all collectors
     */
    private initializeCollectorStates(): void {
        for (const collector of this.collectors) {
            this.updateCollectorThermalState(collector);
        }
    }

    /**
     * Update swarm state for one time step using formation-specific physics
     *
     * @param deltaTime - Time step in seconds
     */
    step(deltaTime: number): void {
        // Validate deltaTime
        if (!isFinite(deltaTime) || deltaTime <= 0) {
            console.warn(`Invalid deltaTime: ${deltaTime}. Skipping physics step.`);
            return;
        }

        // Clamp deltaTime to prevent instability
        const maxDeltaTime = 3600; // 1 hour max
        const clampedDeltaTime = Math.min(deltaTime, maxDeltaTime);

        if (clampedDeltaTime !== deltaTime) {
            console.warn(`deltaTime ${deltaTime}s clamped to ${clampedDeltaTime}s`);
        }

        for (const collector of this.collectors) {
            try {
                // Use formation-specific physics strategy
                this.physicsStrategy.updateCollector(
                    collector,
                    this.collectors,
                    this.stellarProperties,
                    this.physicsForces,
                    clampedDeltaTime
                );

                // Update thermal state and power output
                this.updateCollectorThermalState(collector);
            } catch (error) {
                console.error(`Error updating collector ${collector.id}:`, error);
                // Continue with other collectors
            }
        }
    }

    /**
     * Update thermal state and power output for a collector
     */
    private updateCollectorThermalState(collector: SwarmCollector): void {
        const r = Math.sqrt(
            collector.position[0] ** 2 + collector.position[1] ** 2 + collector.position[2] ** 2
        );

        // Calculate solar intensity at collector position
        const intensity = calculateSolarIntensity(this.stellarProperties.luminosity, r);

        // Calculate angle of incidence (assume collector faces star)
        const angleOfIncidence = 0; // Simplified: always facing star

        // Calculate thermal state
        const thermalState = calculateThermalState(
            collector.type,
            collector.material,
            intensity,
            collector.area,
            collector.temperature,
            angleOfIncidence
        );

        // Update collector properties
        collector.temperature = thermalState.equilibriumTemperature;
        collector.powerOutput = thermalState.powerConverted;

        // Calculate efficiency
        if (thermalState.powerAbsorbed > 0) {
            collector.efficiency = thermalState.powerConverted / thermalState.powerAbsorbed;
        } else {
            collector.efficiency = 0;
        }
    }

    /**
     * Calculate energy statistics for the entire swarm
     */
    calculateEnergyStatistics(): EnergyStatistics {
        let totalPower = 0;
        let totalEfficiency = 0;
        let totalTemperature = 0;

        for (const collector of this.collectors) {
            totalPower += collector.powerOutput;
            totalEfficiency += collector.efficiency;
            totalTemperature += collector.temperature;
        }

        const avgEfficiency = this.collectors.length > 0 ? totalEfficiency / this.collectors.length : 0;
        const avgTemperature = this.collectors.length > 0 ? totalTemperature / this.collectors.length : 0;

        // Calculate coverage percentage (simplified)
        const totalCollectorArea = this.collectors.reduce((sum, c) => sum + c.area, 0);
        const stellarSurfaceArea = 4 * Math.PI * Math.pow(this.stellarProperties.radius * 6.96e8, 2); // R☉ to meters
        const coveragePercentage = (totalCollectorArea / stellarSurfaceArea) * 100;

        // Luminosity reduction (simplified linear approximation)
        const luminosityReduction = Math.min(coveragePercentage / 100, 1.0);

        // Infrared re-radiation (waste heat)
        const infraredLuminosity = totalPower * (1 - avgEfficiency);

        return {
            totalPowerCollected: totalPower,
            averageEfficiency: avgEfficiency,
            coveragePercentage,
            luminosityReduction,
            infraredLuminosity,
            averageTemperature: avgTemperature,
        };
    }

    /**
     * Get current collector states
     */
    getCollectors(): SwarmCollector[] {
        return this.collectors;
    }

    /**
     * Update physics forces configuration
     */
    updatePhysicsForces(forces: PhysicsForces): void {
        this.physicsForces = forces;
        // No need to recalculate thermal states - physics forces don't affect temperature
    }

    /**
     * Update stellar properties
     */
    updateStellarProperties(properties: StellarProperties): void {
        this.stellarProperties = properties;
        this.stellarMass = properties.mass * SOLAR_MASS;

        // Recalculate thermal states for all collectors with new stellar properties
        this.initializeCollectorStates();
    }

    /**
     * Get the current physics strategy
     */
    getPhysicsStrategy(): FormationPhysicsStrategy {
        return this.physicsStrategy;
    }

    /**
     * Update formation type and physics strategy
     */
    updateFormation(formation: string): void {
        this.formation = formation;
        this.physicsStrategy = getFormationPhysicsStrategy(formation);
    }
}

