"use client";

import { useState, useMemo, useCallback } from "react";
import { SwarmConfiguration, StellarProperties, PhysicsForces, SpectralClass } from "@/lib/types";
import { Settings, Info, AlertTriangle, Zap, Skull } from "lucide-react";
import { MinimizablePanel } from "./ui/MinimizablePanel";
import { SwarmParameterInfoModal } from "./SwarmParameterInfoModal";
import { MATERIALS } from "@/lib/materials";
import {
    getTemperatureRangeForSpectralClass,
    createStellarPropertiesFromMass,
    calculateLuminosityFromTemperatureAndRadius,
    getSpectralClassFromTemperature,
    getMassRangeForSpectralClass,
    createStellarPropertiesFromType,
    StellarType
} from "@/lib/physics/stellar-physics";
import { getFormationPhysicsStrategy, validateFormationParameters } from "@/lib/swarm/formation-physics-strategy";
import { canTriggerNova, canTriggerSupernova, triggerNova, triggerSupernova } from "@/lib/physics/stellar-evolution";

interface SwarmControlsProps {
    swarmConfig: SwarmConfiguration;
    stellarProperties: StellarProperties;
    physicsForces: PhysicsForces;
    showHeatMap: boolean;
    onSwarmConfigChange: (config: Partial<SwarmConfiguration>) => void;
    onStellarPropertiesChange: (props: Partial<StellarProperties>) => void;
    onPhysicsForcesChange: (forces: Partial<PhysicsForces>) => void;
    onInitializeSwarm: () => void;
    onToggleHeatMap: () => void;
}

