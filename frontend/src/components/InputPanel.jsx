import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Clock, AlertCircle, MapPin, Loader2, Sparkles, X } from 'lucide-react';
import CountrySingleSelect from './ui/CountrySingleSelect';
import SegmentedControl from './ui/SegmentedControl';

const InputPanel = ({ onAnalyze, isAnalyzing = false, onClose }) => {
    // State Management for 3 tabs
    const [activeTab, setActiveTab] = useState(0);
    const [destinations, setDestinations] = useState([null, null, null]);
    const [riskTolerance, setRiskTolerance] = useState('Moderate');
    const [duration, setDuration] = useState('Long-term');
    const [error, setError] = useState('');

    // Computed validation state
    const isValid = destinations.every(d => d !== null);

    const handleSelectDestination = (index, value) => {
        const newDestinations = [...destinations];
        newDestinations[index] = value;
        setDestinations(newDestinations);
        if (error && newDestinations.every(d => d !== null)) setError('');

        // Auto-advance to next empty tab if available
        if (value !== null) {
            const nextEmptyTab = newDestinations.findIndex(d => d === null);
            if (nextEmptyTab !== -1) setActiveTab(nextEmptyTab);
        }
    };

    const handleAnalyzeClick = () => {
        // Prevent submission if validating, or already analyzing
        if (!isValid || isAnalyzing) {
            if (!isValid) setError('Please select exactly 3 destinations to compare.');
            return;
        }

        // Clear errors and pass data up to parent
        setError('');

        // Format for parent component (array of names)
        const locationsList = destinations.map(c => c.name);

        onAnalyze({ locations: locationsList, riskTolerance, duration });
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col h-full bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-300 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
        >
            <div className="flex items-center justify-between xl:justify-start mb-6">
                <h2 className="text-xl font-bold text-white flex items-center tracking-tight">
                    Configuration Panel
                </h2>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="xl:hidden p-2 -mr-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-full transition-colors"
                        aria-label="Close configuration panel"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <div className="space-y-6 flex-grow">

                {/* Destination Tabs Section */}
                <div className="space-y-4 relative z-50">
                    <label className="text-sm font-semibold text-slate-300 flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-blue-400" />
                        Target Destinations (Select 3)
                    </label>

                    {/* Tab Navigation */}
                    <div className="flex bg-slate-950/50 p-1 rounded-xl border border-white/5 shadow-inner">
                        {[0, 1, 2].map((index) => (
                            <button
                                key={index}
                                onClick={() => setActiveTab(index)}
                                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-1.5
                                    ${activeTab === index
                                        ? 'bg-slate-800 text-blue-400 shadow-md ring-1 ring-white/10'
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                    }`}
                            >
                                {destinations[index] ? (
                                    <>
                                        <img src={destinations[index].flag} alt="" className="w-3.5 h-2.5 object-cover rounded-[1px] shadow-sm" />
                                        <span className="truncate max-w-[60px]">{destinations[index].name}</span>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                                        Target {index + 1}
                                    </>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Active Tab Content (Single Select) */}
                    <div className="pt-2">
                        <CountrySingleSelect
                            selectedCountry={destinations[activeTab]}
                            onChange={(value) => handleSelectDestination(activeTab, value)}
                            error={error && !destinations[activeTab]}
                            placeholder={`Search and select Target ${activeTab + 1}...`}
                        />
                    </div>
                </div>

                {/* Risk Tolerance Segmented Control */}
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-slate-300 flex items-center">
                        <ShieldAlert className="h-4 w-4 mr-2 text-blue-400" />
                        Risk Tolerance
                    </label>
                    <SegmentedControl
                        options={['Low', 'Moderate', 'High']}
                        value={riskTolerance}
                        onChange={setRiskTolerance}
                    />
                </div>

                {/* Duration Segmented Control */}
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-slate-300 flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-blue-400" />
                        Travel Duration
                    </label>
                    <SegmentedControl
                        options={['Short-term', 'Long-term']}
                        value={duration}
                        onChange={setDuration}
                    />
                </div>

            </div>

            {/* Action Area */}
            <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
                {error && (
                    <div className="flex items-start text-red-400 bg-red-950/40 p-3 rounded-lg border border-red-500/20">
                        <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{error}</span>
                    </div>
                )}

                <motion.button
                    onClick={handleAnalyzeClick}
                    disabled={!isValid || isAnalyzing}
                    whileHover={isValid && !isAnalyzing ? { scale: 1.015 } : {}}
                    whileTap={isValid && !isAnalyzing ? { scale: 0.97 } : {}}
                    className={`
                        w-full py-4 px-4 rounded-xl font-bold text-base flex items-center justify-center transition-all duration-300 outline-none
                        ${isAnalyzing
                            ? 'bg-slate-800 text-slate-400 cursor-wait shadow-inner border border-white/5'
                            : isValid
                                ? 'bg-blue-600/90 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)] hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] border border-blue-400/50'
                                : 'bg-slate-800/50 text-slate-500 cursor-not-allowed border border-white/5 shadow-inner'
                        }
                    `}
                >
                    {isAnalyzing ? (
                        <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Analyzing Data...
                        </>
                    ) : (
                        <>
                            <Sparkles className={`w-5 h-5 mr-2 ${isValid ? 'text-blue-200' : 'text-slate-500'}`} />
                            {isValid ? 'Analyze Destinations' : 'Select 3 Destinations'}
                        </>
                    )}
                </motion.button>
            </div>

        </motion.div>
    );
};

export default InputPanel;
