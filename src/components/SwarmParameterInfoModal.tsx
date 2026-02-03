"use client";

import { X } from "lucide-react";

interface SwarmParameterInfoModalProps {
    paramId: string;
    onClose: () => void;
}

const PARAMETER_INFO: Record<string, { title: string; description: string }> = {
    numCollectors: {
        title: "Number of Collectors",
        description:
            "The total number of individual solar collectors in the Dyson swarm.\n\n• More collectors = more total power collected\n• Each collector is individually physics-simulated\n• Typical Dyson swarms: millions to trillions of collectors\n• Performance: 1,000-10,000 collectors run smoothly\n\nEach collector has its own position, velocity, temperature, and power output calculated from first-principles physics.",
    },
    orbitalRadius: {
        title: "Orbital Radius (AU)",
        description:
            "The average distance of collectors from the star, measured in Astronomical Units (AU).\n\n• 1 AU = 150 million km (Earth-Sun distance)\n• Closer orbits: Higher solar intensity, higher temperatures\n• Farther orbits: Lower intensity, cooler collectors\n• Optimal distance depends on collector material and type\n\nSolar intensity follows inverse-square law: I ∝ 1/r². Doubling distance quarters the available power.\n\n**Minimum Distance Constraint:**\nThe minimum orbital radius scales with stellar radius to ensure collectors stay outside the star's photosphere and beyond the Roche limit (where tidal forces would tear them apart).\n\n• Minimum = 3 × stellar radius (safety margin)\n• For Sun (R=1 R☉): min ≈ 0.014 AU\n• For red giant (R=50 R☉): min ≈ 0.7 AU\n• For red dwarf (R=0.1 R☉): min ≈ 0.0014 AU",
    },
    inclinationSpread: {
        title: "Inclination Spread",
        description:
            "The range of orbital inclinations (tilt angles) for collectors, measured in degrees.\n\n• 0° = Flat ring (all in same plane)\n• ±10° = Moderate 3D cloud\n• ±30° = Thick spherical distribution\n\nHigher spread creates more 3D coverage but may reduce efficiency for some formation patterns. Inclination affects:\n• Visual appearance (flat vs. spherical)\n• Coverage of stellar poles\n• Orbital stability",
    },
    stellarMass: {
        title: "Stellar Mass (M☉)",
        description:
            "The mass of the central star in solar masses (M☉), where 1 M☉ = Sun's mass.\n\n• Mass determines luminosity via mass-luminosity relation\n• L/L☉ = (M/M☉)^α where α varies by mass range\n• More massive stars: Hotter, bluer, more luminous\n• Less massive stars: Cooler, redder, less luminous\n\nMass also affects:\n• Orbital velocities (higher mass = faster orbits)\n• Gravitational forces on collectors\n• Radiation pressure balance",
    },
    stellarRadius: {
        title: "Stellar Radius (R☉)",
        description:
            "The physical radius of the star in solar radii (R☉), where 1 R☉ = Sun's radius.\n\n• Radius affects surface temperature via Stefan-Boltzmann law\n• L = 4πR²σT⁴\n• Larger radius at same luminosity = cooler surface\n• Smaller radius at same luminosity = hotter surface\n\nTypical ranges:\n• Red dwarfs: 0.1-0.6 R☉\n• Sun-like stars: 0.8-1.2 R☉\n• Giants: 10-100 R☉",
    },
    stellarTemperature: {
        title: "Stellar Temperature (K)",
        description:
            "The effective surface temperature of the star in Kelvin.\n\n• Determines spectral class and color\n• O-type (blue): 30,000-50,000 K\n• G-type (yellow, like Sun): 5,200-6,000 K\n• M-type (red): 2,400-3,700 K\n\nTemperature affects:\n• Spectral energy distribution\n• Peak wavelength (Wien's law: λ_peak = 2.9×10⁶/T nm)\n• Photovoltaic vs. thermal collector efficiency\n\nChanging temperature recalculates luminosity using Stefan-Boltzmann law: L = 4πR²σT⁴",
    },
    stellarLuminosity: {
        title: "Stellar Luminosity (L☉)",
        description:
            "The total energy output of the star in solar luminosities (L☉).\n\nLuminosity is calculated from temperature and radius using Stefan-Boltzmann law:\n\nL = 4πR²σT⁴\n\nThis is a READ-ONLY value that updates automatically when you change mass, radius, or temperature.\n\nLuminosity determines:\n• Solar intensity at any distance: I = L/(4πd²)\n• Radiation pressure on collectors\n• Power available for collection\n• Thermal equilibrium temperature of collectors\n\nTypical values:\n• Red dwarf (M): 0.0001-0.08 L☉\n• Sun (G): 1.0 L☉\n• Blue giant (O): 30,000-1,000,000 L☉",
    },
    spectralClass: {
        title: "Spectral Class",
        description:
            "The stellar classification based on temperature and spectral features.\n\n• O (Blue): 30,000-50,000 K - Massive, short-lived, extremely luminous\n• B (Blue-white): 10,000-30,000 K - Hot, bright stars\n• A (White): 7,500-10,000 K - Bright, hydrogen lines\n• F (Yellow-white): 6,000-7,500 K - Intermediate\n• G (Yellow): 5,200-6,000 K - Sun-like stars\n• K (Orange): 3,700-5,200 K - Cooler, long-lived\n• M (Red): 2,400-3,700 K - Cool, faint, most common\n\nChanging spectral class automatically updates mass, radius, temperature, and luminosity to physics-accurate values.",
    },
    collectorType: {
        title: "Collector Type",
        description:
            "The energy conversion technology used by collectors.\n\n• Photovoltaic: Converts light directly to electricity (like solar panels)\n  - Best for visible/UV light\n  - Efficiency: 20-40%\n  - Lower operating temperature\n\n• Thermal: Absorbs heat and converts via heat engine\n  - Best for infrared radiation\n  - Efficiency: 30-50% (Carnot limited)\n  - Higher operating temperature\n\n• Hybrid: Combines both technologies\n  - Broadest spectral response\n  - Efficiency: 40-60%\n  - Moderate temperature\n\n• Statite: Uses radiation pressure for station-keeping\n  - Non-Keplerian orbits\n  - Can hover at fixed positions\n  - Requires high area-to-mass ratio",
    },
    material: {
        title: "Collector Material",
        description:
            "The physical material properties of the collector surface.\n\n• Silicon: Standard photovoltaic material\n  - Absorptivity: 0.92\n  - Emissivity: 0.90\n  - Reflectivity: 0.08\n\n• Aluminum: Highly reflective\n  - Absorptivity: 0.15\n  - Emissivity: 0.05\n  - Reflectivity: 0.85\n\n• Carbon Nanotube: Advanced absorber\n  - Absorptivity: 0.99\n  - Emissivity: 0.95\n  - Reflectivity: 0.01\n\nMaterial affects:\n• Thermal equilibrium temperature\n• Radiation pressure forces\n• Power conversion efficiency",
    },
    formation: {
        title: "Formation Pattern",
        description:
            "The geometric arrangement of collectors in 3D space.\n\n• Ring: Single orbital plane (classic Dyson ring)\n  - Simplest, most stable\n  - Good for equatorial coverage\n\n• Multi-Ring: Multiple concentric rings\n  - Better coverage\n  - Layered structure\n\n• Spherical Shell: Uniform sphere (Dyson sphere)\n  - Complete coverage\n  - Maximum power collection\n\n• Nested Shells: Multiple concentric spheres\n  - Very high density\n  - Redundancy\n\n• Statite Cloud: Non-Keplerian positions\n  - Uses radiation pressure\n  - Can cover poles\n\n• Klemperer Rosette: Regular polygon\n  - Gravitationally stable configuration\n  - Symmetric pattern",
    },
    gravity: {
        title: "Gravitational Forces",
        description:
            "Newtonian gravity from the central star.\n\n• F_grav = GMm/r²\n• Provides centripetal force for orbital motion\n• Dominates at large distances\n• Always attractive (toward star)\n\nDisabling gravity shows pure radiation pressure effects. In reality, gravity is always present and is the primary force keeping collectors in orbit.",
    },
    radiationPressure: {
        title: "Radiation Pressure",
        description:
            "Force from photons pushing on collector surfaces.\n\n• F_rad = (L/4πr²c) × A × (1 + ρ) × cos(θ)\n• L = stellar luminosity\n• A = collector area\n• ρ = reflectivity\n• Always repulsive (away from star)\n\nRadiation pressure enables:\n• Statite configurations (β ≥ 1)\n• Orbital modifications\n• Station-keeping without propellant\n\nFor typical collectors, radiation pressure is ~0.1-1% of gravity. High area-to-mass ratio collectors can achieve β > 1 (radiation pressure exceeds gravity).",
    },
    poyntingRobertson: {
        title: "Poynting-Robertson Effect",
        description:
            "Radiation drag that causes orbital decay over time.\n\n• Photons absorbed and re-emitted in collector's rest frame\n• Creates drag force opposing orbital motion\n• a_PR = -(L×A)/(4πr²mc²) × (v/c)\n• Causes slow spiral inward toward star\n\nTimescale for significant decay:\n• Small particles: thousands of years\n• Large collectors: millions of years\n\nThis is why dust in the solar system gradually spirals into the Sun. Active station-keeping can counteract this effect.",
    },
    collectorArea: {
        title: "Collector Area (m²)",
        description:
            "The surface area of each collector that intercepts solar radiation.\n\n• Larger area = more power collected\n• Also increases radiation pressure force\n• Affects area-to-mass ratio (β parameter)\n• Typical range: 10-1000 m²\n\nPower collected scales linearly with area:\nP = I × A × η\n\nwhere I is solar intensity, A is area, and η is efficiency.\n\nLarger collectors are more efficient but harder to deploy and maintain.",
    },
    collectorMass: {
        title: "Collector Mass (kg)",
        description:
            "The total mass of each collector including structure, electronics, and payload.\n\n• Lower mass = higher acceleration from radiation pressure\n• Affects orbital dynamics and station-keeping\n• Area-to-mass ratio determines β parameter\n• Typical range: 100-10,000 kg\n\nβ = (L × A × (1+ρ)) / (8π × G × M_star × m × c)\n\nWhen β ≥ 1, radiation pressure exceeds gravity, enabling statite configurations.\n\nLower mass collectors are more responsive but may be less robust.",
    },
    heatMap: {
        title: "Heat Map Visualization",
        description:
            "Toggles between two visualization modes for the swarm:\n\n• Type Colors (default): Each collector is colored by its type\n  - Blue: Photovoltaic collectors\n  - Red: Thermal collectors\n  - Purple: Hybrid collectors\n  - Amber: Statite collectors\n\n• Heat Map: Colors represent temperature\n  - Blue: Coolest collectors (farther from star)\n  - Green/Yellow: Moderate temperatures\n  - Orange/Red: Hottest collectors (closer to star)\n\nHeat map mode reveals thermal gradients across the swarm and shows how distance from the star affects equilibrium temperature. Useful for identifying thermal stress zones and optimizing collector placement.",
    },
};

export function SwarmParameterInfoModal({ paramId, onClose }: SwarmParameterInfoModalProps) {
    const info = PARAMETER_INFO[paramId];

    if (!info) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]" onClick={onClose}>
            <div className="bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="bg-slate-800 border-b border-slate-700 p-6 flex items-center justify-between rounded-t-2xl sticky top-0">
                    <h2 className="text-white text-xl font-bold">{info.title}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    <p className="text-slate-300 leading-relaxed whitespace-pre-line">{info.description}</p>
                </div>
            </div>
        </div>
    );
}

