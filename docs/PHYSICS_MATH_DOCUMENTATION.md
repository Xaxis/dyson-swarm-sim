# Physics Math Documentation

## Overview
This document provides a comprehensive reference for all physics calculations used in the Dyson Swarm Simulator, organized by concern with proper separation and accurate formulas.

---

## 1. Stellar Physics (`src/lib/physics/stellar-physics.ts`)

### 1.1 Mass-Luminosity Relation
**Formula**: `L/L☉ = (M/M☉)^α`

**Implementation**:
```typescript
function calculateLuminosityFromMass(massInSolarMasses: number): number
```

**Exponent (α) by mass range**:
- M < 0.43 M☉: α = 2.62
- 0.43 ≤ M < 2.0 M☉: α = 2.3
- 2.0 ≤ M < 55.0 M☉: α = 3.5
- M ≥ 55.0 M☉: α = 3.5

**Source**: Empirical stellar observations

---

### 1.2 Stefan-Boltzmann Law
**Formula**: `L = 4πR²σT⁴`

**Implementation**:
```typescript
function calculateLuminosityFromTemperatureAndRadius(
    temperatureKelvin: number,
    radiusInSolarRadii: number
): number
```

**Constants**:
- σ (Stefan-Boltzmann constant) = 5.670374419×10⁻⁸ W⋅m⁻²⋅K⁻⁴
- R☉ (Solar radius) = 696,000,000 m
- L☉ (Solar luminosity) = 3.828×10²⁶ W

**Inverse calculation** (Temperature from L and R):
```typescript
T = (L / (4πR²σ))^(1/4)
```

---

### 1.3 Mass-Radius Relation
**Formula**:
- M ≥ 1 M☉: `R/R☉ = (M/M☉)^0.8`
- M < 1 M☉: `R/R☉ = (M/M☉)^0.57`

**Implementation**:
```typescript
function calculateRadiusFromMass(massInSolarMasses: number): number
```

**Source**: Main sequence stellar models

---

### 1.4 Spectral Classification
**Mass ranges by spectral class**:
| Class | Temperature (K) | Mass Range (M☉) | Color |
|-------|----------------|-----------------|-------|
| O | 30,000-50,000 | 16-90 | Blue |
| B | 10,000-30,000 | 2.1-16 | Blue-white |
| A | 7,500-10,000 | 1.4-2.1 | White |
| F | 6,000-7,500 | 1.04-1.4 | Yellow-white |
| G | 5,200-6,000 | 0.8-1.04 | Yellow |
| K | 3,700-5,200 | 0.45-0.8 | Orange |
| M | 2,400-3,700 | 0.08-0.45 | Red |

---

### 1.5 Solar Intensity
**Formula**: `I(d) = L / (4πd²)`

**Implementation**:
```typescript
function calculateSolarIntensity(
    luminosityInSolarLuminosities: number,
    distanceMeters: number
): number
```

**Units**: W/m²

---

## 2. Stellar Evolution (`src/lib/physics/stellar-evolution.ts`)

### 2.1 Schwarzschild Radius
**Formula**: `Rs = 2GM/c²`

**Implementation**:
```typescript
function calculateSchwarzschildRadius(massInSolarMasses: number): number
```

**Constants**:
- G (Gravitational constant) = 6.6743×10⁻¹¹ m³⋅kg⁻¹⋅s⁻²
- c (Speed of light) = 299,792,458 m/s
- M☉ (Solar mass) = 1.989×10³⁰ kg
- 1 AU = 1.495978707×10¹¹ m

**Returns**: Schwarzschild radius in AU

**Example**: 
- 1 M☉ → Rs ≈ 2.95 km ≈ 1.97×10⁻⁸ AU
- 10 M☉ → Rs ≈ 29.5 km ≈ 1.97×10⁻⁷ AU
- 1,000,000 M☉ → Rs ≈ 2,950,000 km ≈ 0.0197 AU

---

### 2.2 Stellar Evolution Thresholds
**Mass thresholds** (in solar masses):
| Threshold | Value (M☉) | Physical Meaning |
|-----------|-----------|------------------|
| Chandrasekhar Limit | 1.4 | Maximum white dwarf mass |
| TOV Limit | 2.5 | Maximum neutron star mass (range 2.0-2.5) |
| Supernova Threshold | 8.0 | Minimum for core-collapse supernova |
| Stellar BH Threshold | 3.0 | Minimum remnant mass for black hole |
| Direct Collapse Threshold | 25.0 | Direct collapse to BH (no supernova) |
| Intermediate BH | 100.0 | Intermediate-mass BH |
| Supermassive BH | 100,000.0 | Supermassive BH |

