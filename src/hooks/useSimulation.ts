import { useState, useEffect, useRef, useCallback } from "react";
import {
    BodyState,
    SimulationConfig,
    StellarProperties,
    PhysicsForces,
    SwarmCollector,
    SwarmConfiguration,
    EnergyStatistics,
} from "@/lib/types";
import { NBodySimulator } from "@/lib/physics/nbody-simulator";
import { BODIES, SUN } from "@/lib/constants";
import { calculateOrbitalState } from "@/lib/physics/orbital-mechanics";
import { createStellarPropertiesFromMass } from "@/lib/physics/stellar-physics";
import { generateSwarmFormation, SwarmSimulator } from "@/lib/swarm";
import { SILICON } from "@/lib/materials";
import { calculateStellarEvolution, StellarEvolutionState } from "@/lib/physics/stellar-evolution";

/**
 * Custom hook for managing simulation state
 */
export function useSimulation() {
    // Simulation state
    const [isPlaying, setIsPlaying] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [bodyStates, setBodyStates] = useState<BodyState[]>([]);

    // Configuration
    const [config, setConfig] = useState<SimulationConfig>({
        timeScale: 10,
        timeStep: 3600,
        integrationMethod: "rk4",
        enablePerturbations: true,
    });

    // Stellar properties (default to Sun)
    const [stellarProperties, setStellarProperties] = useState<StellarProperties>(() => {
        const props = createStellarPropertiesFromMass(1.0);
        return props;
    });

    // Physics forces configuration
    const [physicsForces, setPhysicsForces] = useState<PhysicsForces>({
        gravity: true,
        radiationPressure: false,
        poyntingRobertson: false,
        solarWind: false,
        yarkovsky: false,
        planetaryPerturbations: true,
    });

    // Swarm configuration
    const [swarmConfig, setSwarmConfig] = useState<SwarmConfiguration>({
        formation: "ring",
        numCollectors: 1000,
        orbitalRadius: 1.0, // AU
        orbitalRadiusRange: [0.8, 1.2],
        inclinationRange: [-10, 10], // Spread above and below ecliptic
        collectorType: "photovoltaic",
        collectorArea: 100, // m²
        collectorMass: 1000, // kg
        material: SILICON,
    });

    // Swarm state
    const [swarmCollectors, setSwarmCollectors] = useState<SwarmCollector[]>([]);
    const [energyStats, setEnergyStats] = useState<EnergyStatistics>({
        totalPowerCollected: 0,
        averageEfficiency: 0,
        coveragePercentage: 0,
        luminosityReduction: 0,
        infraredLuminosity: 0,
        averageTemperature: 0,
    });
    const [showSwarm, setShowSwarm] = useState(false);

    // Stellar evolution state - calculate on initial load
    const [stellarEvolution, setStellarEvolution] = useState<StellarEvolutionState>(() => {
        const props = createStellarPropertiesFromMass(1.0);
        return calculateStellarEvolution(props);
    });

    // Refs
    const simulatorRef = useRef<NBodySimulator | null>(null);
    const swarmSimulatorRef = useRef<SwarmSimulator | null>(null);
    const startTimeRef = useRef(new Date());
    const simulationTimeRef = useRef(0);

    /**
     * Initialize simulation with current bodies
     */
    const initializeSimulation = useCallback(() => {
        const initialStates: BodyState[] = BODIES.map((body) => {
            if (!body.orbitalElements) {
                return { position: [0, 0, 0], velocity: [0, 0, 0] };
            }

            // If this body has a parent (e.g., Moon orbits Earth), calculate relative to parent
            if (body.parentBodyIndex !== undefined) {
                const parentBody = BODIES[body.parentBodyIndex];
                const parentState = calculateOrbitalState(parentBody.orbitalElements!, SUN.mass, 0);
                return calculateOrbitalState(body.orbitalElements, parentBody.mass, 0, parentState);
            }

            return calculateOrbitalState(body.orbitalElements, SUN.mass, 0);
        });

        simulatorRef.current = new NBodySimulator(BODIES, initialStates, config.integrationMethod);
        setBodyStates(initialStates);
    }, [config.integrationMethod]);

    /**
     * Reset simulation to initial state
     */
    const resetSimulation = useCallback(() => {
        simulationTimeRef.current = 0;
        startTimeRef.current = new Date();
        setCurrentTime(new Date());
        initializeSimulation();
    }, [initializeSimulation]);

    /**
     * Toggle play/pause
     */
    const togglePlayPause = useCallback(() => {
        setIsPlaying((prev) => !prev);
    }, []);

    /**
     * Update configuration
     */
    const updateConfig = useCallback((newConfig: Partial<SimulationConfig>) => {
        setConfig((prev) => ({ ...prev, ...newConfig }));
    }, []);

    /**
     * Update stellar properties
     */
    const updateStellarProperties = useCallback((newProperties: Partial<StellarProperties>) => {
        setStellarProperties((prev) => {
            const updated = { ...prev, ...newProperties };

            // Calculate stellar evolution state - but only update if state actually changed
            const evolutionState = calculateStellarEvolution(updated);
            setStellarEvolution((prevEvolution) => {
                // Only update if the state actually changed (not just the object reference)
                if (prevEvolution.state !== evolutionState.state) {
                    return evolutionState;
                }
                // Keep the same object reference to prevent re-renders
                return prevEvolution;
            });

            // Update swarm simulator if it exists
            if (swarmSimulatorRef.current) {
                swarmSimulatorRef.current.updateStellarProperties(updated);

                // Recalculate energy statistics with new stellar properties
                const updatedStats = swarmSimulatorRef.current.calculateEnergyStatistics();
                setEnergyStats(updatedStats);
            }

            return updated;
        });
    }, []);

    /**
     * Update physics forces
     */
    const updatePhysicsForces = useCallback(
        (newForces: Partial<PhysicsForces>) => {
            setPhysicsForces((prev) => {
                const updated = { ...prev, ...newForces };

                // Update swarm simulator with new physics forces
                if (swarmSimulatorRef.current) {
                    swarmSimulatorRef.current.updatePhysicsForces(updated);

                    // Recalculate energy statistics with new physics forces
                    const updatedStats = swarmSimulatorRef.current.calculateEnergyStatistics();
                    setEnergyStats(updatedStats);
                }

                return updated;
            });
        },
        []
    );

    /**
     * Update swarm configuration
     */
    const updateSwarmConfig = useCallback((newConfig: Partial<SwarmConfiguration>) => {
        setSwarmConfig((prev) => {
            const updated = { ...prev, ...newConfig };
            return updated;
        });
    }, []);

    /**
     * Initialize swarm
     */
    const initializeSwarm = useCallback(() => {
        // Use refs to get the latest values, avoiding stale closures
        setSwarmConfig((currentConfig) => {
            setStellarProperties((currentStellar) => {
                setPhysicsForces((currentForces) => {
                    const collectors = generateSwarmFormation(currentConfig);
                    setSwarmCollectors(collectors);

                    // Create swarm simulator with formation-specific physics
                    swarmSimulatorRef.current = new SwarmSimulator(
                        collectors,
                        currentStellar,
                        currentForces,
                        currentConfig.formation
                    );

                    // Calculate initial energy statistics
                    const initialStats = swarmSimulatorRef.current.calculateEnergyStatistics();
                    setEnergyStats(initialStats);

                    setShowSwarm(true);

                    return currentForces;
                });
                return currentStellar;
            });
            return currentConfig;
        });
    }, []);

    /**
     * Toggle swarm visibility
     */
    const toggleSwarm = useCallback(() => {
        if (!showSwarm && swarmCollectors.length === 0) {
            initializeSwarm();
        } else {
            setShowSwarm((prev) => !prev);
        }
    }, [showSwarm, swarmCollectors.length, initializeSwarm]);

    // Initialize simulation on mount and when integration method changes
    useEffect(() => {
        initializeSimulation();
    }, [initializeSimulation]);

    // Initialize swarm on mount
    useEffect(() => {
        if (swarmCollectors.length === 0) {
            initializeSwarm();
        }
    }, []); // Only run once on mount

    // Animation loop
    useEffect(() => {
        if (!isPlaying || !simulatorRef.current) return;

        let animationId: number;
        let lastTime = performance.now();

        const animate = (currentAnimationTime: number) => {
            const deltaTime = (currentAnimationTime - lastTime) / 1000;
            lastTime = currentAnimationTime;

            // Step simulation
            if (config.enablePerturbations && physicsForces.gravity) {
                simulatorRef.current!.step(config.timeStep);
            } else {
                // Simple 2-body mechanics
                const newStates: BodyState[] = BODIES.map((body) => {
                    if (!body.orbitalElements) {
                        return { position: [0, 0, 0], velocity: [0, 0, 0] };
                    }

                    if (body.parentBodyIndex !== undefined) {
                        const parentBody = BODIES[body.parentBodyIndex];
                        const parentState = calculateOrbitalState(
                            parentBody.orbitalElements!,
                            SUN.mass,
                            simulationTimeRef.current
                        );
                        return calculateOrbitalState(
                            body.orbitalElements,
                            parentBody.mass,
                            simulationTimeRef.current,
                            parentState
                        );
                    }

                    return calculateOrbitalState(body.orbitalElements, SUN.mass, simulationTimeRef.current);
                });
                simulatorRef.current!.resetStates(newStates);
            }

            simulationTimeRef.current += config.timeStep;

            // Update states
            const states = simulatorRef.current!.getStates();
            setBodyStates(states);

            // Update swarm if active
            if (showSwarm && swarmSimulatorRef.current) {
                swarmSimulatorRef.current.step(config.timeStep);
                const updatedCollectors = swarmSimulatorRef.current.getCollectors();
                setSwarmCollectors([...updatedCollectors]); // Create new array to trigger re-render

                // Update energy statistics
                const stats = swarmSimulatorRef.current.calculateEnergyStatistics();
                setEnergyStats(stats);
            }

            // Stellar evolution - check for automatic collapse
            if (stellarEvolution.state === "supernova-explosion" && stellarEvolution.timeToCollapse !== undefined) {
                // After supernova animation, collapse to remnant
                const timeElapsed = simulationTimeRef.current;
                if (timeElapsed > stellarEvolution.timeToCollapse) {
                    setStellarProperties((prev) => {
                        const mass = prev.mass;
                        let newProps: Partial<StellarProperties>;

                        if (mass >= 25) {
                            // Collapse to black hole
                            newProps = {
                                ...prev,
                                radius: 0.00001, // Tiny radius triggers black hole
                            };
                        } else if (mass >= 8) {
                            // Collapse to neutron star
                            newProps = {
                                ...prev,
                                radius: 0.000005, // ~10km neutron star
                                mass: Math.min(mass, 2.5), // Can't exceed TOV limit
                            };
                        } else {
                            newProps = prev;
                        }

                        const updated = { ...prev, ...newProps };
                        const evolutionState = calculateStellarEvolution(updated);
                        setStellarEvolution(evolutionState);

                        return updated;
                    });
                }
            }

            // Update time
            const newTime = new Date(startTimeRef.current.getTime() + simulationTimeRef.current * 1000);
            setCurrentTime(newTime);

            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);

        return () => {
            if (animationId) {
                cancelAnimationFrame(animationId);
            }
        };
    }, [isPlaying, config, physicsForces.gravity, showSwarm, stellarEvolution]);

    return {
        // State
        isPlaying,
        currentTime,
        bodyStates,
        config,
        stellarProperties,
        stellarEvolution,
        physicsForces,
        swarmConfig,
        swarmCollectors,
        energyStats,
        showSwarm,
        swarmSimulator: swarmSimulatorRef.current,

        // Actions
        togglePlayPause,
        resetSimulation,
        updateConfig,
        updateStellarProperties,
        updatePhysicsForces,
        updateSwarmConfig,
        initializeSwarm,
        toggleSwarm,
    };
}

