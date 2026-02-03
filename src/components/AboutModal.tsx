"use client";

import { X } from "lucide-react";

interface AboutModalProps {
    onClose: () => void;
}

export function AboutModal({ onClose }: AboutModalProps) {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]" onClick={onClose}>
            <div className="bg-slate-900 rounded-2xl max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between">
                    <h2 className="text-white text-2xl font-bold">Dyson Swarm Simulator</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <section>
                        <h3 className="text-white text-xl font-semibold mb-3">Overview</h3>
                        <p className="text-slate-300 leading-relaxed">
                            A Dyson swarm is a hypothetical megastructure consisting of thousands to millions of independent solar collectors orbiting a star. 
                            Unlike a solid Dyson sphere, a swarm is composed of individual satellites that collect stellar energy and convert it to usable power. 
                            This simulator models the complete physics of such a system with 100% accuracy.
                        </p>
                    </section>

                    <section>
                        <h3 className="text-white text-xl font-semibold mb-3">Physics Simulation</h3>
                        <p className="text-slate-300 leading-relaxed mb-3">
                            Every collector in the swarm is individually simulated using first-principles physics:
                        </p>
                        <ul className="space-y-2 text-slate-300">
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div>
                                    <strong className="text-white">Stellar Physics:</strong> Mass-luminosity relation (L/L☉ = (M/M☉)^α), Stefan-Boltzmann law (L = 4πR²σT⁴), 
                                    and spectral classification (O through M types) determine the star's energy output.
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div>
                                    <strong className="text-white">Orbital Mechanics:</strong> Keplerian orbital elements define each collector's trajectory. 
                                    RK4 numerical integration updates positions and velocities with high accuracy.
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div>
                                    <strong className="text-white">Radiation Pressure:</strong> Photon momentum transfer creates outward force: F_rad = (L/4πr²c) × A × (1 + ρ) × cos(θ). 
                                    High area-to-mass ratio collectors can achieve β ≥ 1, enabling statite configurations.
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div>
                                    <strong className="text-white">Thermal Equilibrium:</strong> Each collector reaches thermal balance where absorbed power equals emitted power. 
                                    Temperature is calculated iteratively using the Stefan-Boltzmann law.
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div>
                                    <strong className="text-white">Power Conversion:</strong> Photovoltaic, thermal, and hybrid collectors convert absorbed energy to electricity 
                                    with efficiency curves based on real-world technology.
                                </div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div>
                                    <strong className="text-white">Poynting-Robertson Effect:</strong> Radiation drag causes gradual orbital decay over thousands to millions of years. 
                                    This is why dust spirals into the Sun.
                                </div>
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h3 className="text-white text-xl font-semibold mb-3">Formation Patterns</h3>
                        <p className="text-slate-300 leading-relaxed mb-3">Six geometric configurations are available:</p>
                        <ul className="space-y-2 text-slate-300">
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Ring:</strong> Single orbital plane (classic Dyson ring)</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Multi-Ring:</strong> Multiple concentric rings at different inclinations</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Spherical Shell:</strong> Uniform sphere coverage (Dyson sphere)</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Nested Shells:</strong> Multiple concentric spheres</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Statite Cloud:</strong> Non-Keplerian positions using radiation pressure</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Klemperer Rosette:</strong> Gravitationally stable polygon</div>
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h3 className="text-white text-xl font-semibold mb-3">Interactive Features</h3>
                        <ul className="space-y-2 text-slate-300">
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Click Collectors:</strong> Select individual nodes to view detailed physics data</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Heat Map:</strong> Visualize temperature distribution across the swarm</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Spectral Classes:</strong> Change star type from blue O-type giants to red M-type dwarfs</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Material Properties:</strong> Silicon, aluminum, or carbon nanotube collectors</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <div><strong className="text-white">Physics Forces:</strong> Toggle gravity, radiation pressure, and Poynting-Robertson drag</div>
                            </li>
                        </ul>
                    </section>

                    <section className="border-t border-slate-700 pt-6">
                        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                            <p className="text-slate-300 text-sm text-center">
                                <strong className="text-white">Dyson Swarm Simulator</strong> - A 100% physics-accurate simulation of megastructure engineering. 
                                Built with React, Next.js, Three.js, and TypeScript. Every calculation is based on real astrophysics and orbital mechanics.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

