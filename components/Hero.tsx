"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import React from "react";

const TYPEWRITER_TOKENS = [
    { text: "\n    ", color: "text-white" },
    { text: "animarValor", color: "text-red-500" },
    { text: ": (v) => {", color: "text-white" },
    { text: "\n        motor.iniciar({", color: "text-gray-300" },
    { text: "\n            hacia: v,", color: "text-gray-300" },
    { text: "\n            suavizado: 'rapido'", color: "text-gray-300" },
    { text: "\n        });", color: "text-gray-300" },
    { text: "\n    }", color: "text-white" }
] as const;

const FULL_TEXT = TYPEWRITER_TOKENS.map((t) => t.text).join("");

const TypewriterBlock = () => {
    const [textIndex, setTextIndex] = React.useState(0);
    const [isDeleting, setIsDeleting] = React.useState(false);

    React.useEffect(() => {
        const handleTyping = () => {
            setTextIndex((prev) => {
                if (!isDeleting && prev < FULL_TEXT.length) return prev + 1;
                if (isDeleting && prev > 0) return prev - 1;
                return prev;
            });
        };

        let timer: ReturnType<typeof setTimeout>;
        if (!isDeleting && textIndex === FULL_TEXT.length) {
            timer = setTimeout(() => setIsDeleting(true), 3000);
        } else if (isDeleting && textIndex === 0) {
            timer = setTimeout(() => setIsDeleting(false), 1000);
        } else {
            const speed = isDeleting ? 20 : 35;
            timer = setTimeout(handleTyping, speed);
        }
        return () => clearTimeout(timer);
    }, [textIndex, isDeleting]);

    const renderContent = () => {
        let currentLength = 0;
        const result = [];
        for (let i = 0; i < TYPEWRITER_TOKENS.length; i++) {
            const token = TYPEWRITER_TOKENS[i];
            if (textIndex >= currentLength + token.text.length) {
                result.push(
                    <span key={i} className={token.color} style={{ whiteSpace: "pre-wrap" }}>
                        {token.text}
                    </span>
                );
                currentLength += token.text.length;
            } else if (textIndex > currentLength) {
                const slice = token.text.slice(0, textIndex - currentLength);
                result.push(
                    <span key={i} className={token.color} style={{ whiteSpace: "pre-wrap" }}>
                        {slice}
                    </span>
                );
                break;
            } else break;
        }
        return result;
    };

    return (
        <div className="grid font-mono text-[11px] sm:text-xs xl:text-sm leading-relaxed">
            {/* Ghost text reserves exact height across all widths to prevent layout shift */}
            <div aria-hidden="true" className="invisible select-none [grid-area:1/1]">
                {TYPEWRITER_TOKENS.map((token, i) => (
                    <span key={i} style={{ whiteSpace: "pre-wrap" }}>
                        {token.text}
                    </span>
                ))}
            </div>
            <div className="[grid-area:1/1]">
                {renderContent()}
                <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="inline-block w-2 h-4 align-middle bg-red-500 ml-1"
                />
            </div>
        </div>
    );
};

const VisualMockup = () => (
    <div className="relative w-full max-w-[520px] lg:max-w-full mx-auto">
        {/* Main Card */}
        <div className="relative z-10 w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col p-5 sm:p-6 pb-7 gap-5">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-red-500/10 blur-[120px] rounded-full -z-10 pointer-events-none" />

            {/* Window Controls */}
            <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/40" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/40" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/40" />
            </div>

            {/* Code Content Simulation */}
            <div className="space-y-3 font-mono text-[11px] sm:text-xs xl:text-sm overflow-hidden break-words">
                <div className="flex flex-wrap gap-x-2">
                    <span className="text-sky-400">const</span>
                    <span className="text-white">desarrollador</span>
                    <span className="text-white">=</span>
                    <span className="text-yellow-400">{"{"}</span>
                </div>
                <div className="pl-3 sm:pl-5 space-y-1.5">
                    <div>
                        <span className="text-zinc-400 font-bold italic">
                            {"// Apasionado por la automatización inteligente"}
                        </span>
                    </div>
                    <div>
                        <span className="text-red-400">rol:</span>
                        <span className="text-emerald-400"> &quot;Desarrollador web Full Stack &amp; IA&quot;</span>,
                    </div>
                    <div>
                        <span className="text-red-400">especialidad:</span>
                        <span className="text-emerald-400"> [&quot;Desarrollo web&quot;, &quot;Agentes de IA&quot;, &quot;Automatización de procesos con IA&quot;]</span>,
                    </div>
                    <div>
                        <span className="text-red-400">enfoque:</span>
                        <span className="text-emerald-400"> &quot;Soluciones digitales de alto impacto&quot;</span>,
                    </div>

                    {/* Animated Typewriter Block */}
                    <TypewriterBlock />
                </div>
                <div className="text-yellow-400">{"};"}</div>

                <div className="pt-2 text-zinc-400 italic">
                    {"// Optimizado para escalabilidad"} <br />
                    <span className="text-sky-400">export default</span> construir(desarrollador);
                </div>
            </div>
        </div>
    </div>
);

