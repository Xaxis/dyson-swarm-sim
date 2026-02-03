# Formation-Aware Physics Architecture

## Overview

The Dyson Swarm Simulator uses a **Strategy Pattern** to implement formation-specific physics. Each formation type (ring, shell, statite, rosette) has its own physics behavior, cleanly separated from the simulation engine.

## Architecture

### Core Components

1. **`FormationPhysicsStrategy` Interface** (`src/lib/swarm/formation-physics-strategy.ts`)
   - Defines the contract for all formation-specific physics implementations
   - Methods: `getName()`, `shouldIntegrateMotion()`, `getRelevantPhysicsForces()`, `calculateAcceleration()`, `updateCollector()`, `getPhysicsDescription()`

2. **`BaseFormationStrategy` Abstract Class**
   - Provides default implementations for common physics calculations
   - Handles gravity, radiation pressure, and Poynting-Robertson drag
   - Uses Euler integration for motion

3. **Concrete Strategy Classes**
   - `KeplerianOrbitStrategy` - For ring, multi-ring, shell, nested-shells
   - `StatiteStrategy` - For statite-cloud
   - `KlempererRosetteStrategy` - For klemperer-rosette

4. **Factory Function**
   - `getFormationPhysicsStrategy(formation: string)` - Returns appropriate strategy
   - Includes validation and error handling

5. **Validation Function**
   - `validateFormationParameters()` - Validates formation-specific constraints
   - Returns array of error messages

### Formation Types

#### 1. Keplerian Orbits (Ring, Multi-Ring, Shell, Nested Shells)

**Physics:**
- Primary force: Gravity from central star
- Optional perturbations: Radiation pressure, Poynting-Robertson drag
- Motion: Standard orbital mechanics with Euler integration

**Relevant Forces:**
- ✅ Gravity
- ✅ Radiation Pressure (optional)
- ✅ Poynting-Robertson Drag (optional)

**Integration:** YES - Position and velocity updated each frame

#### 2. Statite Cloud

**Physics:**
- Active station-keeping using attitude control
- Collectors tilt to balance radiation pressure against gravity
- Position is locked - no physics integration

**Relevant Forces:**
- ❌ None (active control maintains position)

**Integration:** NO - Position and velocity remain constant

**Validation:**
- Lightness parameter β = F_rad / F_grav should be ≥ 1.0
- Warns if β < 1.0 (collector cannot hover)

#### 3. Klemperer Rosette

**Physics:**
- Rigid body rotation in regular polygon
- Mutual gravitation between all collectors
- Inherently unstable - will drift over time

**Relevant Forces:**
- ✅ Gravity (central star + mutual gravitation)

**Integration:** YES - Position and velocity updated each frame

**Validation:**
- Requires at least 3 collectors
- Warns about inherent instability

## Code Organization

### File Structure

```
src/lib/swarm/
├── formation-physics-strategy.ts  # Strategy pattern implementation
├── formation-generators.ts        # Formation pattern generators
├── swarm-simulator.ts             # Main simulation engine
└── index.ts                       # Module exports
```

### Key Design Patterns

1. **Strategy Pattern** - Formation-specific physics behaviors
2. **Factory Pattern** - Strategy creation with validation
3. **Separation of Concerns** - Physics logic separated by formation type
4. **Dependency Injection** - SwarmSimulator receives strategy via constructor

## Usage Examples

### Creating a Strategy

```typescript
import { getFormationPhysicsStrategy } from "@/lib/swarm/formation-physics-strategy";

const strategy = getFormationPhysicsStrategy("ring");
console.log(strategy.getName()); // "Keplerian Orbit"
console.log(strategy.shouldIntegrateMotion()); // true
console.log(strategy.getRelevantPhysicsForces()); // ["gravity", "radiationPressure", "poyntingRobertson"]
```

### Validating Parameters

```typescript
import { validateFormationParameters } from "@/lib/swarm/formation-physics-strategy";

const errors = validateFormationParameters(
    "statite-cloud",
    1000,
    stellarProperties,
    swarmConfig
);

if (errors.length > 0) {
    console.warn("Validation errors:", errors);
}
```

### Using in SwarmSimulator

```typescript
const simulator = new SwarmSimulator(
    collectors,
    stellarProperties,
    physicsForces,
    "ring" // Formation type
);

simulator.step(deltaTime); // Uses KeplerianOrbitStrategy
```

## Error Handling

### Input Validation

- All factory functions validate inputs
- Invalid formation types default to Keplerian orbit
- Warnings logged to console

### Runtime Safety

- Division by zero checks in acceleration calculations
- deltaTime clamping to prevent instability
- Try-catch blocks around collector updates
- Graceful degradation on errors

### Type Safety

- TypeScript type guards for formation types
- Strict null checks enabled
- Optional chaining for nullable properties

## Performance Considerations

### Optimizations

1. **Memoization** - UI calculations memoized with `useMemo`
2. **Callback Stability** - `useCallback` for event handlers
3. **Strategy Reuse** - Strategies created once per formation change
4. **Efficient Loops** - Single pass over collectors per frame

### Scalability

- O(N) for Keplerian orbits (no collector-collector interaction)
- O(N²) for Klemperer rosette (mutual gravitation)
- Tested with 1000+ collectors

## Testing

### Manual Testing Checklist

- [ ] Ring formation orbits correctly
- [ ] Statite cloud maintains position
- [ ] Klemperer rosette shows mutual gravitation
- [ ] Physics force checkboxes disable correctly
- [ ] Formation descriptions appear
- [ ] Validation warnings show for invalid configs
- [ ] No TypeScript errors
- [ ] No runtime errors in console

### Edge Cases Handled

- Zero collectors
- Negative/zero parameters
- Invalid formation types
- Collectors at origin
- Very large deltaTime values

## Future Enhancements

1. **Additional Formations**
   - Solar sail spirals
   - Lagrange point stations
   - Polar orbits

2. **Advanced Physics**
   - RK4 integration for better accuracy
   - Rigid body constraints for rosettes
   - Collision detection

3. **Performance**
   - Web Workers for physics calculations
   - GPU acceleration for large swarms
   - Spatial partitioning for mutual gravitation

4. **Validation**
   - Real-time stability analysis
   - Orbital decay predictions
   - Energy conservation checks

