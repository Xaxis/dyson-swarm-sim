/**
 * Black Hole Gravitational Lensing Shader
 *
 * Simplified but visually accurate black hole rendering
 * Shows gravitational lensing, accretion disk, and event horizon
 */

export const blackHoleVertexShader = `
varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const blackHoleFragmentShader = `
#define M_PI 3.141592653589793

uniform vec2 resolution;
uniform float time;
uniform sampler2D galaxyTexture;
uniform sampler2D accretionDiskTexture;
uniform float schwarzschildRadius;

varying vec2 vUv;

void main() {
    // UV coordinates from -1 to 1
    vec2 uv = (vUv - 0.5) * 2.0;

    // Distance from center
    float dist = length(uv);

    // Discard pixels outside the visible area to avoid square clipping
    float maxRadius = 1.0;
    if (dist > maxRadius) {
        discard;
    }

    // Physics-accurate radii (all relative to Schwarzschild radius)
    // schwarzschildRadius uniform is normalized to 1.0 for shader calculations
    float Rs = 0.15; // Event horizon visualization size (normalized for display)
    float photonSphere = Rs * 1.5;  // Photon sphere at 1.5 Rs (physics-accurate)
    float isco = Rs * 3.0;           // ISCO (Innermost Stable Circular Orbit) at 3 Rs
    float diskInner = isco;          // Accretion disk starts at ISCO
    float diskOuter = Rs * 6.0;      // Accretion disk extends to ~6 Rs (realistic range)

    vec4 color = vec4(0.0);

    // Event horizon - pure black (nothing escapes)
    if (dist < Rs) {
        color = vec4(0.0, 0.0, 0.0, 1.0);
    }
    // Photon sphere - bright ring where photons orbit
    else if (dist < photonSphere) {
        float ring = 1.0 - abs(dist - photonSphere) / (photonSphere - Rs);
        color = vec4(1.0, 1.0, 1.0, ring * 0.5);
    }
    // Accretion disk
    else if (dist < diskOuter) {
        float angle = atan(uv.y, uv.x);

        // Disk texture coordinates
        vec2 diskCoord = vec2(
            (dist - diskInner) / (diskOuter - diskInner),
            angle / (2.0 * M_PI) + 0.5 + time * 0.05
        );

        // Sample disk texture
        vec4 diskColor = texture2D(accretionDiskTexture, diskCoord);

        // Fade at edges
        float diskFade = smoothstep(diskInner, diskInner + 0.05, dist) *
                         smoothstep(diskOuter, diskOuter - 0.1, dist);

        // Temperature gradient (hotter = whiter, cooler = redder)
        float temp = 1.0 - (dist - diskInner) / (diskOuter - diskInner);
        vec3 tempColor;
        if (temp > 0.7) {
            tempColor = vec3(1.0, 1.0, 0.9); // White-hot
        } else if (temp > 0.4) {
            tempColor = vec3(1.0, 0.9, 0.5); // Yellow
        } else {
            tempColor = vec3(1.0, 0.5, 0.2); // Orange-red
        }

        color.rgb = diskColor.rgb * tempColor * diskFade * 1.5;
        color.a = diskFade;
    }
    // Gravitational lensing - distort background
    else {
        // Physics-based gravitational lensing
        // Deflection angle approximation: α ≈ 4GM/(c²r) = 2Rs/r
        // For small angles: apparent position shifts by α
        float deflectionAngle = 2.0 * Rs / dist;

        // Apply lensing distortion - light bends toward black hole
        vec2 lensedUV = uv * (1.0 + deflectionAngle);

        // Convert to sphere map coordinates for background texture
        float phi = atan(lensedUV.y, lensedUV.x);
        float theta = length(lensedUV) * M_PI * 0.5;

        vec2 bgCoord = vec2(
            phi / (2.0 * M_PI) + 0.5,
            theta / M_PI
        );

        vec4 bgColor = texture2D(galaxyTexture, bgCoord);

        // Dimming due to distance and lensing
        float brightness = 0.7 + 0.3 * (1.0 - deflectionAngle);
        color = bgColor * brightness;
    }

    // Add glow around event horizon (from hot accretion disk)
    if (dist > Rs && dist < photonSphere * 1.5) {
        float glow = 1.0 - (dist - Rs) / (photonSphere * 1.5 - Rs);
        // Orange-yellow glow from hot plasma
        color.rgb += vec3(1.0, 0.8, 0.5) * glow * glow * 0.3;
    }

    gl_FragColor = color;
}
`;