export function SwarmControls({
    swarmConfig,
    stellarProperties,
    physicsForces,
    showHeatMap,
    onSwarmConfigChange,
    onStellarPropertiesChange,
    onPhysicsForcesChange,
    onInitializeSwarm,
    onToggleHeatMap,
}: SwarmControlsProps) {
    const [isMinimized, setIsMinimized] = useState(false);
    const [showParamInfo, setShowParamInfo] = useState<string | null>(null);

    // Get formation-specific physics strategy
    const physicsStrategy = useMemo(
        () => getFormationPhysicsStrategy(swarmConfig.formation),
        [swarmConfig.formation]
    );

    // Get relevant physics forces for current formation
    const relevantForces = useMemo(
        () => physicsStrategy.getRelevantPhysicsForces(),
        [physicsStrategy]
    );

    // Check if a physics force is relevant for current formation
    const isForceRelevant = useCallback((force: keyof PhysicsForces): boolean => {
        return relevantForces.includes(force);
    }, [relevantForces]);

    // Calculate lightness parameter (β) for statites - memoized for performance
    const beta = useMemo(() => {
        if (swarmConfig.formation !== "statite-cloud") return 0;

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

        // Avoid division by zero
        if (d === 0 || m === 0) return 0;

        const F_rad = (L * A * (1 + rho)) / (4 * Math.PI * d * d * c);
        const F_grav = (G * M * m) / (d * d);

        return F_rad / F_grav;
    }, [swarmConfig, stellarProperties]);

    // Get mass range for current spectral class
    const massRange = useMemo(() => {
        return getMassRangeForSpectralClass(stellarProperties.spectralClass);
    }, [stellarProperties.spectralClass]);

    // Check if current mass is within valid range for spectral class
    const massOutOfRange = useMemo(() => {
        const [minMass, maxMass] = massRange;
        return stellarProperties.mass < minMass || stellarProperties.mass > maxMass;
    }, [stellarProperties.mass, massRange]);

    // Validation warnings using centralized validation function
    const validationWarnings = useMemo(() => {
        const warnings = validateFormationParameters(
            swarmConfig.formation,
            swarmConfig.numCollectors,
            stellarProperties,
            {
                collectorArea: swarmConfig.collectorArea,
                collectorMass: swarmConfig.collectorMass,
                orbitalRadius: swarmConfig.orbitalRadius,
                material: swarmConfig.material,
            }
        );

        // Add spectral class mass range warning
        if (massOutOfRange) {
            const [minMass, maxMass] = massRange;
            warnings.push(
                `⚠️ Mass ${stellarProperties.mass.toFixed(1)} M☉ is outside valid range for ${stellarProperties.spectralClass}-type stars (${minMass}-${maxMass} M☉)`
            );
        }

        return warnings;
    }, [swarmConfig, stellarProperties, massOutOfRange, massRange]);

    return (
        <>
        <MinimizablePanel
            title="CONTROLS"
            icon={Settings}
            isMinimized={isMinimized}
            onToggleMinimize={() => setIsMinimized(!isMinimized)}
            position="top-right"
            fullHeight={true}
        >
            <div className="p-6 max-w-sm">
                {/* Swarm Formation */}
                <div className="mb-6">
                    <h3 className="text-white text-sm font-semibold mb-3 uppercase tracking-wide">Swarm Formation</h3>

                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block">Formation Pattern</label>
                        <select
                            value={swarmConfig.formation}
                            onChange={(e) => {
                                const newFormation = e.target.value;

                                // Statites REQUIRE radiation pressure to balance gravity
                                if (newFormation === "statite-cloud") {
                                    onPhysicsForcesChange({ radiationPressure: true });
                                    onSwarmConfigChange({
                                        formation: newFormation as any,
                                        collectorType: "statite"
                                    });
                                } else {
                                    onSwarmConfigChange({ formation: newFormation as any });
                                }

                                // Regenerate swarm immediately with new formation
                                setTimeout(() => onInitializeSwarm(), 100);
                            }}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ring">Ring</option>
                            <option value="multi-ring">Multi-Ring</option>
                            <option value="shell">Spherical Shell</option>
                            <option value="nested-shells">Nested Shells</option>
                            <option value="statite-cloud">Statite Cloud</option>
                            <option value="klemperer-rosette">Klemperer Rosette</option>
                        </select>
                    </div>

                    <ControlSlider
                        label="Number of Collectors"
                        value={swarmConfig.numCollectors}
                        min={100}
                        max={10000}
                        step={100}
                        onChange={(v) => {
                            onSwarmConfigChange({ numCollectors: Math.round(v) });
                            // Regenerate swarm immediately with new number of collectors
                            setTimeout(() => onInitializeSwarm(), 100);
                        }}
                        onInfoClick={() => setShowParamInfo("numCollectors")}
                    />

                    <ControlSlider
                        label="Orbital Radius (AU)"
                        value={swarmConfig.orbitalRadius}
                        min={Math.max(0.1, stellarProperties.radius * 0.00465 * 3)}
                        max={5.0}
                        step={0.1}
                        onChange={(v) => {
                            onSwarmConfigChange({ orbitalRadius: v });
                            // Regenerate swarm immediately with new orbital radius
                            setTimeout(() => onInitializeSwarm(), 100);
                        }}
                        onInfoClick={() => setShowParamInfo("orbitalRadius")}
                    />

                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block">
                            Inclination Spread: ±{swarmConfig.inclinationRange?.[1] || 10}°
                        </label>
                        <input
                            type="range"
                            min={0}
                            max={30}
                            step={1}
                            value={swarmConfig.inclinationRange?.[1] || 10}
                            onChange={(e) => {
                                const spread = parseFloat(e.target.value);
                                onSwarmConfigChange({ inclinationRange: [-spread, spread] });
                                // Regenerate swarm with new inclination
                                setTimeout(() => onInitializeSwarm(), 100);
                            }}
                            className="w-full"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block">Collector Type</label>
                        <select
                            value={swarmConfig.collectorType}
                            onChange={(e) => {
                                onSwarmConfigChange({ collectorType: e.target.value as any });
                                // Regenerate swarm immediately with new type
                                setTimeout(() => onInitializeSwarm(), 100);
                            }}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="photovoltaic">Photovoltaic</option>
                            <option value="thermal">Thermal</option>
                            <option value="hybrid">Hybrid</option>
                            <option value="statite">Statite</option>
                        </select>
                    </div>

                    <ControlSlider
                        label="Collector Area (m²)"
                        value={swarmConfig.collectorArea}
                        min={10}
                        max={1000}
                        step={10}
                        onChange={(v) => {
                            onSwarmConfigChange({ collectorArea: v });
                            // Regenerate swarm immediately with new collector area
                            setTimeout(() => onInitializeSwarm(), 100);
                        }}
                        onInfoClick={() => setShowParamInfo("collectorArea")}
                    />

                    <ControlSlider
                        label="Collector Mass (kg)"
                        value={swarmConfig.collectorMass}
                        min={100}
                        max={10000}
                        step={100}
                        onChange={(v) => {
                            onSwarmConfigChange({ collectorMass: v });
                            // Regenerate swarm immediately with new collector mass
                            setTimeout(() => onInitializeSwarm(), 100);
                        }}
                        onInfoClick={() => setShowParamInfo("collectorMass")}
                    />

                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block">Material</label>
                        <select
                            value={swarmConfig.material.name}
                            onChange={(e) => {
                                onSwarmConfigChange({ material: MATERIALS[e.target.value] });
                                // Regenerate swarm immediately with new material
                                setTimeout(() => onInitializeSwarm(), 100);
                            }}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-5 00"
                        >
                            {Object.keys(MATERIALS).map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>


                </div>

                {/* Stellar Properties */}
                <div className="mb-6">
                    <h3 className="text-white text-sm font-semibold mb-3 uppercase tracking-wide">Stellar Properties</h3>

                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block">Spectral Class</label>
                        <select
                            value={stellarProperties.spectralClass}
                            onChange={(e) => {
                                const spectralClass = e.target.value as SpectralClass;

                                // Get typical temperature for this spectral class
                                const [minTemp, maxTemp] = getTemperatureRangeForSpectralClass(spectralClass);
                                const avgTemp = (minTemp + maxTemp) / 2;

                                // Recalculate luminosity from new temperature and current radius using Stefan-Boltzmann
                                const newLuminosity = calculateLuminosityFromTemperatureAndRadius(
                                    avgTemp,
                                    stellarProperties.radius
                                );

                                // Update stellar properties with new temperature, spectral class, and luminosity
                                onStellarPropertiesChange({
                                    temperature: avgTemp,
                                    spectralClass: spectralClass,
                                    luminosity: newLuminosity
                                });
                            }}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="O">O - Blue (30,000-50,000 K)</option>
                            <option value="B">B - Blue-White (10,000-30,000 K)</option>
                            <option value="A">A - White (7,500-10,000 K)</option>
                            <option value="F">F - Yellow-White (6,000-7,500 K)</option>
                            <option value="G">G - Yellow (5,200-6,000 K) [Sun]</option>
                            <option value="K">K - Orange (3,700-5,200 K)</option>
                            <option value="M">M - Red (2,400-3,700 K)</option>
                        </select>
                    </div>

                    {/* Stellar Type Selector */}
                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block">Stellar Type</label>
                        <select
                            onChange={(e) => {
                                const stellarType = e.target.value as StellarType;

                                // Create stellar properties from type
                                const newProps = createStellarPropertiesFromType(stellarType);
                                onStellarPropertiesChange(newProps);
                            }}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Select Stellar Type --</option>
                            <option value="main-sequence">⭐ Main Sequence Star</option>
                            <option value="red-giant">🔴 Red Giant</option>
                            <option value="supergiant">🔵 Supergiant</option>
                            <option value="white-dwarf">⚪ White Dwarf</option>
                            <option value="neutron-star">💫 Neutron Star</option>
                            <option value="black-hole-stellar">⚫ Black Hole (Stellar-Mass)</option>
                            <option value="black-hole-intermediate">⚫ Black Hole (Intermediate)</option>
                            <option value="black-hole-supermassive">⚫ Black Hole (Supermassive)</option>
                        </select>
                    </div>

                    <ControlSlider
                        label={`Star Mass (M☉) ${massOutOfRange ? '⚠️' : ''}`}
                        value={stellarProperties.mass}
                        min={massRange[0]}
                        max={massRange[1]}
                        step={massRange[1] > 10 ? 1.0 : 0.1}
                        onChange={(v) => {
                            // Only update mass - keep user's custom radius/temperature if set
                            onStellarPropertiesChange({
                                mass: v
                            });
                        }}
                        onInfoClick={() => setShowParamInfo("stellarMass")}
                    />

                    <ControlSlider
                        label="Star Radius (R☉)"
                        value={stellarProperties.radius}
                        min={0.1}
                        max={20.0}
                        step={0.1}
                        onChange={(v) => {
                            // Recalculate luminosity from temperature and new radius using Stefan-Boltzmann
                            const newLuminosity = calculateLuminosityFromTemperatureAndRadius(
                                stellarProperties.temperature,
                                v
                            );
                            onStellarPropertiesChange({
                                radius: v,
                                luminosity: newLuminosity
                            });
                        }}
                        onInfoClick={() => setShowParamInfo("stellarRadius")}
                    />

                    <ControlSlider
                        label="Star Temperature (K)"
                        value={stellarProperties.temperature}
                        min={2000}
                        max={40000}
                        step={100}
                        onChange={(v) => {
                            // Recalculate luminosity from new temperature and radius using Stefan-Boltzmann
                            const newLuminosity = calculateLuminosityFromTemperatureAndRadius(
                                v,
                                stellarProperties.radius
                            );
                            // Update spectral class based on new temperature
                            const newSpectralClass = getSpectralClassFromTemperature(v);
                            onStellarPropertiesChange({
                                temperature: v,
                                luminosity: newLuminosity,
                                spectralClass: newSpectralClass
                            });
                        }}
                        onInfoClick={() => setShowParamInfo("stellarTemperature")}
                    />

                    <div className="mb-4">
                        <label className="text-white text-sm mb-2 block flex items-center justify-between">
                            <span>Luminosity (L☉)</span>
                            <button
                                onClick={() => setShowParamInfo("stellarLuminosity")}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <Info size={14} />
                            </button>
                        </label>
                        <div className="text-slate-300 font-mono text-sm bg-slate-800/50 px-3 py-2 rounded">
                            {stellarProperties.luminosity.toFixed(2)}
                        </div>
                    </div>

                    {/* Stellar Event Triggers */}
                    <div className="mb-4 space-y-2">
                        <label className="text-white text-sm mb-2 block">Stellar Events</label>

                        {/* Nova Trigger Button */}
                        <button
                            onClick={() => {
                                if (canTriggerNova(stellarProperties)) {
                                    const novaProps = triggerNova(stellarProperties);
                                    onStellarPropertiesChange(novaProps);
                                }
                            }}
                            disabled={!canTriggerNova(stellarProperties)}
                            className={`w-full px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                                canTriggerNova(stellarProperties)
                                    ? 'bg-orange-600 hover:bg-orange-700 text-white cursor-pointer'
                                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                            title={canTriggerNova(stellarProperties) ? 'Trigger nova explosion (white dwarf only)' : 'Requires white dwarf (M ≤ 1.4 M☉, R < 0.02 R☉)'}
                        >
                            <Zap size={16} />
                            Trigger Nova
                        </button>

                        {/* Supernova Trigger Button */}
                        <button
                            onClick={() => {
                                if (canTriggerSupernova(stellarProperties)) {
                                    const supernovaProps = triggerSupernova(stellarProperties);
                                    onStellarPropertiesChange(supernovaProps);
                                }
                            }}
                            disabled={!canTriggerSupernova(stellarProperties)}
                            className={`w-full px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                                canTriggerSupernova(stellarProperties)
                                    ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                            title={canTriggerSupernova(stellarProperties) ? 'Trigger core-collapse supernova' : 'Requires massive star (M ≥ 8.0 M☉)'}
                        >
                            <Skull size={16} />
                            Trigger Supernova
                        </button>
                    </div>
                </div>

                {/* Visualization */}
                <div className="mb-6">
                    <h3 className="text-white text-sm font-semibold mb-3 uppercase tracking-wide">Visualization</h3>

                    <div className="flex items-center justify-between mb-3">
                        <label className="flex items-center gap-2 text-white text-sm cursor-pointer flex-1">
                            <input
                                type="checkbox"
                                checked={showHeatMap}
                                onChange={onToggleHeatMap}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600"
                            />
                            <span>Heat Map</span>
                        </label>
                        <button
                            onClick={() => setShowParamInfo("heatMap")}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Info size={14} />
                        </button>
                    </div>
                </div>

                {/* Physics Forces */}
                <div>
                    <h3 className="text-white text-sm font-semibold mb-3 uppercase tracking-wide">Physics Forces</h3>

                    {/* Formation physics description */}
                    <div className="mb-4 p-3 bg-slate-800/50 rounded border border-slate-700">
                        <div className="flex items-start gap-2">
                            <Info size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-slate-300 leading-relaxed">
                                {physicsStrategy.getPhysicsDescription()}
                            </p>
                        </div>
                    </div>

                    {/* Gravity */}
                    <div className="flex items-center justify-between mb-3">
                        <label className={`flex items-center gap-2 text-sm flex-1 ${
                            isForceRelevant("gravity") ? "text-white cursor-pointer" : "text-slate-500 cursor-not-allowed"
                        }`}>
                            <input
                                type="checkbox"
                                checked={physicsForces.gravity}
                                onChange={(e) => onPhysicsForcesChange({ gravity: e.target.checked })}
                                disabled={!isForceRelevant("gravity")}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <span>Gravity</span>
                            {!isForceRelevant("gravity") && (
                                <span className="text-xs text-slate-600">(N/A)</span>
                            )}
                        </label>
                        <button
                            onClick={() => setShowParamInfo("gravity")}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Info size={14} />
                        </button>
                    </div>

                    {/* Radiation Pressure */}
                    <div className="flex items-center justify-between mb-3">
                        <label className={`flex items-center gap-2 text-sm flex-1 ${
                            isForceRelevant("radiationPressure") ? "text-white cursor-pointer" : "text-slate-500 cursor-not-allowed"
                        }`}>
                            <input
                                type="checkbox"
                                checked={physicsForces.radiationPressure}
                                onChange={(e) => onPhysicsForcesChange({ radiationPressure: e.target.checked })}
                                disabled={!isForceRelevant("radiationPressure")}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <span>Radiation Pressure</span>
                            {!isForceRelevant("radiationPressure") && (
                                <span className="text-xs text-slate-600">(N/A)</span>
                            )}
                        </label>
                        <button
                            onClick={() => setShowParamInfo("radiationPressure")}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Info size={14} />
                        </button>
                    </div>

                    {/* Poynting-Robertson */}
                    <div className="flex items-center justify-between mb-3">
                        <label className={`flex items-center gap-2 text-sm flex-1 ${
                            isForceRelevant("poyntingRobertson") ? "text-white cursor-pointer" : "text-slate-500 cursor-not-allowed"
                        }`}>
                            <input
                                type="checkbox"
                                checked={physicsForces.poyntingRobertson}
                                onChange={(e) => onPhysicsForcesChange({ poyntingRobertson: e.target.checked })}
                                disabled={!isForceRelevant("poyntingRobertson")}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <span>Poynting-Robertson Drag</span>
                            {!isForceRelevant("poyntingRobertson") && (
                                <span className="text-xs text-slate-600">(N/A)</span>
                            )}
                        </label>
                        <button
                            onClick={() => setShowParamInfo("poyntingRobertson")}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Info size={14} />
                        </button>
                    </div>

                    {/* Validation warnings */}
                    {validationWarnings.length > 0 && (
                        <div className="mt-4 space-y-2">
                            {validationWarnings.map((warning, index) => (
                                <div key={index} className="p-3 bg-amber-900/20 rounded border border-amber-700/50">
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
                                        <p className="text-xs text-amber-200 leading-relaxed">
                                            {warning}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Warning for unstable formations */}
                    {swarmConfig.formation === "klemperer-rosette" && (
                        <div className="mt-4 p-3 bg-amber-900/20 rounded border border-amber-700/50">
                            <div className="flex items-start gap-2">
                                <AlertTriangle size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
                                <p className="text-xs text-amber-200 leading-relaxed">
                                    <strong>Note:</strong> Klemperer rosettes are inherently unstable. The formation will drift and eventually break apart due to perturbations.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </MinimizablePanel>

        {showParamInfo && (
            <SwarmParameterInfoModal
                paramId={showParamInfo}
                onClose={() => setShowParamInfo(null)}
            />
        )}
    </>
    );
}

interface ControlSliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
    onInfoClick?: () => void;
}

function ControlSlider({ label, value, min, max, step, onChange, onInfoClick }: ControlSliderProps) {
    return (
        <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
                <label className="text-white text-sm">{label}</label>
                <div className="flex items-center gap-2">
                    <span className="text-slate-300 text-sm font-mono">{value.toFixed(step < 1 ? 1 : 0)}</span>
                    {onInfoClick && (
                        <button onClick={onInfoClick} className="text-slate-400 hover:text-white transition-colors">
                            <Info size={14} />
                        </button>
                    )}
                </div>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
            />
        </div>
    );
}

