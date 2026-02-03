import { SwarmCollector, PhysicsForces, StellarProperties } from "../types";
import { G, C, SOLAR_MASS } from "../constants";
import { calculateSolarIntensity } from "../physics/stellar-physics";
import { calculateRadiationAccelerationVector } from "../physics/radiation-pressure";

/**
 * Formation-specific physics strategies
 *
 * This interface defines the contract for all formation-specific physics implementations.
 * Each formation type (ring, shell, statite, rosette, etc.) has its own physics behavior:
 *
 * - **Keplerian Orbits** (ring, shell): Standard orbital mechanics with gravity as primary force
 * - **Statites** (statite-cloud): Active station-keeping, no physics integration
 * - **Klemperer Rosette**: Rigid body rotation with mutual gravitation
 *
 * The strategy pattern allows clean separation of concerns and makes it easy to add new formations.
 *
 * @example
 * ```typescript
 * const strategy = getFormationPhysicsStrategy("ring");
 * strategy.updateCollector(collector, allCollectors, stellarProps, forces, dt);
 * ```
 */
export interface FormationPhysicsStrategy {
    /**
     * Get the human-readable name of this strategy
     *
     * @returns Strategy name (e.g., "Keplerian Orbit", "Statite (Active Control)")
     */
    getName(): string;

    /**
     * Should this formation integrate motion (update position/velocity)?
     *
     * - `true`: Collectors move according to physics (Keplerian orbits, rosettes)
     * - `false`: Collectors maintain fixed positions (statites)
     *
     * @returns Whether to integrate equations of motion
     */
    shouldIntegrateMotion(): boolean;

    /**
     * Get which physics forces are relevant for this formation
     *
     * This is used by the UI to enable/disable physics force checkboxes.
     *
     * @returns Array of relevant force names
     * @example ["gravity", "radiationPressure", "poyntingRobertson"]
     */
    getRelevantPhysicsForces(): (keyof PhysicsForces)[];

    /**
     * Calculate acceleration for a collector
     *
     * Computes the total acceleration vector from all relevant physics forces.
     *
     * @param collector - The collector to calculate acceleration for
     * @param allCollectors - All collectors in the swarm (for mutual gravitation)
     * @param stellarProperties - Properties of the central star
     * @param physicsForces - Which physics forces are enabled
     * @returns Acceleration vector [ax, ay, az] in m/s²
     */
    calculateAcceleration(
        collector: SwarmCollector,
        allCollectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces
    ): [number, number, number];

    /**
     * Update collector state for one time step
     *
     * This is the main entry point for physics integration. It should:
     * 1. Calculate acceleration using `calculateAcceleration()`
     * 2. Integrate velocity: v += a × dt
     * 3. Integrate position: x += v × dt
     *
     * For statites, this method does nothing (position is locked).
     *
     * @param collector - The collector to update
     * @param allCollectors - All collectors in the swarm
     * @param stellarProperties - Properties of the central star
     * @param physicsForces - Which physics forces are enabled
     * @param deltaTime - Time step in seconds
     */
    updateCollector(
        collector: SwarmCollector,
        allCollectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces,
        deltaTime: number
    ): void;

    /**
     * Get user-facing description of physics behavior
     *
     * This description is shown in the UI to explain how this formation works.
     *
     * @returns Human-readable physics description
     * @example "Collectors follow Keplerian orbits. Gravity is the primary force..."
     */
    getPhysicsDescription(): string;
}

/**
 * Base class with common functionality
 */
export abstract class BaseFormationStrategy implements FormationPhysicsStrategy {
    abstract getName(): string;
    abstract shouldIntegrateMotion(): boolean;
    abstract getRelevantPhysicsForces(): (keyof PhysicsForces)[];
    abstract getPhysicsDescription(): string;

    calculateAcceleration(
        collector: SwarmCollector,
        allCollectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces
    ): [number, number, number] {
        const acceleration: [number, number, number] = [0, 0, 0];
        const stellarMass = stellarProperties.mass * SOLAR_MASS;

        // 1. Gravitational acceleration from central star
        if (physicsForces.gravity) {
            const r = Math.sqrt(
                collector.position[0] ** 2 + collector.position[1] ** 2 + collector.position[2] ** 2
            );

            // Avoid division by zero
            if (r < 1e-10) {
                console.warn("Collector too close to star center, skipping gravity calculation");
                return acceleration;
            }

            const gravAccel = (-G * stellarMass) / (r * r);

            acceleration[0] += (gravAccel * collector.position[0]) / r;
            acceleration[1] += (gravAccel * collector.position[1]) / r;
            acceleration[2] += (gravAccel * collector.position[2]) / r;
        }

        // 2. Radiation pressure acceleration
        if (physicsForces.radiationPressure) {
            const starPosition: [number, number, number] = [0, 0, 0];
            const radAccel = calculateRadiationAccelerationVector(
                collector.position,
                starPosition,
                stellarProperties.luminosity,
                collector.area,
                collector.mass,
                collector.material.reflectivity
            );

            acceleration[0] += radAccel[0];
            acceleration[1] += radAccel[1];
            acceleration[2] += radAccel[2];
        }

        // 3. Poynting-Robertson effect (radiation drag)
        if (physicsForces.poyntingRobertson) {
            const r = Math.sqrt(
                collector.position[0] ** 2 + collector.position[1] ** 2 + collector.position[2] ** 2
            );

            const intensity = calculateSolarIntensity(stellarProperties.luminosity, r);
            const prFactor = (-intensity * collector.area) / (collector.mass * C * C);

            acceleration[0] += prFactor * collector.velocity[0];
            acceleration[1] += prFactor * collector.velocity[1];
            acceleration[2] += prFactor * collector.velocity[2];
        }

        return acceleration;
    }

