"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, Sparkle, ArrowUpRight } from "lucide-react";
import { Project } from "../data/projects";

interface ProjectCardProps {
    project: Project;
    onImageClick: (imageIndex: number) => void;
    viewMode: "grid" | "list";
    index: number;
}

const ProjectCard = React.memo(({ project, onImageClick, viewMode, index }: ProjectCardProps) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(cardRef, { margin: "100px" });

    const [isFlipped, setIsFlipped] = useState(false);
    const [cardImageIndex, setCardImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isAutoplayDisabled, setIsAutoplayDisabled] = useState(false);

    // Memoize split description to avoid re-calculating on every render
    const descriptionLines = React.useMemo(() => project.description.split("\n"), [project.description]);
    const shortDescription = React.useMemo(
        () => descriptionLines[0].replace(/🩺|🚀|📊|🏡|👕|📍|🌮|🧠|🍔|🏥|📝|☁️/g, "").trim(),
        [descriptionLines]
    );

    useEffect(() => {
        if (!isInView || isFlipped || isAutoplayDisabled || project.images.length <= 1) {
            return;
        }

        const shouldRun = viewMode === "list" || isHovered;
        if (!shouldRun) {
            return;
        }

        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        if (!isDesktop) return;

        const timer = setTimeout(() => {
            setCardImageIndex((prev) => (prev + 1) % project.images.length);
        }, 3000);

        return () => clearTimeout(timer);
    }, [cardImageIndex, isHovered, isInView, viewMode, isFlipped, isAutoplayDisabled, project.images.length]);

    const nextCardImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsAutoplayDisabled(true);
        setCardImageIndex((prev) => (prev + 1) % project.images.length);
    };

    const prevCardImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsAutoplayDisabled(true);
        setCardImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
    };

    const toggleFlip = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsFlipped(!isFlipped);
    };

    return (
        <div
            ref={cardRef}
            className={`relative w-full group ${
                viewMode === "list"
                    ? "min-h-fit overflow-visible"
                    : "transition-all duration-1000 [perspective:1500px] h-[490px]"
            }`}
        >
            <motion.div
                initial={false}
                animate={viewMode === "grid" ? { rotateY: isFlipped ? 180 : 0 } : { rotateY: 0 }}
                transition={{ duration: 0.8, ease: "circOut" }}
                className={`w-full h-full ${viewMode === "grid" ? "[transform-style:preserve-3d]" : ""}`}
            >
                {/* FRONT SIDE */}
                <div
                    aria-hidden={viewMode === "grid" && isFlipped}
                    className={
                        viewMode === "list"
                            ? `w-full flex flex-col lg:flex-row gap-8 md:gap-12 lg:gap-16 transition-all items-center bg-transparent border-none ${
                                  index % 2 !== 0 ? "lg:flex-row-reverse" : ""
                              }`
                            : `absolute inset-0 w-full h-full [backface-visibility:hidden] bg-zinc-900/40 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-2xl ${
                                  isFlipped ? "pointer-events-none" : ""
                              }`
                    }
                >
                    {/* Image Container */}
                    <div
                        className={
                            viewMode === "list"
                                ? "relative overflow-hidden group/card-img w-full lg:w-[48%] aspect-video rounded-3xl border border-white/10 shadow-2xl transition-transform duration-700 hover:scale-[1.01]"
                                : "relative h-[200px] w-full overflow-hidden shrink-0"
                        }
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        <button
                            type="button"
                            onClick={() => onImageClick(cardImageIndex)}
                            aria-label={`Ver galería ampliada de ${project.title}`}
                            className="absolute inset-0 z-0 w-full h-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                            <Image
                                src={project.images[cardImageIndex]}
                                alt={project.title}
                                fill
                                className="object-cover"
                                sizes={
                                    viewMode === "list"
                                        ? "(max-width: 1024px) 100vw, 48vw"
                                        : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                }
                            />
                        </button>

                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent pointer-events-none z-10" />

                        {/* Tech Badges */}
                        <div className="absolute top-4 left-4 flex flex-wrap gap-1.5 z-10 pointer-events-none">
                            {project.stack.slice(0, 3).map((tech, i) => (
                                <span
                                    key={i}
                                    className="px-2.5 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-wider text-zinc-300"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>

                        {/* Image Counter Badge */}
                        {project.images.length > 1 && (
                            <div className="absolute bottom-3 right-3 z-10 pointer-events-none px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 font-mono text-[10px] font-bold text-zinc-200">
                                {cardImageIndex + 1} / {project.images.length}
                            </div>
                        )}

                        {/* Navigation Arrows (Siblings, not nested buttons) */}
                        {project.images.length > 1 && (
                            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-3 z-20 pointer-events-none">
                                <button
                                    type="button"
                                    onClick={prevCardImage}
                                    aria-label={`Imagen anterior de ${project.title}`}
                                    className="pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md border border-white/15 hover:bg-white hover:text-black transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={nextCardImage}
                                    aria-label={`Siguiente imagen de ${project.title}`}
                                    className="pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md border border-white/15 hover:bg-white hover:text-black transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Content Brief */}
                    <div
                        className={
                            viewMode === "list"
                                ? "flex flex-col flex-grow justify-center py-2 lg:py-4 lg:w-[52%] w-full"
                                : "flex flex-col flex-grow p-6 text-left overflow-hidden"
                        }
                    >
                        {viewMode === "list" && (
                            <div className="flex items-center gap-4 mb-4">
                                <span className="text-red-500 font-black text-xl tracking-tighter">
                                    #{String(index + 1).padStart(2, "0")}
                                </span>
                                <div className="h-px w-8 bg-red-500/30" />
                                <span className="text-zinc-400 font-bold uppercase tracking-[0.2em] text-[10px]">
                                    {project.category === "web" ? "Desarrollo Web" : "IA & Automatización"}
                                </span>
                            </div>
                        )}

                        <div className="flex flex-col mb-3">
                            <h3
                                className={`font-black text-white uppercase tracking-tighter ${
                                    viewMode === "list"
                                        ? "text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight"
                                        : "text-lg leading-snug line-clamp-2 transition-colors group-hover:text-red-400"
                                }`}
                            >
                                {project.title}
                            </h3>
                        </div>

                        <div className={`space-y-4 ${viewMode === "list" ? "max-w-xl" : ""}`}>
                            <p
                                className={`text-zinc-300 leading-relaxed ${
                                    viewMode === "list" ? "text-base md:text-lg" : "text-sm line-clamp-2"
                                }`}
                            >
                                {shortDescription}
                            </p>

                            {viewMode === "list" && (
                                <div className="space-y-2 py-2 sm:py-4">
                                    {descriptionLines.slice(1).map((line, i) => {
                                        const trimmedLine = line.trim();
                                        if (!trimmedLine) return null;

                                        return (
                                            <div key={i} className="flex gap-3 items-start">
                                                {trimmedLine.startsWith("✅") ? (
                                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                                                ) : (
                                                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-600 mt-2 shrink-0 opacity-50" />
                                                )}
                                                <span className="text-zinc-300 text-sm md:text-base font-medium">
                                                    {trimmedLine.startsWith("✅")
                                                        ? trimmedLine.replace("✅", "").trim()
                                                        : trimmedLine}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {viewMode === "list" && (
                            <div className="flex flex-wrap gap-2 mb-8 mt-2">
                                {project.stack.map((tech, i) => (
                                    <span
                                        key={i}
                                        className="px-3 py-1 bg-white/5 text-zinc-300 rounded-lg text-[10px] font-bold uppercase tracking-widest border border-white/10"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-4 w-full mt-auto pt-4">
                            {viewMode === "list" && project.link && (
                                <Link
                                    href={project.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-3 bg-white text-black hover:bg-red-500 hover:text-white py-4 px-8 sm:px-10 rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] transition-all duration-300 group/btn-visit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 cursor-pointer"
                                >
                                    Visitar Sitio
                                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover/btn-visit:translate-x-0.5 group-hover/btn-visit:-translate-y-0.5" />
                                </Link>
                            )}

                            {viewMode === "grid" && (
                                <button
                                    type="button"
                                    onClick={toggleFlip}
                                    className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 min-h-[44px]"
                                >
                                    Ver Detalles
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* BACK SIDE (Only in Grid View) */}
                {viewMode === "grid" && (
                    <div
                        aria-hidden={!isFlipped}
                        className={`absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-zinc-900 backdrop-blur-3xl border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col shadow-2xl overflow-hidden ${
                            !isFlipped ? "pointer-events-none" : ""
                        }`}
                    >
                        <div className="flex justify-between items-start gap-3 mb-5">
                            <h3 className="text-xl font-black text-white uppercase tracking-tighter leading-snug line-clamp-2">
                                {project.title}
                            </h3>
                            <div className="p-2 rounded-lg bg-red-500/10 text-red-500 shrink-0">
                                <Sparkle className="w-5 h-5" />
                            </div>
                        </div>

                        <div className="flex-grow space-y-3.5 overflow-y-auto custom-red-scrollbar pr-2 pb-4">
                            {descriptionLines.map((line, i) => {
                                if (line.trim().startsWith("✅")) {
                                    return (
                                        <div key={i} className="flex gap-3 items-start group/line">
                                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0 group-hover/line:scale-125 transition-transform shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                                            <span className="text-zinc-300 text-sm font-medium leading-relaxed">
                                                {line.replace("✅", "").trim()}
                                            </span>
                                        </div>
                                    );
                                }
                                return null;
                            })}
                        </div>

                        <div className="mt-auto pt-5 border-t border-white/5 flex gap-3">
                            {project.link && (
                                <Link
                                    href={project.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-grow flex items-center justify-center gap-2 bg-red-500 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-[0_10px_20px_rgba(239,68,68,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 min-h-[44px]"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    Sitio
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={toggleFlip}
                                className="flex-grow flex items-center justify-center gap-2 bg-white/5 text-zinc-300 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 cursor-pointer min-h-[44px]"
                            >
                                Volver
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>

            {/* Background Glow Effect (Only in Grid View) */}
            {viewMode === "grid" && (
                <div className="absolute -inset-4 bg-red-500/5 rounded-[40px] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-20 pointer-events-none" />
            )}
        </div>
    );
});

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
