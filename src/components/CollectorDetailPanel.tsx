"use client";

import { SwarmCollector } from "@/lib/types";
import { X, Zap, Thermometer, Gauge, Orbit, Box } from "lucide-react";
import { AU } from "@/lib/constants";

interface CollectorDetailPanelProps {
    collector: SwarmCollector | null;
    onClose: () => void;
}

/**
 * Detailed panel showing physics data for a selected collector
 * Slides in from right side with full collector information
 */
export function CollectorDetailPanel({ collector, onClose }: CollectorDetailPanelProps) {
    if (!collector) return null;

    const positionAU = collector.position.map(p => p / AU);
    const velocityKmS = collector.velocity.map(v => v / 1000);
    const distanceFromStar = Math.sqrt(
        positionAU[0] ** 2 + positionAU[1] ** 2 + positionAU[2] ** 2
    );

    return (
        <div className="absolute top-0 right-0 h-full w-96 bg-slate-900/98 backdrop-blur-md border-l border-slate-700 shadow-2xl z-50 overflow-y-auto animate-slide-in-right">
            {/* Header */}
            <div className="sticky top-0 bg-slate-800/95 backdrop-blur-sm border-b border-slate-700 p-4 flex items-center justify-between">
                <div>
                    <h2 className="text-white font-bold text-lg">Collector Details</h2>
                    <p className="text-slate-400 text-sm font-mono">{collector.id}</p>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                >
                    <X size={20} className="text-slate-400" />
                </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
                {/* Type Badge */}
                <div className="flex items-center gap-2">
                    <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        collector.type === 'photovoltaic' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' :
                        collector.type === 'thermal' ? 'bg-red-600/20 text-red-400 border border-red-500/30' :
                        collector.type === 'hybrid' ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' :
                        'bg-amber-600/20 text-amber-400 border border-amber-500/30'
                    }`}>
                        {collector.type.toUpperCase()}
                    </div>
                </div>

                {/* Energy Output */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                    <div className="flex items-center gap-2 mb-3">
                        <Zap size={18} className="text-yellow-400" />
                        <h3 className="text-white font-semibold">Energy Output</h3>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Power Output</span>
                            <span className="text-white font-mono">{(collector.powerOutput / 1e6).toFixed(2)} MW</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Efficiency</span>
                            <span className="text-white font-mono">{(collector.efficiency * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                            <div 
                                className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all"
                                style={{ width: `${collector.efficiency * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Thermal State */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                    <div className="flex items-center gap-2 mb-3">
                        <Thermometer size={18} className="text-orange-400" />
                        <h3 className="text-white font-semibold">Thermal State</h3>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Temperature</span>
                            <span className="text-white font-mono">{collector.temperature.toFixed(1)} K</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Material</span>
                            <span className="text-white capitalize">{collector.material.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Absorptivity</span>
                            <span className="text-white font-mono">{collector.material.absorptivity.toFixed(3)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Emissivity</span>
                            <span className="text-white font-mono">{collector.material.emissivity.toFixed(3)}</span>
                        </div>
                    </div>
                </div>

                {/* Orbital Parameters */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                    <div className="flex items-center gap-2 mb-3">
                        <Orbit size={18} className="text-cyan-400" />
                        <h3 className="text-white font-semibold">Orbital Parameters</h3>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Distance from Star</span>
                            <span className="text-white font-mono">{distanceFromStar.toFixed(3)} AU</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Semi-Major Axis</span>
                            <span className="text-white font-mono">{collector.orbitalElements?.semiMajorAxis.toFixed(3) ?? "N/A"} AU</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Inclination</span>
                            <span className="text-white font-mono">{collector.orbitalElements?.inclination.toFixed(2) ?? "N/A"}°</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Eccentricity</span>
                            <span className="text-white font-mono">{collector.orbitalElements?.eccentricity.toFixed(4) ?? "N/A"}</span>
                        </div>
                    </div>
                </div>

                {/* Position & Velocity */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                    <div className="flex items-center gap-2 mb-3">
                        <Gauge size={18} className="text-green-400" />
                        <h3 className="text-white font-semibold">State Vectors</h3>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <div className="text-slate-400 text-sm mb-1">Position (AU)</div>
                            <div className="font-mono text-white text-sm space-y-1">
                                <div>X: {positionAU[0].toFixed(6)}</div>
                                <div>Y: {positionAU[1].toFixed(6)}</div>
                                <div>Z: {positionAU[2].toFixed(6)}</div>
                            </div>
                        </div>
                        <div>
                            <div className="text-slate-400 text-sm mb-1">Velocity (km/s)</div>
                            <div className="font-mono text-white text-sm space-y-1">
                                <div>Vx: {velocityKmS[0].toFixed(3)}</div>
                                <div>Vy: {velocityKmS[1].toFixed(3)}</div>
                                <div>Vz: {velocityKmS[2].toFixed(3)}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Physical Properties */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                    <div className="flex items-center gap-2 mb-3">
                        <Box size={18} className="text-purple-400" />
                        <h3 className="text-white font-semibold">Physical Properties</h3>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Collector Area</span>
                            <span className="text-white font-mono">{collector.area.toFixed(0)} m²</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400 text-sm">Mass</span>
                            <span className="text-white font-mono">{collector.mass.toFixed(0)} kg</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

