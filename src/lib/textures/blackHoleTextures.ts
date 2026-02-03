import * as THREE from "three";

/**
 * Generate a procedural galaxy background texture
 * Creates a starfield with nebula-like clouds
 */
export function createGalaxyTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    // Black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add nebula clouds
    for (let i = 0; i < 8; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 200 + 100;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        const hue = Math.random() * 60 + 200; // Blue to purple range
        gradient.addColorStop(0, `hsla(${hue}, 80%, 50%, 0.15)`);
        gradient.addColorStop(0.5, `hsla(${hue}, 70%, 40%, 0.08)`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Add stars
    for (let i = 0; i < 3000; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const brightness = Math.random();
        const size = Math.random() * 1.5 + 0.5;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Add some brighter stars
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 2 + 1;
        const hue = Math.random() * 60 + 180; // Blue-ish stars
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
        gradient.addColorStop(0, `hsl(${hue}, 100%, 90%)`);
        gradient.addColorStop(0.5, `hsla(${hue}, 100%, 70%, 0.5)`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size * 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    
    return texture;
}

/**
 * Generate a procedural accretion disk texture
 * Creates a radial gradient with turbulent patterns simulating hot plasma
 *
 * Physics: Accretion disk temperature follows T ∝ r^(-3/4) (Shakura-Sunyaev model)
 * Inner regions are hotter (white-hot) and outer regions cooler (orange-red)
 */
export function createAccretionDiskTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Get image data once for performance
    const imageData = ctx.createImageData(canvas.width, canvas.height);

    // Create radial gradient from center
    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const dx = x - canvas.width / 2;
            const dy = y - canvas.height / 2;
            const dist = Math.sqrt(dx * dx + dy * dy) / (canvas.width / 2);
            const angle = Math.atan2(dy, dx);

            // Turbulence using multiple sine waves (simulates plasma instabilities)
            const turbulence =
                Math.sin(angle * 5 + dist * 10) * 0.3 +
                Math.sin(angle * 11 + dist * 7) * 0.2 +
                Math.sin(angle * 17 - dist * 13) * 0.1;

            // Radial falloff with turbulence
            let intensity = (1.0 - dist) * (0.7 + turbulence);
            intensity = Math.max(0, Math.min(1, intensity));

            // Color based on distance (hotter = whiter, cooler = redder)
            let r, g, b;
            if (dist < 0.3) {
                // Inner region - white hot
                r = 255;
                g = 255;
                b = 200 + intensity * 55;
            } else if (dist < 0.6) {
                // Middle region - yellow-orange
                r = 255;
                g = 180 + intensity * 75;
                b = 100 + intensity * 100;
            } else {
                // Outer region - orange-red
                r = 255;
                g = 100 + intensity * 80;
                b = 50 + intensity * 50;
            }

            const alpha = intensity * 255;

            const index = (y * canvas.width + x) * 4;
            imageData.data[index] = r;
            imageData.data[index + 1] = g;
            imageData.data[index + 2] = b;
            imageData.data[index + 3] = alpha;
        }
    }

    // Put image data once after loop
    ctx.putImageData(imageData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    return texture;
}

