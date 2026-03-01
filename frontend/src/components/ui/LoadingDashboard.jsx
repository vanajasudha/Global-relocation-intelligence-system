import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Zap, BrainCircuit, ShieldAlert, CloudRain, Building2, Globe } from 'lucide-react';

const PIPELINE_STEPS = [
    { text: "Initializing Intelligence Engine...", icon: BrainCircuit, color: "text-purple-400" },
    { text: "Fetching weather intelligence...", icon: CloudRain, color: "text-blue-400" },
    { text: "Evaluating safety and risk...", icon: ShieldAlert, color: "text-red-400" },
    { text: "Computing cost and infrastructure...", icon: Building2, color: "text-yellow-400" },
    { text: "Generating relocation insights...", icon: Globe, color: "text-teal-400" }
];

const LoadingDashboard = () => {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);

    // Cycle through the pipeline steps to simulate complex aggregation
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStepIndex((prev) => {
                if (prev < PIPELINE_STEPS.length - 1) {
                    return prev + 1;
                }
                return prev; // Hold on the final step if loading takes longer
            });
        }, 1800); // 1.8 seconds per step

        return () => clearInterval(interval);
    }, []);

    const CurrentIcon = PIPELINE_STEPS[currentStepIndex].icon;

    return (
        <div className="w-full flex flex-col items-center justify-center animate-in fade-in duration-500 min-h-[500px]">

            {/* Main AI Pulse Core */}
            <div className="relative mb-12">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 bg-blue-500/20 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    className="relative w-32 h-32 rounded-full border border-blue-500/30 flex items-center justify-center bg-slate-900/60 backdrop-blur-md shadow-[0_0_40px_rgba(59,130,246,0.3)]"
                >
                    <CurrentIcon className={`w-12 h-12 ${PIPELINE_STEPS[currentStepIndex].color} animate-pulse`} />
                </motion.div>
            </div>

            {/* Dynamic Status Text */}
            <div className="text-center mb-10 w-full max-w-lg">
                <h2 className="text-3xl font-extrabold text-white tracking-tight mb-4 drop-shadow-md flex items-center justify-center">
                    <Zap className="w-6 h-6 mr-3 text-blue-500 animate-pulse" />
                    Engine Active
                </h2>

                <div className="h-12 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStepIndex}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className="flex items-center text-slate-300 text-lg font-medium bg-slate-900/40 px-6 py-2 rounded-full border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-md"
                        >
                            <Loader2 className="w-5 h-5 mr-3 animate-spin text-blue-400" />
                            {PIPELINE_STEPS[currentStepIndex].text}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-md bg-slate-900/60 rounded-full h-2 border border-white/10 shadow-inner overflow-hidden backdrop-blur-md">
                <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500"
                    initial={{ width: "0%" }}
                    animate={{ width: `${((currentStepIndex + 1) / PIPELINE_STEPS.length) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                />
            </div>

            {/* Simulated Data Streams / Matrix effect background elements could go here */}
            <div className="mt-12 text-center text-sm text-slate-500 font-mono flex flex-col space-y-2">
                <p>Initializing parallel fetching algorithms...</p>
                <p>Connecting to regional heuristic databases...</p>
                <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="text-blue-500/50"
                >
                    Awaiting final network resolution...
                </motion.div>
            </div>

        </div>
    );
};

export default LoadingDashboard;