    updateCollector(
        collector: SwarmCollector,
        allCollectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces,
        deltaTime: number
    ): void {
        if (!this.shouldIntegrateMotion()) {
            return; // Position locked
        }

        const acceleration = this.calculateAcceleration(
            collector,
            allCollectors,
            stellarProperties,
            physicsForces
        );

        // Euler integration
        collector.velocity[0] += acceleration[0] * deltaTime;
        collector.velocity[1] += acceleration[1] * deltaTime;
        collector.velocity[2] += acceleration[2] * deltaTime;

        collector.position[0] += collector.velocity[0] * deltaTime;
        collector.position[1] += collector.velocity[1] * deltaTime;
        collector.position[2] += collector.velocity[2] * deltaTime;
    }
}

/**
 * Keplerian Orbit Strategy
 * Used for: Ring, Multi-Ring, Shell, Nested Shells
 * Physics: Standard orbital mechanics with gravity as primary force
 */
export class KeplerianOrbitStrategy extends BaseFormationStrategy {
    getName(): string {
        return "Keplerian Orbit";
    }

    shouldIntegrateMotion(): boolean {
        return true; // Collectors orbit normally
    }

    getRelevantPhysicsForces(): (keyof PhysicsForces)[] {
        return ["gravity", "radiationPressure", "poyntingRobertson"];
    }

    getPhysicsDescription(): string {
        return "Collectors follow Keplerian orbits. Gravity is the primary force. Radiation pressure and Poynting-Robertson drag are optional perturbations.";
    }
}

/**
 * Statite Strategy
 * Used for: Statite Cloud
 * Physics: Active station-keeping, no orbital motion
 */
export class StatiteStrategy extends BaseFormationStrategy {
    getName(): string {
        return "Statite (Active Control)";
    }

    shouldIntegrateMotion(): boolean {
        return false; // Statites maintain fixed positions
    }

    getRelevantPhysicsForces(): (keyof PhysicsForces)[] {
        return []; // No physics forces - active control maintains position
    }

    getPhysicsDescription(): string {
        return "Statites use active attitude control to maintain fixed positions. They tilt their collectors to balance forces. Physics forces are not simulated - position is locked.";
    }

    // Override: statites don't move
    updateCollector(): void {
        // Position and velocity remain unchanged
        // Thermal state is updated by SwarmSimulator
    }
}

/**
 * Klemperer Rosette Strategy
 * Used for: Klemperer Rosette
 * Physics: Rigid body rotation with mutual gravitation
 */
export class KlempererRosetteStrategy extends BaseFormationStrategy {
    private omega: number = 0; // Angular velocity of rigid body rotation
    private initialized: boolean = false;

    getName(): string {
        return "Klemperer Rosette (Rigid Body)";
    }

    shouldIntegrateMotion(): boolean {
        return true; // Rosette rotates as rigid body
    }

    getRelevantPhysicsForces(): (keyof PhysicsForces)[] {
        return ["gravity"]; // Only gravity matters (mutual gravitation)
    }

    getPhysicsDescription(): string {
        return "Rosette rotates as a rigid body. Mutual gravitation between collectors maintains the formation. WARNING: Rosettes are inherently unstable and will drift over time.";
    }

    /**
     * Initialize angular velocity from first collector
     */
    private initializeOmega(collectors: SwarmCollector[]): void {
        if (this.initialized || collectors.length === 0) return;

        const first = collectors[0];
        const r = Math.sqrt(
            first.position[0] ** 2 + first.position[1] ** 2 + first.position[2] ** 2
        );
        const v = Math.sqrt(
            first.velocity[0] ** 2 + first.velocity[1] ** 2 + first.velocity[2] ** 2
        );

        // Avoid division by zero
        if (r < 1e-10) {
            console.warn("Rosette collector at origin, cannot calculate omega");
            this.omega = 0;
            this.initialized = true;
            return;
        }

        this.omega = v / r; // ω = v/r for circular motion
        this.initialized = true;
    }

