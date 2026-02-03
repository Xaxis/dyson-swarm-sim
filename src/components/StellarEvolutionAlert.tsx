"use client";

import { StellarEvolutionState } from "@/lib/physics/stellar-evolution";
import { AlertTriangle, Skull, Zap } from "lucide-react";

interface StellarEvolutionAlertProps {
    evolutionState: StellarEvolutionState;
}

/**
 * Alert component for critical stellar events
 * Shows warnings for supernovae, black holes, instabilities
 */
export function StellarEvolutionAlert({ evolutionState }: StellarEvolutionAlertProps) {
    if (!evolutionState.criticalMessage && !evolutionState.warningMessage) {
        return null;
    }

    const isCritical = evolutionState.state === "black-hole-stellar" ||
                       evolutionState.state === "black-hole-intermediate" ||
                       evolutionState.state === "black-hole-supermassive" ||
                       evolutionState.state === "nova-explosion" ||
                       evolutionState.state === "supernova-explosion" ||
                       evolutionState.state === "unstable";

    return (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-2xl">
            {/* Critical Alert */}
            {evolutionState.criticalMessage && (
                <div className={`
                    px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md border-2
                    ${isCritical 
                        ? 'bg-red-900/95 border-red-500 animate-pulse' 
                        : 'bg-blue-900/95 border-blue-500'
                    }
                `}>
                    <div className="flex items-start gap-3">
                        {(evolutionState.state === "black-hole-stellar" ||
                          evolutionState.state === "black-hole-intermediate" ||
                          evolutionState.state === "black-hole-supermassive") && (
                            <Skull className="text-red-400 flex-shrink-0 mt-1" size={24} />
                        )}
                        {evolutionState.state === "unstable" && (
                            <Zap className="text-yellow-400 flex-shrink-0 mt-1" size={24} />
                        )}
                        {evolutionState.state === "neutron-star" && (
                            <div className="text-blue-400 flex-shrink-0 mt-1 text-2xl">⭐</div>
                        )}
                        {(evolutionState.state === "nova-explosion" || evolutionState.state === "supernova-explosion") && (
                            <Zap className="text-orange-400 flex-shrink-0 mt-1" size={24} />
                        )}

                        <div className="flex-1">
                            <h3 className="text-white font-bold text-lg mb-1">
                                {(evolutionState.state === "black-hole-stellar" ||
                                  evolutionState.state === "black-hole-intermediate" ||
                                  evolutionState.state === "black-hole-supermassive") && "BLACK HOLE FORMED"}
                                {evolutionState.state === "neutron-star" && "NEUTRON STAR"}
                                {evolutionState.state === "unstable" && "STELLAR INSTABILITY"}
                                {evolutionState.state === "nova-explosion" && "NOVA EXPLOSION"}
                                {evolutionState.state === "supernova-explosion" && "SUPERNOVA"}
                            </h3>
                            <p className="text-white text-sm font-mono">
                                {evolutionState.criticalMessage}
                            </p>
                            
                            {evolutionState.schwarzschildRadius && (
                                <div className="mt-2 text-slate-300 text-xs">
                                    <p>Event Horizon: {evolutionState.schwarzschildRadius.toFixed(6)} AU</p>
                                    <p className="text-red-300 mt-1">
                                        ⚠️ WARNING: Dyson swarm will be destroyed if within event horizon!
                                    </p>
                                </div>
                            )}
                            
                            {evolutionState.timeToCollapse && (
                                <div className="mt-2 text-yellow-300 text-xs font-bold">
                                    ⏱️ Time to supernova: {evolutionState.timeToCollapse.toFixed(0)} seconds
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Warning Message */}
            {evolutionState.warningMessage && !evolutionState.criticalMessage && (
                <div className="px-6 py-3 rounded-xl shadow-xl backdrop-blur-md border bg-yellow-900/90 border-yellow-600">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="text-yellow-400 flex-shrink-0" size={20} />
                        <p className="text-yellow-100 text-sm">
                            {evolutionState.warningMessage}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

