"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import MegaMenu from "@/components/ui/mega-menu";
import type { MegaMenuItem } from "@/components/ui/mega-menu";

const NAV_ITEMS: MegaMenuItem[] = [
    { id: 1, label: "Inicio", link: "#inicio" },
    { id: 2, label: "Stack", link: "#stack" },
    { id: 3, label: "Habilidades", link: "#habilidades" },
    { id: 4, label: "Sobre Mí", link: "#sobre-mi" },
    { id: 5, label: "Experiencia", link: "#experiencia" },
    { id: 6, label: "Proyectos", link: "#proyectos" },
];

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const [isScrolled, setIsScrolled] = React.useState(false);

    React.useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 24);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    React.useEffect(() => {
        if (!isMenuOpen) return;

        document.body.style.overflowY = "hidden";
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsMenuOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflowY = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isMenuOpen]);

    return (
        <nav
            aria-label="Navegación principal"
            className={`fixed top-0 left-0 w-full z-50 flex items-center justify-between md:justify-center px-4 py-3 md:p-5 transition-all duration-300 ${
                isScrolled || isMenuOpen
                    ? "bg-[#0e0e0e]/85 backdrop-blur-xl border-b border-white/10 md:bg-transparent md:backdrop-blur-none md:border-b-0"
                    : "bg-transparent"
            }`}
        >
            {/* Mobile Logo/Brand */}
            <div className="md:hidden flex items-center z-50">
                <a
                    href="#inicio"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-white font-black text-xl tracking-tighter focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-lg px-1"
                >
                    PORTAFOLIO
                </a>
            </div>

            {/* Hamburger Button */}
            <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden flex flex-col justify-center items-center w-11 h-11 gap-1.5 z-50 relative rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                aria-label={isMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
                aria-expanded={isMenuOpen}
            >
                <motion.span
                    animate={isMenuOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
                    className="w-6 h-0.5 bg-white rounded-full transition-transform"
                />
                <motion.span
                    animate={isMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                    className="w-6 h-0.5 bg-white rounded-full transition-opacity"
                />
                <motion.span
                    animate={isMenuOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                    className="w-6 h-0.5 bg-white rounded-full transition-transform"
                />
            </button>

            {/* Desktop Menu */}
            <div
                className={`hidden md:flex transition-all duration-300 ${
                    isScrolled
                        ? "bg-[#0e0e0e]/80 backdrop-blur-xl border border-white/10 rounded-full px-2 py-1 shadow-2xl"
                        : ""
                }`}
            >
                <MegaMenu items={NAV_ITEMS} />
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: "100%" }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-0 w-full h-dvh bg-[#0e0e0e]/95 backdrop-blur-2xl z-40 flex flex-col items-center justify-center md:hidden"
                    >
                        <div className="flex flex-col gap-6 text-center">
                            {NAV_ITEMS.map((item, idx) => (
                                <motion.a
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 + idx * 0.05 }}
                                    key={item.id}
                                    href={item.link}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="text-3xl font-black text-white/70 hover:text-white transition-colors uppercase tracking-tighter py-2 px-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    {item.label}
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}

export default React.memo(Navbar);
