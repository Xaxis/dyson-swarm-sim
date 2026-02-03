"use client";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Info } from "lucide-react";
import { useSimulation } from "@/hooks/useSimulation";
import { DysonSwarmScene } from "./scene/DysonSwarmScene";
import { SwarmControls } from "./SwarmControls";
import { SwarmInfoPanel } from "./SwarmInfoPanel";
import { SwarmStatistics } from "./SwarmStatistics";
import { CollectorDetailPanel } from "./CollectorDetailPanel";
import { CollectorTooltip } from "./CollectorTooltip";
import { AboutModal } from "./AboutModal";
import { StellarEvolutionAlert } from "./StellarEvolutionAlert";
import { IconButton } from "./ui/IconButton";
import { SwarmCollector } from "@/lib/types";
import { EARTH, MARS, JUPITER } from "@/lib/constants";

export default function DysonSwarmSimulator() {
    const {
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
        swarmSimulator,
        togglePlayPause,
        resetSimulation,
        updateConfig,
        updateStellarProperties,
        updatePhysicsForces,
        updateSwarmConfig,
        initializeSwarm,
        toggleSwarm,
    } = useSimulation();

    // Get formation physics data
    const formationName = swarmSimulator?.getPhysicsStrategy().getName() || "Not initialized";
    const relevantForces = swarmSimulator?.getPhysicsStrategy().getRelevantPhysicsForces() || [];

    // UI state
    const [showHeatMap, setShowHeatMap] = useState(false);
    const [showOrbits, setShowOrbits] = useState(false);
    const [showLabels, setShowLabels] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);

    // Collector selection state
    const [selectedCollector, setSelectedCollector] = useState<SwarmCollector | null>(null);
    const [hoveredCollector, setHoveredCollector] = useState<SwarmCollector | null>(null);
    const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

    // Celestial bodies for visualization
    const bodies = [EARTH, MARS, JUPITER];

    // Handle collector hover
    const handleCollectorHover = (collector: SwarmCollector | null, mousePos: { x: number; y: number }) => {
        setHoveredCollector(collector);
        setTooltipPosition(mousePos);
    };

    // Handle collector click
    const handleCollectorClick = (collector: SwarmCollector | null) => {
        setSelectedCollector(collector);
    };

    // Handle ESC key to deselect
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedCollector(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="relative w-full h-screen bg-black overflow-hidden">
            {/* 3D Scene */}
            <div className="absolute inset-0">
                <DysonSwarmScene
                    stellarProperties={stellarProperties}
                    stellarEvolution={stellarEvolution}
                    swarmCollectors={swarmCollectors}
                    showSwarm={true}
                    showHeatMap={showHeatMap}
                    bodyStates={bodyStates}
                    bodies={bodies}
                    showOrbits={showOrbits}
                    showLabels={showLabels}
                    onCollectorHover={handleCollectorHover}
                    onCollectorClick={handleCollectorClick}
                    selectedCollectorId={selectedCollector?.id || null}
                />
            </div>

            {/* Stellar Evolution Alert - Critical warnings for supernovae, black holes, etc */}
            <StellarEvolutionAlert evolutionState={stellarEvolution} />

            {/* Collector Tooltip - Follows cursor on hover */}
            <CollectorTooltip
                collector={hoveredCollector}
                position={tooltipPosition}
            />

            {/* Collector Detail Panel - Slides in from right when selected */}
            <CollectorDetailPanel
                collector={selectedCollector}
                onClose={() => setSelectedCollector(null)}
            />

            {/* Bottom Center - Play Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                <button
                    onClick={togglePlayPause}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                    <span>{isPlaying ? "Pause" : "Play"}</span>
                </button>
                <button
                    onClick={resetSimulation}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                >
                    <RotateCcw size={18} />
                    <span>Reset</span>
                </button>
            </div>

            {/* Top Left - Info Button and Swarm Info Panel */}
            <div className="absolute top-4 left-4 flex items-start gap-2 z-10">
                <IconButton icon={Info} onClick={() => setShowAboutModal(true)} variant="secondary" />
            </div>

            <div className="absolute top-4 left-[4.5rem] z-10">
                <SwarmInfoPanel
                    collectorCount={swarmCollectors.length}
                    swarmConfig={swarmConfig}
                    stellarProperties={stellarProperties}
                    energyStats={energyStats}
                    swarmCollectors={swarmCollectors}
                    physicsForces={physicsForces}
                    formationName={formationName}
                    relevantForces={relevantForces}
                />
            </div>

            {/* Swarm Controls Panel - Top Right */}
            <SwarmControls
                swarmConfig={swarmConfig}
                stellarProperties={stellarProperties}
                physicsForces={physicsForces}
                showHeatMap={showHeatMap}
                onSwarmConfigChange={updateSwarmConfig}
                onStellarPropertiesChange={updateStellarProperties}
                onPhysicsForcesChange={updatePhysicsForces}
                onInitializeSwarm={initializeSwarm}
                onToggleHeatMap={() => setShowHeatMap(!showHeatMap)}
            />

            {/* Bottom Left - Swarm Statistics */}
            <SwarmStatistics
                energyStats={energyStats}
                collectorCount={swarmCollectors.length}
            />

            {/* About Modal */}
            {showAboutModal && <AboutModal onClose={() => setShowAboutModal(false)} />}
        </div>
    );
}

