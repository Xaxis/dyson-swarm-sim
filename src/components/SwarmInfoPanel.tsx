"use client";

import { useState, useMemo } from "react";
import { Activity, Zap, Gauge, Thermometer, Target, Orbit, Box, Layers } from "lucide-react";
import { MinimizablePanel } from "./ui/MinimizablePanel";
import { EnergyStatistics, SwarmConfiguration, StellarProperties, SwarmCollector, PhysicsForces } from "@/lib/types";
import { calculateSwarmStatistics, getActivePhysicsForces } from "@/lib/swarm/swarm-statistics";

interface SwarmInfoPanelProps {
    collectorCount: number;
    swarmConfig: SwarmConfiguration;
    stellarProperties: StellarProperties;
    energyStats: EnergyStatistics;
    swarmCollectors: SwarmCollector[];
    physicsForces: PhysicsForces;
    formationName: string;
    relevantForces: string[];
}

export function SwarmInfoPanel({
    collectorCount,
    swarmConfig,
    stellarProperties,
    energyStats,
    swarmCollectors,
    physicsForces,
    formationName,
    relevantForces
}: SwarmInfoPanelProps) {
    const [isMinimized, setIsMinimized] = useState(true);

    // Calculate comprehensive statistics
    const stats = useMemo(() =>
        calculateSwarmStatistics(swarmCollectors),
        [swarmCollectors]
    );

    const activeForces = useMemo(() =>
        getActivePhysicsForces(physicsForces),
        [physicsForces]
    );

    // Minimized view - compact single-line display
    const minimizedView = (
        <div className="px-4 py-2 flex items-center gap-2">
            <Activity size={18} className="text-purple-500 flex-shrink-0" />
            <div className="flex items-center gap-2 text-xs whitespace-nowrap">
                <span className="text-white font-mono">{collectorCount.toLocaleString()} collectors</span>
                <span className="text-slate-600">|</span>
                <span className="text-white font-mono">{(stats.powerOutput.total).toFixed(2)} TW</span>
                <span className="text-slate-600">|</span>
                <span className="text-white font-mono">{stats.temperature.mean.toFixed(0)} K</span>
            </div>
        </div>
    );

    return (
        <MinimizablePanel
            title="Swarm Data"
            icon={Activity}
            isMinimized={isMinimized}
            onToggleMinimize={() => setIsMinimized(!isMinimized)}
            position="inline"
            fullHeight={false}
            minimizedContent={minimizedView}
        >
            <div className="p-6 w-[32rem] max-h-[calc(100vh-8rem)] overflow-y-auto">
                <div className="space-y-4">

                    {/* Formation Physics */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Orbit size={16} className="text-purple-400" />
                            <h4 className="text-purple-400 text-xs uppercase tracking-wide font-semibold">Formation Physics</h4>
                        </div>
                        <div className="space-y-2">
                            <div>
                                <div className="text-slate-400 text-xs">Formation Type</div>
                                <div className="text-white text-sm font-mono capitalize">{swarmConfig.formation.replace("-", " ")}</div>
                            </div>
                            <div>
                                <div className="text-slate-400 text-xs">Physics Strategy</div>
                                <div className="text-white text-sm font-mono">{formationName}</div>
                            </div>
                            <div>
                                <div className="text-slate-400 text-xs">Relevant Forces</div>
                                <div className="text-white text-sm font-mono">{relevantForces.join(", ")}</div>
                            </div>
                            <div>
                                <div className="text-slate-400 text-xs">Active Forces ({activeForces.length})</div>
                                <div className="text-white text-sm font-mono">{activeForces.length > 0 ? activeForces.join(", ") : "None"}</div>
                            </div>
                        </div>
                    </div>

                    {/* Collector Statistics */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Box size={16} className="text-cyan-400" />
                            <h4 className="text-cyan-400 text-xs uppercase tracking-wide font-semibold">Collector Statistics</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-slate-800/50 rounded p-2 border border-slate-700">
                                <div className="text-xs text-slate-400">Total Count</div>
                                <div className="text-lg font-bold text-white">{collectorCount.toLocaleString()}</div>
                            </div>
                            <div className="bg-slate-800/50 rounded p-2 border border-slate-700">
                                <div className="text-xs text-slate-400">Type</div>
                                <div className="text-lg font-bold text-white capitalize">{swarmConfig.collectorType}</div>
                            </div>
                        </div>
                        <div className="mt-2 space-y-1">
                            <div className="text-xs text-slate-400">Area: <span className="text-white font-mono">{swarmConfig.collectorArea.toFixed(0)} m²</span></div>
                            <div className="text-xs text-slate-400">Mass: <span className="text-white font-mono">{swarmConfig.collectorMass.toFixed(0)} kg</span></div>
                            <div className="text-xs text-slate-400">Material: <span className="text-white font-mono">{swarmConfig.material.name}</span></div>
                        </div>
                    </div>

                    {/* Real-time Dynamics */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Gauge size={16} className="text-green-400" />
                            <h4 className="text-green-400 text-xs uppercase tracking-wide font-semibold">Real-Time Dynamics</h4>
                        </div>
                        <div className="space-y-2">
                            {/* Position */}
                            <div>
                                <div className="text-slate-400 text-xs mb-1">Distance from Star (AU)</div>
                                <div className="grid grid-cols-4 gap-1 text-xs">
                                    <div>
                                        <div className="text-slate-500">Min</div>
                                        <div className="text-white font-mono">{stats.position.min.toFixed(3)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Mean</div>
                                        <div className="text-white font-mono">{stats.position.mean.toFixed(3)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Max</div>
                                        <div className="text-white font-mono">{stats.position.max.toFixed(3)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">σ</div>
                                        <div className="text-white font-mono">{stats.position.spread.toFixed(3)}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Velocity */}
                            <div>
                                <div className="text-slate-400 text-xs mb-1">Velocity (km/s)</div>
                                <div className="grid grid-cols-4 gap-1 text-xs">
                                    <div>
                                        <div className="text-slate-500">Min</div>
                                        <div className="text-white font-mono">{stats.velocity.min.toFixed(2)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Mean</div>
                                        <div className="text-white font-mono">{stats.velocity.mean.toFixed(2)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Max</div>
                                        <div className="text-white font-mono">{stats.velocity.max.toFixed(2)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">σ</div>
                                        <div className="text-white font-mono">{stats.velocity.spread.toFixed(2)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Temperature Distribution */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Thermometer size={16} className="text-orange-400" />
                            <h4 className="text-orange-400 text-xs uppercase tracking-wide font-semibold">Temperature Distribution</h4>
                        </div>
                        <div className="grid grid-cols-4 gap-1 text-xs">
                            <div>
                                <div className="text-slate-500">Min</div>
                                <div className="text-white font-mono">{stats.temperature.min.toFixed(0)} K</div>
                            </div>
                            <div>
                                <div className="text-slate-500">Mean</div>
                                <div className="text-white font-mono">{stats.temperature.mean.toFixed(0)} K</div>
                            </div>
                            <div>
                                <div className="text-slate-500">Max</div>
                                <div className="text-white font-mono">{stats.temperature.max.toFixed(0)} K</div>
                            </div>
                            <div>
                                <div className="text-slate-500">σ</div>
                                <div className="text-white font-mono">{stats.temperature.spread.toFixed(0)} K</div>
                            </div>
                        </div>
                    </div>

                    {/* Energy Production */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Zap size={16} className="text-yellow-400" />
                            <h4 className="text-yellow-400 text-xs uppercase tracking-wide font-semibold">Energy Production</h4>
                        </div>
                        <div className="space-y-2">
                            {/* Total Power */}
                            <div>
                                <div className="text-slate-400 text-xs">Total Power Output</div>
                                <div className="text-white text-lg font-bold">{stats.powerOutput.total.toFixed(2)} TW</div>
                                <div className="text-slate-400 text-xs">{(stats.powerOutput.total / 1000).toFixed(4)} PW</div>
                            </div>

                            {/* Power Distribution */}
                            <div>
                                <div className="text-slate-400 text-xs mb-1">Power per Collector (TW)</div>
                                <div className="grid grid-cols-3 gap-1 text-xs">
                                    <div>
                                        <div className="text-slate-500">Min</div>
                                        <div className="text-white font-mono">{stats.powerOutput.min.toFixed(4)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Mean</div>
                                        <div className="text-white font-mono">{stats.powerOutput.mean.toFixed(4)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Max</div>
                                        <div className="text-white font-mono">{stats.powerOutput.max.toFixed(4)}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Efficiency Distribution */}
                            <div>
                                <div className="text-slate-400 text-xs mb-1">Efficiency Distribution (%)</div>
                                <div className="grid grid-cols-4 gap-1 text-xs">
                                    <div>
                                        <div className="text-slate-500">Min</div>
                                        <div className="text-white font-mono">{(stats.efficiency.min * 100).toFixed(1)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Mean</div>
                                        <div className="text-white font-mono">{(stats.efficiency.mean * 100).toFixed(1)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">Max</div>
                                        <div className="text-white font-mono">{(stats.efficiency.max * 100).toFixed(1)}</div>
                                    </div>
                                    <div>
                                        <div className="text-slate-500">σ</div>
                                        <div className="text-white font-mono">{(stats.efficiency.spread * 100).toFixed(1)}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Energy Metrics */}
                            <div className="grid grid-cols-2 gap-2 mt-2">
                                <div className="bg-slate-800/50 rounded p-2 border border-slate-700">
                                    <div className="text-xs text-slate-400">Coverage</div>
                                    <div className="text-sm font-bold text-white">{energyStats.coveragePercentage.toFixed(6)}%</div>
                                </div>
                                <div className="bg-slate-800/50 rounded p-2 border border-slate-700">
                                    <div className="text-xs text-slate-400">IR Re-radiation</div>
                                    <div className="text-sm font-bold text-white">{(energyStats.infraredLuminosity / 1e12).toFixed(2)} TW</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Orbital Parameters */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Target size={16} className="text-blue-400" />
                            <h4 className="text-blue-400 text-xs uppercase tracking-wide font-semibold">Orbital Parameters</h4>
                        </div>
                        <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <div className="text-slate-400 text-xs">Mean Radius</div>
                                    <div className="text-white text-sm font-mono">{stats.orbital.meanRadius.toFixed(3)} AU</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs">Config Radius</div>
                                    <div className="text-white text-sm font-mono">{swarmConfig.orbitalRadius.toFixed(3)} AU</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <div className="text-slate-400 text-xs">Mean Eccentricity</div>
                                    <div className="text-white text-sm font-mono">{stats.orbital.eccentricityMean.toFixed(4)}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs">Inclination σ</div>
                                    <div className="text-white text-sm font-mono">{stats.orbital.inclinationSpread.toFixed(2)}°</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Formation Integrity */}
                    <div className="border-b border-slate-700 pb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <Layers size={16} className="text-indigo-400" />
                            <h4 className="text-indigo-400 text-xs uppercase tracking-wide font-semibold">Formation Integrity</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-slate-800/50 rounded p-2 border border-slate-700">
                                <div className="text-xs text-slate-400 mb-1">Cohesion</div>
                                <div className="text-2xl font-bold text-white">{(stats.formation.cohesion * 100).toFixed(1)}%</div>
                                <div className="text-xs text-slate-500">Spatial tightness</div>
                            </div>
                            <div className="bg-slate-800/50 rounded p-2 border border-slate-700">
                                <div className="text-xs text-slate-400 mb-1">Stability</div>
                                <div className="text-2xl font-bold text-white">{(stats.formation.stability * 100).toFixed(1)}%</div>
                                <div className="text-xs text-slate-500">Velocity consistency</div>
                            </div>
                        </div>
                    </div>

                    {/* Material Properties */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Box size={16} className="text-slate-400" />
                            <h4 className="text-slate-400 text-xs uppercase tracking-wide font-semibold">Material Properties</h4>
                        </div>
                        <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Material:</span>
                                <span className="text-white font-mono">{swarmConfig.material.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Reflectivity:</span>
                                <span className="text-white font-mono">{(swarmConfig.material.reflectivity * 100).toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Absorptivity:</span>
                                <span className="text-white font-mono">{(swarmConfig.material.absorptivity * 100).toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Emissivity:</span>
                                <span className="text-white font-mono">{(swarmConfig.material.emissivity * 100).toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Density:</span>
                                <span className="text-white font-mono">{swarmConfig.material.density.toFixed(0)} kg/m³</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MinimizablePanel>
    );
}

