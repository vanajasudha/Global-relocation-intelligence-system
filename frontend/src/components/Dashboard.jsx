import React from 'react';
import { motion } from 'framer-motion';
import ResultCard from './ResultCard';
import LoadingSequence from './LoadingSequence';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } }
};

const Dashboard = ({ results, isLoading, error }) => {

    if (isLoading) {
        return (
            <div className="h-full w-full flex items-center justify-center">
                <LoadingSequence />
            </div>
        );
    }

    if (error) {
        return (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="h-full w-full flex items-center justify-center">
                <div className="bg-red-900/20 border border-red-500/50 p-6 rounded-xl max-w-lg text-center shadow-lg">
                    <h2 className="text-red-400 font-bold text-xl mb-2">Analysis Failed</h2>
                    <p className="text-slate-300">{error}</p>
                </div>
            </motion.div>
        );
    }

    if (!results) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="h-full w-full flex flex-col items-center justify-center text-slate-500">
                <img src="https://cdn-icons-png.flaticon.com/512/2830/2830312.png" alt="Globe" className="w-32 h-32 opacity-20 mb-6 grayscale mix-blend-screen" />
                <h2 className="text-2xl font-bold text-slate-400 mb-2">Ready for Analysis</h2>
                <p className="text-slate-500 max-w-md text-center">Add destinations and configure priorities in the panel. The Intelligence Engine will rank the best options based on your exact lifestyle needs.</p>
            </motion.div>
        );
    }

    return (
        <div className="w-full max-w-6xl mx-auto pb-12">
            <motion.h2 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-3xl font-extrabold text-white mb-8 tracking-tight drop-shadow-sm flex items-center justify-between">
                <span className="bg-gradient-to-r from-brand-accent to-purple-400 bg-clip-text text-transparent">Analysis Results</span>
                {results.meta?.executionTimeMs && (
                    <span className="text-xs bg-brand-dark px-3 py-1 rounded-full text-slate-400 font-medium tracking-wide shadow-inner border border-slate-800">
                        Processed in <span className="text-brand-accent font-bold">{results.meta.executionTimeMs}ms</span>
                        {results.meta.servedFromCache && <span className="text-brand-success ml-2">⚡ Cached</span>}
                    </span>
                )}
            </motion.h2>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="flex flex-col space-y-6"
            >
                {results.map((cityData) => (
                    <motion.div key={cityData.locationRequested} variants={itemVariants}>
                        <ResultCard data={cityData} />
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default Dashboard;
