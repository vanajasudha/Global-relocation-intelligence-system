import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, Globe, Database, Cpu, ListOrdered, Sparkles } from 'lucide-react';

const loadingSteps = [
    { label: "Initializing secure connections...", icon: Server },
    { label: "Fetching global intelligence endpoints...", icon: Globe },
    { label: "Normalizing heterogeneous geographic data...", icon: Database },
    { label: "Computing travel risk & duration matrices...", icon: Cpu },
    { label: "Ranking destinations...", icon: ListOrdered },
    { label: "Generating explainable insights...", icon: Sparkles },
];

const LoadingSequence = () => {
    const [currentStep, setCurrentStep] = useState(0);

    // Automatically cycle through steps to simulate a complex processing engine
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStep((prev) => {
                // If we hit the end of the fake visual steps, just hold on the last one
                if (prev >= loadingSteps.length - 1) {
                    clearInterval(interval);
                    return prev;
                }
                return prev + 1;
            });
        }, 800); // 800ms per step feels snappy but readable

        return () => clearInterval(interval);
    }, []);

    const CurrentIcon = loadingSteps[currentStep].icon;
    const progressPercentage = ((currentStep + 1) / loadingSteps.length) * 100;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="h-full w-full flex flex-col items-center justify-center pt-12 pb-24"
        >
            <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-10 rounded-3xl shadow-2xl w-full max-w-xl text-center relative overflow-hidden">

                {/* Cyber Scanner Background Effect */}
                <div className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                    <motion.div
                        animate={{ top: ['-10%', '110%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 w-full h-1 bg-brand-accent shadow-[0_0_20px_5px_rgba(59,130,246,0.5)]"
                    />
                </div>

                <div className="relative z-10 flex flex-col items-center">

                    {/* Animated Icon Ring */}
                    <div className="relative mb-8">
                        <div className="absolute inset-0 bg-brand-accent/20 rounded-full animate-ping"></div>
                        <div className="w-20 h-20 bg-slate-800 border-2 border-brand-accent/50 rounded-full flex items-center justify-center relative shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, rotate: -45, scale: 0.5 }}
                                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                    exit={{ opacity: 0, rotate: 45, scale: 0.5 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <CurrentIcon className="w-8 h-8 text-brand-accent" />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase">Engine Running</h2>

                    {/* Cross-fading Text State */}
                    <div className="w-full h-8 mb-8 relative flex justify-center">
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={currentStep}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="text-slate-400 font-mono text-sm absolute"
                            >
                                {loadingSteps[currentStep].label}
                            </motion.p>
                        </AnimatePresence>
                    </div>

                    {/* Progress Bar Container */}
                    <div className="w-full bg-slate-900 rounded-full h-1.5 mb-3 overflow-hidden border border-slate-700">
                        <motion.div
                            initial={{ width: '0%' }}
                            animate={{ width: `${progressPercentage}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="bg-brand-accent h-1.5 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                        />
                    </div>

                    <div className="flex justify-between w-full text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <span>Initiated</span>
                        <span>{Math.round(progressPercentage)}%</span>
                    </div>

                </div>
            </div>
        </motion.div>
    );
};

export default LoadingSequence;
