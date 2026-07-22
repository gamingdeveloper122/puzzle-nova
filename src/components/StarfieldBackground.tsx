import React, { useEffect, useRef } from 'react';

interface StarfieldBackgroundProps {
  darkTheme?: boolean;
}

export const StarfieldBackground: React.FC<StarfieldBackgroundProps> = ({ darkTheme = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Generate stars
    const numStars = 150;
    const stars = Array.from({ length: numStars }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random(),
      speed: Math.random() * 0.02 + 0.005,
      color: ['#38bdf8', '#c084fc', '#fef08a', '#ffffff', '#22d3ee'][Math.floor(Math.random() * 5)],
    }));

    // Generate nebula clouds
    const nebulae = [
      { x: width * 0.2, y: height * 0.3, radius: 250, color: 'rgba(147, 51, 234, 0.12)' },
      { x: width * 0.8, y: height * 0.7, radius: 300, color: 'rgba(14, 165, 233, 0.10)' },
      { x: width * 0.5, y: height * 0.5, radius: 350, color: 'rgba(236, 72, 153, 0.08)' },
    ];

    let shootingStar: { x: number; y: number; dx: number; dy: number; len: number; life: number } | null = null;

    const render = () => {
      // Clear canvas with dark/light gradient
      if (darkTheme) {
        ctx.fillStyle = '#0b0618';
      } else {
        ctx.fillStyle = '#0f172a';
      }
      ctx.fillRect(0, 0, width, height);

      // Render Nebulae
      nebulae.forEach((neb) => {
        const grad = ctx.createRadialGradient(neb.x, neb.y, 10, neb.x, neb.y, neb.radius);
        grad.addColorStop(0, neb.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(neb.x, neb.y, neb.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Render & update stars
      stars.forEach((star) => {
        star.alpha += star.speed;
        if (star.alpha > 1 || star.alpha < 0.2) {
          star.speed = -star.speed;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0.1, Math.min(1, star.alpha));
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Spawn shooting star randomly
      if (!shootingStar && Math.random() < 0.008) {
        shootingStar = {
          x: Math.random() * width,
          y: Math.random() * (height * 0.5),
          dx: (Math.random() * 4 + 4),
          dy: (Math.random() * 2 + 2),
          len: Math.random() * 80 + 40,
          life: 0,
        };
      }

      if (shootingStar) {
        shootingStar.x += shootingStar.dx;
        shootingStar.y += shootingStar.dy;
        shootingStar.life += 1;

        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.dx * 10, shootingStar.y - shootingStar.dy * 10);
        ctx.stroke();
        ctx.restore();

        if (shootingStar.life > 40 || shootingStar.x > width || shootingStar.y > height) {
          shootingStar = null;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [darkTheme]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 w-full h-full" />;
};
