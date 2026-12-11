"use client";

import React, { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { projects, Project, ProjectCategory } from "../data/projects";
import ProjectCard from "./ProjectCard";

type FilterCategory = "all" | ProjectCategory;

const FILTER_OPTIONS: { id: FilterCategory; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "web", label: "Desarrollo Web" },
    { id: "automatizacion", label: "IA & Automatización" },
];

const emptySubscribe = () => () => {};

export default function ProjectGallery() {
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [viewMode, setViewMode] = useState<"grid" | "list">("list");
    const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");
    const touchStartX = useRef<number | null>(null);

    const mounted = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );

    // Ensure mobile/tablet never remains stuck in desktop grid mode if window resizes
    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 1024px)");
        const handleMediaChange = () => {
            if (!mediaQuery.matches) {
                setViewMode("list");
            }
        };
        mediaQuery.addEventListener("change", handleMediaChange);
        return () => mediaQuery.removeEventListener("change", handleMediaChange);
    }, []);

    const filteredProjects = React.useMemo(
        () =>
            activeCategory === "all"
                ? projects
                : projects.filter((p) => p.category === activeCategory),
        [activeCategory]
    );

    const handleCloseModal = useCallback(() => {
        setSelectedProject(null);
        setActiveImageIndex(0);
    }, []);

    const handleNext = useCallback(
        (e?: React.MouseEvent) => {
            e?.stopPropagation();
            if (selectedProject) {
                setActiveImageIndex((prev) => (prev + 1) % selectedProject.images.length);
            }
        },
        [selectedProject]
    );

    const handlePrev = useCallback(
        (e?: React.MouseEvent) => {
            e?.stopPropagation();
            if (selectedProject) {
                setActiveImageIndex(
                    (prev) => (prev - 1 + selectedProject.images.length) % selectedProject.images.length
                );
            }
        },
        [selectedProject]
    );

    useEffect(() => {
        if (!selectedProject) return;

        document.body.style.overflowY = "hidden";

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                handleCloseModal();
            } else if (e.key === "ArrowRight" && selectedProject.images.length > 1) {
                handleNext();
            } else if (e.key === "ArrowLeft" && selectedProject.images.length > 1) {
                handlePrev();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflowY = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedProject, handleCloseModal, handleNext, handlePrev]);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null || !selectedProject || selectedProject.images.length <= 1) {
            return;
        }
        const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;

        if (Math.abs(deltaX) > 45) {
            if (deltaX < 0) {
                handleNext();
            } else {
                handlePrev();
            }
        }
    };

    const projectCards = React.useMemo(
        () =>
            filteredProjects.map((project, index) => (
                <motion.div
                    key={project.id}
                    layout
                    className={viewMode === "list" ? "max-w-7xl mx-auto w-full" : "w-full"}
                >
                    <ProjectCard
                        project={project}
                        index={index}
                        viewMode={viewMode}
                        onImageClick={(imageIdx) => {
                            setSelectedProject(project);
                            setActiveImageIndex(imageIdx);
                        }}
                    />
                </motion.div>
            )),
        [filteredProjects, viewMode]
    );

    return (
        <section id="proyectos" className="w-full py-20 md:py-24 relative z-10">
            <div className="container mx-auto px-4 md:px-8 lg:max-w-5xl xl:max-w-6xl 2xl:max-w-7xl">
                <SectionHeader
                    title="Proyectos"
                    description="Una selección de mis últimos desarrollos, desde aplicaciones web completas hasta automatizaciones avanzadas con inteligencia artificial."
                />

                {/* Controls: Category Filters & Desktop View Toggle */}
                <div className="flex flex-col lg:flex-row items-center justify-center gap-4 mb-12 md:mb-16">
                    {/* Category Filter Pills */}
                    <div
                        role="group"
                        aria-label="Filtrar proyectos por categoría"
                        className="flex flex-wrap justify-center items-center gap-1.5 bg-white/5 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-xl"
                    >
                        {FILTER_OPTIONS.map((option) => {
                            const isActive = activeCategory === option.id;
                            const count =
                                option.id === "all"
                                    ? projects.length
                                    : projects.filter((p) => p.category === option.id).length;

                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setActiveCategory(option.id)}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                        isActive
                                            ? "bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                                            : "text-zinc-400 hover:text-white hover:bg-white/5"
                                    }`}
                                >
                                    <span className="text-[11px] font-black uppercase tracking-[0.12em]">
                                        {option.label}
                                    </span>
                                    <span
                                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                                            isActive
                                                ? "bg-black/40 text-white"
                                                : "bg-white/5 text-zinc-400"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* View Toggle - Desktop Only */}
                    <div className="hidden lg:flex items-center bg-white/5 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-xl">
                        <button
                            type="button"
                            onClick={() => setViewMode("list")}
                            aria-label="Vista en filas"
                            aria-pressed={viewMode === "list"}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                viewMode === "list"
                                    ? "bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                                    : "text-zinc-400 hover:text-white"
                            }`}
                        >
                            <List className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Filas</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("grid")}
                            aria-label="Vista en cuadrícula"
                            aria-pressed={viewMode === "grid"}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                viewMode === "grid"
                                    ? "bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                                    : "text-zinc-400 hover:text-white"
                            }`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Cuadrícula</span>
                        </button>
                    </div>
                </div>

                <motion.div
                    layout
                    className={`grid ${
                        viewMode === "grid"
                            ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10"
                            : "grid-cols-1 gap-16 sm:gap-20 lg:gap-28"
                    }`}
                >
                    <AnimatePresence mode="popLayout">
                        {projectCards}
                    </AnimatePresence>
                </motion.div>
            </div>

            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {selectedProject && (
                            <motion.div
                                key="project-lightbox"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={handleCloseModal}
                                onTouchStart={handleTouchStart}
                                onTouchEnd={handleTouchEnd}
                                className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/95 backdrop-blur-xl p-3 sm:p-6 cursor-zoom-out"
                                role="dialog"
                                aria-modal="true"
                                aria-label={`Galería de ${selectedProject.title}`}
                            >
                                {/* Image Counter */}
                                {selectedProject.images.length > 1 && (
                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute top-4 left-4 sm:top-8 sm:left-8 px-3.5 py-2 rounded-full bg-white/10 border border-white/10 text-white font-mono text-xs font-bold backdrop-blur-xl z-[100005]"
                                    >
                                        {activeImageIndex + 1} / {selectedProject.images.length}
                                    </div>
                                )}

                                {/* Close Button */}
                                <motion.button
                                    type="button"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.5, opacity: 0 }}
                                    aria-label="Cerrar modal de imágenes"
                                    className="absolute top-4 right-4 sm:top-8 sm:right-8 p-3 sm:p-4 rounded-full bg-white/10 text-white hover:bg-red-600 transition-all border border-white/10 z-[100005] cursor-pointer shadow-2xl backdrop-blur-xl group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleCloseModal();
                                    }}
                                >
                                    <X className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-90 transition-transform duration-300" />
                                </motion.button>

                                {/* Carousel Controls */}
                                {selectedProject.images.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handlePrev}
                                            aria-label="Imagen anterior"
                                            className="absolute left-2 sm:left-8 p-2.5 sm:p-4 rounded-full bg-black/60 text-white hover:bg-red-600 transition-all border border-white/15 z-[100005] cursor-pointer active:scale-90 backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                        >
                                            <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleNext}
                                            aria-label="Siguiente imagen"
                                            className="absolute right-2 sm:right-8 p-2.5 sm:p-4 rounded-full bg-black/60 text-white hover:bg-red-600 transition-all border border-white/15 z-[100005] cursor-pointer active:scale-90 backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                        >
                                            <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
                                        </button>

                                        {/* Pagination Dots */}
                                        <div
                                            className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 flex gap-1 z-[100005] px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {selectedProject.images.map((_: string, idx: number) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setActiveImageIndex(idx)}
                                                    aria-label={`Ver diapositiva ${idx + 1}`}
                                                    className="min-w-[28px] min-h-[44px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-lg"
                                                >
                                                    <span
                                                        className={`h-2 rounded-full transition-all block ${
                                                            idx === activeImageIndex
                                                                ? "bg-red-500 w-8 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                                                                : "bg-white/25 w-3 hover:bg-white/50"
                                                        }`}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}

                                <div
                                    className="relative w-full max-w-6xl h-[70vh] sm:h-[80vh] z-[100000] cursor-default"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Image
                                        src={selectedProject.images[activeImageIndex]}
                                        alt={`Vista ${activeImageIndex + 1} de ${selectedProject.title}`}
                                        fill
                                        className="object-contain"
                                        sizes="92vw"
                                        priority
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </section>
    );
}
