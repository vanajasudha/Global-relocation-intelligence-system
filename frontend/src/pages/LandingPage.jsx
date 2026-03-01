import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Globe2 } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-120px)] w-full text-center px-4 z-10 overflow-hidden">

            {/* Subtle floating glow elements to enhance the dark mode vibe */}
            <motion.div
                className="absolute w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -z-10 top-1/4 left-1/4"
                animate={{
                    x: [0, 30, -30, 0],
                    y: [0, -30, 30, 0]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
                className="absolute w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] -z-10 bottom-1/4 right-1/4"
                animate={{
                    x: [0, -30, 30, 0],
                    y: [0, 30, -30, 0]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear", delay: 2 }}
            />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="max-w-4xl mx-auto flex flex-col items-center justify-center"
            >
                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/60 border border-white/10 backdrop-blur-md mb-8 shadow-xl"
                >
                    <Globe2 className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-semibold text-slate-300 tracking-wider uppercase">Next-Gen Decision Intelligence</span>
                </motion.div>

                {/* Title */}
                <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-[1.15] drop-shadow-lg">
                    Global Relocation <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400">
                        Intelligence Engine
                    </span>
                </h1>

                {/* Subtitle */}
                <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl leading-relaxed">
                    Compare destinations using real-time environmental, healthcare, and economic intelligence.
                </p>

                {/* CTA Button */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                >
                    <button
                        onClick={() => navigate('/configure')}
                        className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-300 bg-blue-600 border border-blue-400/50 rounded-full overflow-hidden hover:bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] focus:outline-none focus:ring-4 focus:ring-blue-500/30"
                    >
                        <span className="relative z-10 flex items-center">
                            Start Analysis
                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1.5 transition-transform" />
                        </span>
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                </motion.div>

            </motion.div>
        </div>
    );
};

export default LandingPage;
