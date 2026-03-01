import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import InputPanel from '../components/InputPanel';

const ConfigurationPage = () => {
    const navigate = useNavigate();

    const handleAnalyzeRequest = (configuration) => {
        // Redirect to the Analysis page, passing the user's config form down via router state.
        navigate('/analyze', { state: { configuration } });
    };

    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col justify-center min-h-[calc(100vh-160px)]">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2 drop-shadow-md">
                    Target Configuration
                </h1>
                <p className="text-slate-300 font-medium">
                    Select your top 3 destinations and define your strategic priorities to begin the engine's data gathering.
                </p>
            </motion.div>

            <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl shadow-xl overflow-hidden border border-white/10">
                <InputPanel onAnalyze={handleAnalyzeRequest} isAnalyzing={false} />
            </div>
        </div>
    );
};

export default ConfigurationPage;
