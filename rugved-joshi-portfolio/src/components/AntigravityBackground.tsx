import { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  baseX: number;
  baseY: number;
  speedY: number;
  speedX: number;
  angle: number;
  angleSpeed: number;
  color: string;
  alpha: number;
  targetAlpha: number;
  interactive: boolean;
  decay?: number;
}

export default function AntigravityBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: -1000, y: -1000, prevX: -1000, prevY: -1000, speed: 0 });
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    // Determine active theme from document.documentElement classes
    const checkTheme = () => {
      const isLight = document.documentElement.classList.contains('light');
      setIsLightMode(isLight);
    };

    checkTheme();

    // Create a MutationObserver to watch for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          checkTheme();
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let mouseActive = false;
    let mouseTimeout: ReturnType<typeof setTimeout>;

    const resizeCanvas = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      initParticles();
    };

    const getColors = () => {
      if (isLightMode) {
        return [
          'rgba(99, 102, 241, ',  // Indigo
          'rgba(168, 85, 247, ',  // Purple
          'rgba(14, 165, 233, ',  // Sky Blue
          'rgba(16, 185, 129, ',  // Emerald
        ];
      } else {
        return [
          'rgba(129, 140, 248, ', // Light Indigo
          'rgba(192, 132, 252, ', // Light Purple
          'rgba(56, 189, 248, ',  // Light Sky
          'rgba(52, 211, 153, ',  // Light Emerald
          'rgba(244, 63, 94, '    // Coral Pink
        ];
      }
    };

    const initParticles = () => {
      const isMobile = window.innerWidth < 768;
      const particleCount = isMobile ? 35 : 85;
      particles = [];
      const colors = getColors();

      // Core floating background particles
      for (let i = 0; i < particleCount; i++) {
        const size = Math.random() * 2.8 + 1.2;
        const colorPrefix = colors[Math.floor(Math.random() * colors.length)];
        const targetAlpha = Math.random() * 0.45 + 0.15;

        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          baseX: 0,
          baseY: 0,
          size,
          speedY: -(Math.random() * 0.7 + 0.3), // Float upwards (antigravity!)
          speedX: (Math.random() - 0.5) * 0.4,
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.02,
          color: colorPrefix,
          alpha: 0, // Fade-in initially
          targetAlpha,
          interactive: false
        });
      }
    };

    // Initialize
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track pointer dynamics
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let clientX = 0;
      let clientY = 0;

      if ('touches' in e) {
        if (e.touches.length > 0) {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
        } else {
          return;
        }
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      const rect = canvas.getBoundingClientRect();
      const pointerX = clientX - rect.left;
      const pointerY = clientY - rect.top;

      const prevX = pointerRef.current.x;
      const prevY = pointerRef.current.y;

      const dx = pointerX - prevX;
      const dy = pointerY - prevY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      pointerRef.current.speed = Math.min(distance * 0.4, 15);

      pointerRef.current.prevX = prevX;
      pointerRef.current.prevY = prevY;
      pointerRef.current.x = pointerX;
      pointerRef.current.y = pointerY;

      mouseActive = true;
      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        mouseActive = false;
        pointerRef.current.speed = 0;
      }, 100);

      // On active movement, spawn transient "stardust trail" particles
      // which rise quickly in an antigravity swirl trajectory
      const colors = getColors();
      if (Math.random() < 0.4 && distance > 1) {
        const size = Math.random() * 2 + 1;
        const colorPrefix = colors[Math.floor(Math.random() * colors.length)];
        particles.push({
          x: pointerX + (Math.random() - 0.5) * 16,
          y: pointerY + (Math.random() - 0.5) * 16,
          baseX: pointerX,
          baseY: pointerY,
          size,
          // Float up faster as a direct result of user interaction
          speedY: -(Math.random() * 1.5 + 1.2),
          speedX: (dx * 0.08) + (Math.random() - 0.5) * 0.6,
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.1,
          color: colorPrefix,
          alpha: 1,
          targetAlpha: 0,
          interactive: true,
          decay: Math.random() * 0.02 + 0.012
        });
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    // Animation Loop
    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const pointerX = pointerRef.current.x;
      const pointerY = pointerRef.current.y;
      const pointerSpeed = pointerRef.current.speed;
      const activeColors = getColors();

      // Dynamic Connection Lines (constellations)
      // Highlight coordinates close to each other for a modern neural tech grid look
      ctx.lineWidth = 0.5;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 1. Particle Alpha Transitions (fade in on spawn, fade out on interactive decay)
        if (p.interactive) {
          if (p.decay) p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            i--;
            continue;
          }
        } else {
          if (p.alpha < p.targetAlpha) {
            p.alpha += 0.01;
          }
        }

        // 2. Rising Autopilot Antigravity Float speed
        p.y += p.speedY;
        p.x += p.speedX;

        // Wave motion overlay
        p.angle += p.angleSpeed;
        p.x += Math.sin(p.angle) * 0.15;

        // 3. Pointer repel force!
        // Repels particles from pointer and shoots them up elegantly
        const dx = p.x - pointerX;
        const dy = p.y - pointerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const forceRadius = 150;

        if (dist < forceRadius) {
          const force = (forceRadius - dist) / forceRadius;
          
          // Directions away from pointer
          const dirX = dx / dist;
          const dirY = dy / dist;

          // Apply anti-gravity hover acceleration: push them away but mostly UPWARDS
          p.x += dirX * force * 1.8;
          p.y -= (0.5 * force) + (pointerSpeed * 0.08); // push UP further with mouse speed
          
          // Briefly increase size of glowing visual
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + force * 0.4), 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${p.alpha * (0.4 + force * 0.6)})`;
          ctx.fill();
        } else {
          // Normal particle render
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${Math.max(0, p.alpha)})`;
          ctx.fill();
        }

        // 4. Wrap around if background particle floats off screen
        if (!p.interactive) {
          if (p.y < -10) {
            p.y = window.innerHeight + 10;
            p.x = Math.random() * window.innerWidth;
            p.alpha = 0;
          }
          if (p.x < -10) {
            p.x = window.innerWidth + 10;
          } else if (p.x > window.innerWidth + 10) {
            p.x = -10;
          }
        }

        // 5. Connect close particles with subtle energy threads
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const cDx = p.x - p2.x;
          const cDy = p.y - p2.y;
          const cDist = Math.sqrt(cDx * cDx + cDy * cDy);

          if (cDist < 100) {
            const opacity = (100 - cDist) / 100 * 0.12 * Math.min(p.alpha, p2.alpha);
            ctx.strokeStyle = isLightMode ? `rgba(99, 102, 241, ${opacity})` : `rgba(129, 140, 248, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      clearTimeout(mouseTimeout);
    };
  }, [isLightMode]);

  return (
    <canvas
      id="antigravity-particles"
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-1000"
      style={{ opacity: isLightMode ? 0.35 : 0.6 }}
    />
  );
}
