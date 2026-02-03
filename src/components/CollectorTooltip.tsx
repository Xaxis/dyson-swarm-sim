"use client";

import { SwarmCollector } from "@/lib/types";

interface CollectorTooltipProps {
    collector: SwarmCollector | null;
    position: { x: number; y: number };
}

/**
 * Floating tooltip that follows cursor when hovering over a collector
 * Shows quick preview of collector data
 */
export function CollectorTooltip({ collector, position }: CollectorTooltipProps) {
    if (!collector) return null;

    return (
        <div
            className="fixed pointer-events-none z-50 animate-fade-in"
            style={{
                left: `${position.x + 20}px`,
                top: `${position.y + 20}px`,
            }}
        >
            <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-lg shadow-2xl p-3 min-w-[200px]">
                <div className="text-white font-semibold text-sm mb-2">{collector.id}</div>
                <div className="space-y-1 text-xs">
                    <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Type:</span>
                        <span className={`font-semibold ${
                            collector.type === 'photovoltaic' ? 'text-blue-400' :
                            collector.type === 'thermal' ? 'text-red-400' :
                            collector.type === 'hybrid' ? 'text-purple-400' :
                            'text-amber-400'
                        }`}>
                            {collector.type}
                        </span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Power:</span>
                        <span className="text-white font-mono">{(collector.powerOutput / 1e6).toFixed(1)} MW</span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Temp:</span>
                        <span className="text-white font-mono">{collector.temperature.toFixed(0)} K</span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Efficiency:</span>
                        <span className="text-white font-mono">{(collector.efficiency * 100).toFixed(1)}%</span>
                    </div>
                </div>
                <div className="text-slate-500 text-xs mt-2 pt-2 border-t border-slate-700">
                    Click for details
                </div>
            </div>
        </div>
    );
}