export default function Hero() {
    return (
        <section id="inicio" className="relative w-full min-h-dvh text-white flex items-center overflow-hidden pt-24 pb-16 lg:pt-24 lg:pb-12">
            <div className="container mx-auto px-4 md:px-8 lg:max-w-5xl xl:max-w-6xl 2xl:max-w-7xl relative z-10 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-10 xl:gap-14 items-center">
                    <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="space-y-6 md:space-y-8 w-full"
                        >
                            <h1 className="font-black tracking-tighter leading-[0.9] uppercase flex flex-col items-center lg:items-start select-none">
                                <span className="text-2xl xl:text-3xl text-white/90 mb-3">Jhon Gonzalez.</span>
                                <span className="text-[clamp(2.35rem,10.5vw,3rem)] sm:text-5xl lg:text-[2.85rem] xl:text-[3.35rem] 2xl:text-[4.25rem] text-white/30">Desarrollador</span>
                                <span className="text-[clamp(3.15rem,14vw,3.85rem)] sm:text-6xl lg:text-[3.4rem] xl:text-[4rem] 2xl:text-[4.75rem] text-white">Full Stack</span>
                                <span className="text-[clamp(3.15rem,14vw,3.85rem)] sm:text-6xl lg:text-[3.4rem] xl:text-[4rem] 2xl:text-[4.75rem] text-white">&amp; IA.</span>
                            </h1>

                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                                className="text-base sm:text-lg lg:text-base xl:text-lg 2xl:text-xl text-zinc-300 max-w-lg lg:max-w-md xl:max-w-lg 2xl:max-w-xl mx-auto lg:mx-0 leading-relaxed"
                            >
                                Transformo ideas en ecosistemas digitales. Especialista en <span className="text-white font-bold">Arquitecturas Full Stack, Agentes de IA y Automatizaciones inteligentes</span> que escalan operaciones sin límites.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
                                className="flex flex-col sm:flex-row gap-4 pt-2 sm:pt-4 justify-center lg:justify-start items-center w-full"
                            >
                                <Link
                                    href="#proyectos"
                                    className="inline-flex items-center justify-center w-[210px] sm:w-auto px-6 py-3.5 sm:px-8 sm:py-4 lg:px-7 lg:py-3.5 xl:px-8 xl:py-4 bg-transparent border-2 border-white/20 text-white font-bold rounded-xl hover:bg-white hover:text-black transition-all hover:scale-105 active:scale-95 text-sm sm:text-base xl:text-lg sm:min-w-[200px] tracking-tight uppercase cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    Ver proyectos
                                </Link>

                                <Link
                                    href="https://wa.me/573004435894"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center w-[210px] sm:w-auto px-6 py-3.5 sm:px-8 sm:py-4 lg:px-7 lg:py-3.5 xl:px-8 xl:py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 text-sm sm:text-base xl:text-lg sm:min-w-[200px] tracking-tight uppercase cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    Hablemos
                                </Link>
                            </motion.div>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, delay: 0.2, ease: "easeOut" }}
                        className="flex items-center justify-center w-full"
                    >
                        <VisualMockup />
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
