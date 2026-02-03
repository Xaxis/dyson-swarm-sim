"use client";

import { useState } from "react";
import { Zap } from "lucide-react";
import { EnergyStatistics } from "@/lib/types";
import { MinimizablePanel } from "./ui/MinimizablePanel";

interface SwarmStatisticsProps {
    energyStats: EnergyStatistics;
    collectorCount: number;
}

export function SwarmStatistics({ energyStats, collectorCount }: SwarmStatisticsProps) {
    const [isMinimized, setIsMinimized] = useState(true);

    // Minimized view - compact but informative
    const minimizedView = (
        <div className="p-3 flex items-center gap-3">
            <Zap size={18} className="text-yellow-500 flex-shrink-0" />
            <div className="flex items-center gap-3 flex-1">
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400">Power</span>
                    <span className="text-sm font-bold text-yellow-400">
                        {(energyStats.totalPowerCollected / 1e12).toFixed(1)} TW
                    </span>
                </div>
                <div className="h-8 w-px bg-slate-700" />
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400">Efficiency</span>
                    <span className="text-sm font-mono font-semibold text-white">{(energyStats.averageEfficiency * 100).toFixed(1)}%</span>
                </div>
                <div className="h-8 w-px bg-slate-700" />
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400">Temp</span>
                    <span className="text-sm font-bold text-white">{energyStats.averageTemperature.toFixed(0)} K</span>
                </div>
            </div>
        </div>
    );

    return (
        <MinimizablePanel
            title="Energy Statistics"
            icon={Zap}
            isMinimized={isMinimized}
            onToggleMinimize={() => setIsMinimized(!isMinimized)}
            position="bottom-left"
            fullHeight={false}
            minimizedContent={minimizedView}
        >
            <div className="p-6 w-96">
                {/* Power Output Bar */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-300 text-sm">Total Power Output</span>
                        <span className="text-white font-mono font-semibold">{(energyStats.totalPowerCollected / 1e12).toFixed(2)} TW</span>
                    </div>

                    <div className="relative h-8 bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
                        {/* Gradient background */}
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-900/30 via-yellow-600/30 to-yellow-400/30" />

                        {/* Animated fill */}
                        <div
                            className="absolute inset-y-0 left-0 transition-all duration-500 ease-out bg-gradient-to-r from-yellow-600 to-yellow-400"
                            style={{
                                width: `${Math.min((energyStats.totalPowerCollected / 1e15) * 100, 100)}%`,
                                boxShadow: "0 0 20px rgba(250, 204, 21, 0.5)",
                            }}
                        />
                    </div>
                </div>

                {/* Efficiency Badge */}
                <div
                    className="mb-4 p-3 rounded-lg border-2 transition-all duration-500"
                    style={{
                        backgroundColor: "rgba(34, 197, 94, 0.1)",
                        borderColor: "rgb(34, 197, 94)",
                    }}
                >
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-300">AVERAGE EFFICIENCY</span>
                        <span className="text-lg font-bold text-green-500">
                            {(energyStats.averageEfficiency * 100).toFixed(2)}%
                        </span>
                    </div>
                    <p className="text-xs text-slate-300">Energy conversion efficiency across all collectors</p>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400 mb-1">Collectors</div>
                        <div className="text-2xl font-bold text-white">{collectorCount.toLocaleString()}</div>
                        <div className="text-xs text-slate-500">active units</div>
                    </div>

                    <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400 mb-1">Coverage</div>
                        <div className="text-2xl font-bold text-white">{energyStats.coveragePercentage.toFixed(4)}</div>
                        <div className="text-xs text-slate-500">% of sphere</div>
                    </div>

                    <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400 mb-1">Avg Temperature</div>
                        <div className="text-2xl font-bold text-white">{energyStats.averageTemperature.toFixed(0)}</div>
                        <div className="text-xs text-slate-500">Kelvin</div>
                    </div>

                    <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400 mb-1">IR Luminosity</div>
                        <div className="text-2xl font-bold text-white">{(energyStats.infraredLuminosity / 1e12).toFixed(2)}</div>
                        <div className="text-xs text-slate-500">TW</div>
                    </div>
                </div>
            </div>
        </MinimizablePanel>
    );
}

