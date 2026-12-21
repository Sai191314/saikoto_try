/**
 * SaiKoto Sakura Animation Engine
 * High-performance canvas-based Japanese Cherry Blossom simulation.
 * Features 3D petal flutter, wind drift, mouse turbulence, and customizable density.
 */

class SakuraEngine {
    constructor(options = {}) {
        this.canvas = null;
        this.ctx = null;
        this.petals = [];
        this.running = false;
        this.animationFrameId = null;
        this.wind = { x: 0.5, y: 1.2, turbulence: 0.8 };
        this.windAngle = 0;
        this.mouse = { x: -1000, y: -1000, active: false };
        
        // Settings with persistence
        this.settings = {
            enabled: localStorage.getItem('saikoto_sakura_enabled') !== 'false',
            density: localStorage.getItem('saikoto_sakura_density') || 'normal' // 'gentle', 'normal', 'blizzard'
        };
        
        this.densityCounts = {
            gentle: 24,
            normal: 45,
            blizzard: 85
        };

        this.init();
    }

    init() {
        // Create canvas if it does not exist
        let existing = document.getElementById('sakuraCanvas');
        if (existing) {
            this.canvas = existing;
        } else {
            this.canvas = document.createElement('canvas');
            this.canvas.id = 'sakuraCanvas';
            this.canvas.style.position = 'fixed';
            this.canvas.style.top = '0';
            this.canvas.style.left = '0';
            this.canvas.style.width = '100vw';
            this.canvas.style.height = '100vh';
            this.canvas.style.pointerEvents = 'none';
            this.canvas.style.zIndex = '1';
            this.canvas.style.opacity = '0.9';
            document.body.appendChild(this.canvas);
        }

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.mouse.active = true;
        });
        window.addEventListener('mouseleave', () => {
            this.mouse.active = false;
        });

        this.createPetals();

        if (this.settings.enabled) {
            this.start();
        } else {
            this.canvas.style.display = 'none';
        }
    }

    resize() {
        if (!this.canvas) return;
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    }

    createPetals() {
        this.petals = [];
        const count = this.densityCounts[this.settings.density] || 45;
        for (let i = 0; i < count; i++) {
            this.petals.push(this.createPetal(true));
        }
    }

    createPetal(randomY = false) {
        // Variety of petal colors: soft sakura pink, blush white, vibrant cherry blossom, gold shimmer
        const shades = [
            { r: 255, g: 183, b: 197, a: 0.75 }, // Classic Sakura Pink
            { r: 255, g: 154, b: 178, a: 0.85 }, // Deeper Rose
            { r: 255, g: 215, b: 228, a: 0.70 }, // Pale Blossom
            { r: 255, g: 110, b: 160, a: 0.65 }, // Vibrant Accent
            { r: 246, g: 200, b: 107, a: 0.55 }  // Rare Golden Petal
        ];
        const color = shades[Math.floor(Math.random() * shades.length)];

        return {
            x: Math.random() * (this.width || window.innerWidth),
            y: randomY ? Math.random() * (this.height || window.innerHeight) : -20 - Math.random() * 50,
            size: 9 + Math.random() * 11,
            aspect: 0.65 + Math.random() * 0.35,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.04,
            flip: Math.random() * Math.PI * 2,
            flipSpeed: 0.02 + Math.random() * 0.03,
            speedY: 0.9 + Math.random() * 1.5,
            speedX: (Math.random() - 0.2) * 0.8,
            color: color,
            curveFactor: 0.8 + Math.random() * 0.4
        };
    }

    start() {
        if (this.running) return;
        this.running = true;
        this.canvas.style.display = 'block';
        this.lastTime = performance.now();
        this.loop();
    }

    stop() {
        this.running = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        if (this.canvas) {
            this.ctx.clearRect(0, 0, this.width, this.height);
            this.canvas.style.display = 'none';
        }
    }

    toggle() {
        this.settings.enabled = !this.settings.enabled;
        localStorage.setItem('saikoto_sakura_enabled', this.settings.enabled);
        if (this.settings.enabled) {
            this.start();
        } else {
            this.stop();
        }
        return this.settings.enabled;
    }

    setDensity(density) {
        if (this.densityCounts[density]) {
            this.settings.density = density;
            localStorage.setItem('saikoto_sakura_density', density);
            this.createPetals();
        }
    }

    loop() {
        if (!this.running) return;

        this.ctx.clearRect(0, 0, this.width, this.height);

        this.windAngle += 0.008;
        const currentWindX = Math.cos(this.windAngle) * 0.7 + 0.5;

        for (let i = 0; i < this.petals.length; i++) {
            const p = this.petals[i];

            // Update rotation and 3D fluttering
            p.rotation += p.rotSpeed;
            p.flip += p.flipSpeed;

            // Physics drift
            p.y += p.speedY;
            p.x += p.speedX + currentWindX;

            // Mouse turbulence interaction (sway away from cursor)
            if (this.mouse.active) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const distSq = dx * dx + dy * dy;
                if (distSq < 18000) {
                    const force = (1 - distSq / 18000) * 2.5;
                    p.x += (dx > 0 ? 1 : -1) * force;
                    p.y += (dy > 0 ? 1 : -1) * (force * 0.6);
                    p.rotation += force * 0.05;
                }
            }

            // Draw petal
            this.drawPetal(p);

            // Recycle petal if off-screen
            if (p.y > this.height + 30 || p.x < -40 || p.x > this.width + 40) {
                this.petals[i] = this.createPetal(false);
            }
        }

        this.animationFrameId = requestAnimationFrame(() => this.loop());
    }

    drawPetal(p) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        
        // 3D vertical compression simulates spinning in air
        const flipScale = Math.sin(p.flip);
        ctx.scale(1, flipScale);

        const s = p.size;
        ctx.beginPath();
        
        // Beautiful organic cherry blossom petal curve with subtle notch
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.7 * p.curveFactor, -s * 0.6, s * 0.9, s * 0.2, 0, s);
        ctx.bezierCurveTo(-s * 0.9, s * 0.2, -s * 0.7 * p.curveFactor, -s * 0.6, 0, -s);

        const c = p.color;
        const grad = ctx.createRadialGradient(0, -s * 0.3, 1, 0, 0, s);
        grad.addColorStop(0, `rgba(${c.r + 20 > 255 ? 255 : c.r + 20}, ${c.g + 20 > 255 ? 255 : c.g + 20}, ${c.b + 20 > 255 ? 255 : c.b + 20}, ${c.a})`);
        grad.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a * 0.75})`);
        
        ctx.fillStyle = grad;
        ctx.shadowColor = `rgba(${c.r}, ${c.g}, ${c.b}, 0.3)`;
        ctx.shadowBlur = 4;
        ctx.fill();

        ctx.restore();
    }
}

// Auto-initialize on load
document.addEventListener('DOMContentLoaded', () => {
    window.sakura = new SakuraEngine();
});
