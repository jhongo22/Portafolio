"use client";

import { motion } from "framer-motion";
import {
    Code2,
    Cpu,
    Database,
    Globe,
    Layers,
    Zap,
    Search
} from "lucide-react";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

const IconMap = {
    Globe,
    Cpu,
    Database,
    Layers,
    Zap,
    Code2,
    Search
};

interface ServiceCardProps {
    title: string;
    description: string;
    iconName: keyof typeof IconMap;
    color: string;
    lottiePath: string;
    index: number;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const subscribeReducedMotion = (callback: () => void) => {
    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    mediaQuery.addEventListener("change", callback);
    return () => mediaQuery.removeEventListener("change", callback);
};

const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getReducedMotionServerSnapshot = () => false;

export default function ServiceCard({ title, description, iconName, color, lottiePath, index }: ServiceCardProps) {
    const Icon = IconMap[iconName] || Globe;
    const cardRef = useRef<HTMLDivElement>(null);
    const [shouldLoadLottie, setShouldLoadLottie] = useState(false);
    const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null);
    const prefersReducedMotion = useSyncExternalStore(
        subscribeReducedMotion,
        getReducedMotionSnapshot,
        getReducedMotionServerSnapshot
    );

    useEffect(() => {
        const el = cardRef.current;
        if (!el || shouldLoadLottie) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoadLottie(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "200px" }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [shouldLoadLottie]);

    useEffect(() => {
        if (!shouldLoadLottie || !lottiePath) return;

        const controller = new AbortController();
        fetch(encodeURI(lottiePath), { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json() as Promise<Record<string, unknown>>;
            })
            .then((data) => setAnimationData(data))
            .catch((err: unknown) => {
                if (err instanceof Error && err.name === "AbortError") return;
                console.error("Error loading Lottie:", err);
            });

        return () => controller.abort();
    }, [shouldLoadLottie, lottiePath]);

    return (
        <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ delay: index * 0.08, duration: 0.4 }}
            className="group p-6 sm:p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all duration-300 flex flex-col items-start gap-4 relative overflow-hidden h-full min-h-[260px] sm:min-h-[280px] shadow-xl"
        >
            <div className={`p-3 rounded-xl bg-black/40 border border-white/10 group-hover:scale-110 transition-transform duration-300 ${color} relative z-10`}>
                <Icon className="w-6 h-6" />
            </div>

            <div className="relative z-10 flex flex-col gap-2 w-full pb-16 sm:pb-14 pr-2 sm:pr-6">
                <h3 className="text-xl font-black uppercase tracking-tighter text-white mt-2 group-hover:text-red-400 transition-colors">
                    {title}
                </h3>
                <p className="text-zinc-300 leading-relaxed text-sm lg:text-base">
                    {description}
                </p>
            </div>

            {/* Subtle Gradient to prevent text clash */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-black/10 to-black/60 pointer-events-none z-[1]" />

            {/* Lottie Animation at Bottom Right */}
            {animationData && (
                <div
                    aria-hidden="true"
                    className="absolute -bottom-2 -right-2 w-28 h-28 sm:w-32 sm:h-32 opacity-65 group-hover:opacity-95 group-hover:scale-110 transition-all duration-500 pointer-events-none z-0"
                >
                    <Lottie
                        animationData={animationData}
                        loop={!prefersReducedMotion}
                        autoplay={!prefersReducedMotion}
                    />
                </div>
            )}
        </motion.div>
    );
}
