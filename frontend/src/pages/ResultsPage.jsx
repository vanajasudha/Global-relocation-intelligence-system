import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import ResultsPanel from '../components/ResultsPanel';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const ResultsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const results = location.state?.results;
    const isPartial = location.state?.isPartial;

    useEffect(() => {
        // Route Guard: Prevent opening without analysis output
        if (!results) {
            navigate('/configure', { replace: true });
        }
    }, [results, navigate]);

    if (!results) return null; // Prevent flash before redirect

    return (
        <div className="w-full h-full flex flex-col gap-6 max-w-7xl mx-auto">

            <div className="flex justify-between items-center mb-2">
                <Link
                    to="/configure"
                    className="inline-flex items-center text-slate-300 hover:text-white transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    New Analysis
                </Link>
            </div>

            {/* Partial Results Warning Banner */}
            {isPartial && results?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full bg-yellow-500/10 backdrop-blur-md border border-yellow-500/20 text-yellow-300 px-4 py-3 rounded-xl flex items-start shadow-sm"
                >
                    <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-semibold text-sm">Partial Results Generated</h4>
                        <p className="text-sm mt-1 opacity-90 text-yellow-100">Some external intelligence endpoints were unavailable. The analysis below is based on the data the engine could successfully verify using simulated baselines.</p>
                    </div>
                </motion.div>
            )}

            {/* Main Results Dashboard */}
            <div className="w-full">
                <ResultsPanel results={results} isLoading={false} />
            </div>

        </div>
    );
};

export default ResultsPage;
