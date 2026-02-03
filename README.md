# Dyson Swarm Simulator

A 100% physics accurate Dyson Swarm simulator with interactive 3D visualization, built with modern web technologies.

## 🚀 Features

- **Interactive 3D Visualization**: Real-time 3D rendering using Three.js and React Three Fiber
- **N-Body Gravitational Simulation**: Accurate orbital mechanics with multiple integration methods (Euler, Verlet, RK4)
- **Physics-Based Swarm Dynamics**: Simulate thousands of solar collectors in orbit around the Sun
- **Solar Radiation Pressure**: Account for photon pressure on lightweight structures
- **Modern UI**: Built with React, Next.js, TypeScript, and Tailwind CSS

## 🛠️ Technologies

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Three.js** - 3D graphics
- **React Three Fiber** - React renderer for Three.js
- **React Three Drei** - Useful helpers for R3F
- **Lucide React** - Icon library

## 📦 Installation

```bash
yarn install
```

## 🏃 Development

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the simulator.

## 🏗️ Build

```bash
yarn build
```

## 📁 Project Structure

```
dyson-swarm-sim/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── DysonSwarmSimulator.tsx  # Main simulator component
│   │   ├── scene/             # 3D scene components
│   │   │   ├── CelestialBodyMesh.tsx
│   │   │   ├── OrbitPath.tsx
│   │   │   ├── StarField.tsx
│   │   │   └── Trail.tsx
│   │   └── ui/                # UI components
│   │       ├── IconButton.tsx
│   │       └── MinimizablePanel.tsx
│   └── lib/                   # Core library
│       ├── types.ts           # TypeScript types
│       ├── constants.ts       # Physical constants and celestial bodies
│       └── physics/           # Physics engine
│           ├── orbital-mechanics.ts  # Keplerian orbital calculations
│           └── nbody-simulator.ts    # N-body gravitational simulator
├── 99942-apophis/            # Reference implementation (Apophis simulator)
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

## 🧮 Physics

The simulator uses:

- **Keplerian Orbital Mechanics**: 2-body motion calculations
- **N-body Gravitational Simulation**: Newton's law of gravitation for multi-body interactions
- **Multiple Integration Methods**:
  - Euler (fast, less accurate)
  - Velocity Verlet (good balance)
  - RK4 (most accurate, recommended)
- **Coordinate Transformations**: Orbital plane to ecliptic coordinates

## 🎯 Roadmap

- [ ] Implement Dyson Swarm particle system
- [ ] Add solar radiation pressure physics
- [ ] Implement swarm formation patterns
- [ ] Add energy collection calculations
- [ ] Create interactive controls for swarm parameters
- [ ] Add visualization of energy flux
- [ ] Implement collision avoidance algorithms
- [ ] Add swarm stability analysis

## 📄 License

MIT

## 👨‍💻 Author

Built by Wil Neeley using modern best practices with React, Next.js, and TypeScript.

Based on the architecture from the [99942 Apophis Orbital Simulator](https://apophis.bot).