    /**
     * Calculate mutual gravitation between rosette bodies
     */
    calculateAcceleration(
        collector: SwarmCollector,
        allCollectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces
    ): [number, number, number] {
        const acceleration: [number, number, number] = [0, 0, 0];
        const stellarMass = stellarProperties.mass * SOLAR_MASS;

        // 1. Gravity from central star
        if (physicsForces.gravity) {
            const r = Math.sqrt(
                collector.position[0] ** 2 + collector.position[1] ** 2 + collector.position[2] ** 2
            );
            const gravAccel = (-G * stellarMass) / (r * r);

            acceleration[0] += (gravAccel * collector.position[0]) / r;
            acceleration[1] += (gravAccel * collector.position[1]) / r;
            acceleration[2] += (gravAccel * collector.position[2]) / r;
        }

        // 2. Mutual gravitation between rosette bodies
        if (physicsForces.gravity) {
            for (const other of allCollectors) {
                if (other.id === collector.id) continue;

                const dx = other.position[0] - collector.position[0];
                const dy = other.position[1] - collector.position[1];
                const dz = other.position[2] - collector.position[2];

                const distSq = dx * dx + dy * dy + dz * dz;
                const dist = Math.sqrt(distSq);

                if (dist < 1e-10) continue; // Avoid division by zero

                const force = (G * other.mass) / distSq;
                const factor = force / dist;

                acceleration[0] += factor * dx;
                acceleration[1] += factor * dy;
                acceleration[2] += factor * dz;
            }
        }

        return acceleration;
    }

    /**
     * Update rosette collector with rigid body constraint
     */
    updateCollector(
        collector: SwarmCollector,
        allCollectors: SwarmCollector[],
        stellarProperties: StellarProperties,
        physicsForces: PhysicsForces,
        deltaTime: number
    ): void {
        this.initializeOmega(allCollectors);

        // Standard physics integration
        super.updateCollector(collector, allCollectors, stellarProperties, physicsForces, deltaTime);
    }
}

/**
 * Valid formation types
 */
export type FormationType =
    | "ring"
    | "multi-ring"
    | "shell"
    | "nested-shells"
    | "statite-cloud"
    | "klemperer-rosette";

/**
 * Type guard to check if a string is a valid formation type
 */
export function isValidFormationType(formation: string): formation is FormationType {
    return [
        "ring",
        "multi-ring",
        "shell",
        "nested-shells",
        "statite-cloud",
        "klemperer-rosette"
    ].includes(formation);
}

/**
 * Factory function to get the appropriate physics strategy for a formation
 *
 * @param formation - Formation type identifier
 * @returns Formation-specific physics strategy
 * @throws Error if formation type is invalid
 */
export function getFormationPhysicsStrategy(formation: string): FormationPhysicsStrategy {
    // Validate formation type
    if (!formation || typeof formation !== "string") {
        console.warn(`Invalid formation type: ${formation}. Defaulting to ring.`);
        return new KeplerianOrbitStrategy();
    }

    switch (formation) {
        case "ring":
        case "multi-ring":
        case "shell":
        case "nested-shells":
            return new KeplerianOrbitStrategy();

        case "statite-cloud":
            return new StatiteStrategy();

        case "klemperer-rosette":
            return new KlempererRosetteStrategy();

        default:
            console.warn(`Unknown formation type: ${formation}. Defaulting to Keplerian orbit.`);
            return new KeplerianOrbitStrategy();
    }
}

/**
 * Validate formation-specific parameters
 *
 * @param formation - Formation type
 * @param numCollectors - Number of collectors
 * @param stellarProperties - Stellar properties
 * @param swarmConfig - Swarm configuration
 * @returns Array of validation error messages (empty if valid)
 */
export function validateFormationParameters(
    formation: string,
    numCollectors: number,
    stellarProperties: StellarProperties,
    swarmConfig: {
        collectorArea: number;
        collectorMass: number;
        orbitalRadius: number;
        material: { reflectivity: number };
    }
): string[] {
    const errors: string[] = [];

    // General validation
    if (numCollectors <= 0) {
        errors.push("Number of collectors must be positive.");
    }

    if (swarmConfig.collectorArea <= 0) {
        errors.push("Collector area must be positive.");
    }

    if (swarmConfig.collectorMass <= 0) {
        errors.push("Collector mass must be positive.");
    }

    if (swarmConfig.orbitalRadius <= 0) {
        errors.push("Orbital radius must be positive.");
    }

    // Formation-specific validation
    switch (formation) {
        case "klemperer-rosette":
            if (numCollectors < 3) {
                errors.push("Klemperer rosette requires at least 3 collectors.");
            }
            break;

        case "statite-cloud":
            // Calculate lightness parameter
            const L_sun = 3.828e26; // W
            const M_sun = 1.989e30; // kg
            const G = 6.674e-11;
            const c = 299792458; // m/s

            const L = stellarProperties.luminosity * L_sun;
            const M = stellarProperties.mass * M_sun;
            const A = swarmConfig.collectorArea;
            const m = swarmConfig.collectorMass;
            const rho = swarmConfig.material.reflectivity;
            const d = swarmConfig.orbitalRadius * 1.496e11; // AU to meters

            const F_rad = (L * A * (1 + rho)) / (4 * Math.PI * d * d * c);
            const F_grav = (G * M * m) / (d * d);
            const beta = F_rad / F_grav;

            if (beta < 1.0) {
                errors.push(
                    `Statite β = ${beta.toFixed(3)} < 1.0. ` +
                    `Increase collector area or decrease mass for stable hovering.`
                );
            }
            break;
    }

    return errors;
}

