"use client";

import React, { useEffect, useRef } from "react";

const PARTICLE_COLORS = ["#ef4444", "#f87171", "#333333"] as const;

class Particle {
    x = 0;
    y = 0;
    vx = 0;
    vy = 0;
    r = 1.4;
    c = PARTICLE_COLORS[0] as string;

    constructor(width: number, height: number) {
        this.reset(width, height);
    }

    reset(width: number, height: number) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.25;
        this.vy = (Math.random() - 0.5) * 0.25;
        this.r = 1 + Math.random() * 1.4;
        this.c = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
    }

    clamp(width: number, height: number) {
        if (this.x < 0) this.x = 0;
        else if (this.x > width) this.x = width;
        if (this.y < 0) this.y = 0;
        else if (this.y > height) this.y = height;
    }

    update(width: number, height: number, mouse: { x: number | null; y: number | null }) {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x <= 0) {
            this.x = 0;
            this.vx = Math.abs(this.vx);
        } else if (this.x >= width) {
            this.x = width;
            this.vx = -Math.abs(this.vx);
        }

        if (this.y <= 0) {
            this.y = 0;
            this.vy = Math.abs(this.vy);
        } else if (this.y >= height) {
            this.y = height;
            this.vy = -Math.abs(this.vy);
        }

        if (mouse.x !== null && mouse.y !== null) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            if (Math.abs(dx) < 150 && Math.abs(dy) < 150) {
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d > 0.001 && d < 150) {
                    this.x -= dx / d;
                    this.y -= dy / d;
                    this.clamp(width, height);
                }
            }
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.c;
        ctx.fill();
    }
}

export default function Background() {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const cnt = window.innerWidth < 768 ? 16 : 30;
        const particles: Particle[] = [];
        const mouse: { x: number | null; y: number | null } = { x: null, y: null };

        let w = 0;
        let h = 0;
        let lastWidth = 0;
        let lastHeight = 0;
        let animationFrameId: number | null = null;

        const renderFrame = (advancePhysics: boolean) => {
            if (w === 0 || h === 0) return;
            ctx.clearRect(0, 0, w, h);

            for (let i = 0; i < particles.length; i++) {
                if (advancePhysics) {
                    particles[i].update(w, h, mouse);
                }
                particles[i].draw(ctx);
            }

            ctx.lineWidth = 0.6;
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const dx = particles[a].x - particles[b].x;
                    const dy = particles[a].y - particles[b].y;
                    if (Math.abs(dx) > 120 || Math.abs(dy) > 120) continue;

                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 120) {
                        const alpha = (1 - d / 120) * 0.45;
                        ctx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        };

        const applyCanvasSize = (force: boolean) => {
            const nextWidth = container.clientWidth || window.innerWidth;
            const nextHeight = container.clientHeight || window.innerHeight;

            if (!force && nextWidth === lastWidth && Math.abs(nextHeight - lastHeight) < 180) {
                return;
            }

            lastWidth = nextWidth;
            lastHeight = nextHeight;
            w = nextWidth;
            h = nextHeight;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (particles.length === 0) {
                for (let i = 0; i < cnt; i++) {
                    particles.push(new Particle(w, h));
                }
            } else {
                for (let i = 0; i < particles.length; i++) {
                    particles[i].clamp(w, h);
                }
            }

            renderFrame(false);
        };

        applyCanvasSize(true);

        const handleResize = () => applyCanvasSize(false);

        const handleMouseMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        };

        const handleMouseLeave = () => {
            mouse.x = null;
            mouse.y = null;
        };

        const loop = () => {
            renderFrame(true);
            animationFrameId = requestAnimationFrame(loop);
        };

        const startLoop = () => {
            if (prefersReducedMotion || document.hidden || animationFrameId !== null) return;
            animationFrameId = requestAnimationFrame(loop);
        };

        const stopLoop = () => {
            if (animationFrameId !== null) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopLoop();
            } else {
                renderFrame(false);
                startLoop();
            }
        };

        window.addEventListener("resize", handleResize, { passive: true });
        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        window.addEventListener("mouseleave", handleMouseLeave, { passive: true });
        window.addEventListener("blur", handleMouseLeave, { passive: true });
        document.addEventListener("visibilitychange", handleVisibilityChange);

        if (!prefersReducedMotion) {
            startLoop();
        }

        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseleave", handleMouseLeave);
            window.removeEventListener("blur", handleMouseLeave);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            stopLoop();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="fixed top-0 left-0 w-full h-[100lvh] min-h-screen z-0 bg-[#0e0e0e] pointer-events-none"
            style={{ transform: "translate3d(0, 0, 0)", backfaceVisibility: "hidden" }}
        >
            <canvas
                ref={canvasRef}
                className="block w-full h-full pointer-events-none"
            />
        </div>
    );
}