---

### 2.3 Eddington Luminosity
**Formula**: `L_Edd = 4πGMc/κ`

**Simplified**: `L_Edd ≈ 1.26×10³⁸ × (M/M☉)` erg/s

**Implementation**:
```typescript
const eddingtonLuminosity = EDDINGTON_LIMIT_FACTOR * mass / 3.828e33;
```

**Physical meaning**: Maximum luminosity before radiation pressure exceeds gravity

---

### 2.4 Nova Physics
**Trigger conditions**:
- Mass ≤ 1.4 M☉ (white dwarf)
- Radius < 0.02 R☉ (compact)

**Effects**:
- Luminosity × 10,000 (thermonuclear flash)
- Radius × 1.5 (expanding shell)
- Temperature × 1.2

**Duration**: ~5 seconds (animation)

**Physical process**: Hydrogen accreted onto white dwarf undergoes thermonuclear runaway

---

### 2.5 Supernova Physics
**Trigger conditions**:
- Mass ≥ 8.0 M☉ (massive star)

**Effects**:
- Luminosity → 1.1 × L_Edd (exceeds Eddington limit)
- Radius × 5 (dramatic expansion)
- Temperature → 100,000 K

**Duration**: ~10 seconds (animation)

**Physical process**: Core collapse triggers explosive nucleosynthesis

---

## 3. Radiation Pressure (`src/lib/physics/radiation-pressure.ts`)

### 3.1 Radiation Pressure Force
**Formula**: `F_rad = (L/4πr²c) × A × (1 + ρ) × cos(θ)`

**Where**:
- L = Stellar luminosity (W)
- r = Distance from star (m)
- c = Speed of light (m/s)
- A = Collector area (m²)
- ρ = Reflectivity (0-1)
- θ = Angle of incidence

**Implementation**:
```typescript
function calculateRadiationForce(
    intensityWattsPerM2: number,
    collectorArea: number,
    reflectivity: number,
    angleOfIncidence: number
): number
```

---

### 3.2 Lightness Parameter (β)
**Formula**: `β = F_rad / F_grav`

**Expanded**: `β = (L × A × (1+ρ)) / (4πGMmc)`

**Where**:
- M = Stellar mass (kg)
- m = Collector mass (kg)

**Physical meaning**:
- β < 1: Gravity dominates (Keplerian orbit)
- β = 1: Forces balanced (statite equilibrium)
- β > 1: Radiation pressure dominates (escape trajectory)

---

## 4. Constants Reference (`src/lib/constants.ts`)

### 4.1 Fundamental Constants
```typescript
G = 6.6743e-11          // m³⋅kg⁻¹⋅s⁻²
C = 299792458           // m/s
SIGMA = 5.670374419e-8  // W⋅m⁻²⋅K⁻⁴
```

### 4.2 Solar Constants
```typescript
SOLAR_MASS = 1.989e30        // kg
SOLAR_RADIUS = 696000000     // m
SOLAR_LUMINOSITY = 3.828e26  // W
SOLAR_TEMPERATURE = 5778     // K
```

### 4.3 Unit Conversions
```typescript
AU = 1.495978707e11     // m
SECONDS_PER_DAY = 86400 // s
```

---

## 5. Separation of Concerns

### 5.1 Physics Modules
| Module | Responsibility |
|--------|---------------|
| `stellar-physics.ts` | Stellar properties, mass-luminosity, Stefan-Boltzmann |
| `stellar-evolution.ts` | Evolution states, thresholds, event triggers |
| `radiation-pressure.ts` | Radiation forces, lightness parameter |
| `thermal-physics.ts` | Blackbody radiation, equilibrium temperature |
| `orbital-mechanics.ts` | Keplerian orbits, orbital elements |

### 5.2 Rendering
| Component | Responsibility |
|-----------|---------------|
| `Star.tsx` | Visual representation, animations |
| `Collector.tsx` | Collector mesh rendering |
| `SwarmScene.tsx` | 3D scene composition |

### 5.3 State Management
| Hook/Class | Responsibility |
|------------|---------------|
| `useSimulation.ts` | Global simulation state |
| `SwarmSimulator` | Physics integration loop |
| `FormationPhysicsStrategy` | Formation-specific physics |

---

## 6. Validation

All physics functions include:
- ✅ Input validation (range checks, null checks)
- ✅ Unit consistency (SI units internally, solar units for display)
- ✅ Physical constraints (e.g., β ≥ 1 for statites)
- ✅ JSDoc documentation with formulas
- ✅ TypeScript type safety

---

**Last Updated**: 2026-01-31
**Version**: 1.0

