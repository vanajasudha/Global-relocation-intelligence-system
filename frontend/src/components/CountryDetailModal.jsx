import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Globe2, AlertTriangle, TrendingUp, CheckCircle2, ShieldCheck, HeartPulse, Leaf, Building2, Wind, ThermometerSun } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import Tooltip from './ui/Tooltip';

// Helper for color coding the final score
const getScoreColor = (score) => {
    if (score >= 75) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
};
const getScoreBg = (score) => {
    if (score >= 75) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
};

const MetricBar = ({ label, score, icon: Icon, explanation }) => {
    const isMissing = score === null || score === undefined;
    const displayScore = isMissing ? 0 : Math.round(score);

    return (
        <div className="flex flex-col mb-4 group">
            <div className="flex justify-between items-center mb-1">
                <Tooltip content={explanation}>
                    <div className="flex items-center text-slate-300 text-sm cursor-help hover:text-white transition-colors">
                        <Icon size={16} className={`mr-2 ${isMissing ? 'text-slate-600' : 'text-blue-400'}`} />
                        <span className="border-b border-dashed border-slate-500/50 group-hover:border-blue-400/50">{label}</span>
                    </div>
                </Tooltip>
                <span className={`font-mono font-bold text-sm ${isMissing ? 'text-slate-600' : 'text-white'}`}>
                    {isMissing ? 'N/A' : `${displayScore}/100`}
                </span>
            </div>
            <div className="w-full bg-slate-800/80 rounded-full h-2 border border-white/5 overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${displayScore}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    className={`h-full rounded-full ${isMissing ? 'bg-slate-700' : getScoreBg(displayScore)} shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
                />
            </div>
        </div>
    );
};

const CountryDetailModal = ({ isOpen, onClose, data, rank }) => {
    React.useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [isOpen]);

    if (!isOpen || !data) return null;

    const { cityProfiled, locationRequested, finalScore, explanation, detailedScores, rawContext, warnings = [] } = data;

    // Safely parse context data
    const flag = rawContext?.flag || '🌍';
    const region = rawContext?.region || 'Unknown Region';
    const subregion = rawContext?.subregion || '';
    const population = rawContext?.population ? new Intl.NumberFormat().format(rawContext.population) : 'N/A';
    const capital = rawContext?.capital?.[0] || 'N/A';

    // Format Radar Data
    const radarData = [
        { subject: 'Health', A: detailedScores.healthcare || 0, B: 100 },
        { subject: 'Cost', A: detailedScores.costOfLiving || 0, B: 100 },
        { subject: 'Safety', A: detailedScores.safety || 0, B: 100 },
        { subject: 'Eco', A: detailedScores.environment || 0, B: 100 },
        { subject: 'AQI', A: detailedScores.airQuality || 0, B: 100 },
        { subject: 'Infra', A: detailedScores.infrastructure || 0, B: 100 }
    ];

    // Simple heuristic to split the explanation into "Strengths" vs "Weaknesses" for UI purposes
    const sortedMetrics = Object.entries(detailedScores)
        .filter(([_, score]) => score !== null)
        .sort(([, a], [, b]) => b - a);

    const topStrengths = sortedMetrics.slice(0, 2);
    const topWeaknesses = sortedMetrics.slice(-2).reverse(); // lowest scores

    const formatMetricName = (name) => name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 sm:py-12">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                />

                {/* Modal Container */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 30 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="relative w-full max-w-5xl max-h-full flex flex-col bg-slate-900/90 backdrop-blur-3xl border border-white/10 rounded-3xl z-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden"
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-50 p-2 bg-slate-800/80 text-slate-300 rounded-full hover:bg-red-500 hover:text-white transition-all backdrop-blur-md border border-white/10 shadow-lg"
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    {/* Scrollable Content Area */}
                    <div className="overflow-y-auto custom-scrollbar flex-grow">

                        {/* Header Section */}
                        <div className="relative p-8 md:p-10 border-b border-white/10 overflow-hidden">
                            {/* Abstract decorative background */}
                            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-60 h-60 bg-purple-500/10 rounded-full blur-[60px] pointer-events-none" />

                            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <div className="inline-flex items-center px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
                                        Rank #{rank} Match
                                    </div>
                                    <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-2 flex items-center drop-shadow-md">
                                        <span className="mr-4 text-5xl md:text-6xl drop-shadow-xl">{flag}</span>
                                        {cityProfiled}
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400 font-medium mt-2">
                                        <span className="flex items-center"><Globe2 className="w-4 h-4 mr-1.5 text-blue-400" /> {region} {subregion && `• ${subregion}`}</span>
                                        <span className="flex items-center"><Users className="w-4 h-4 mr-1.5 text-blue-400" /> Pop: {population}</span>
                                        <span className="flex items-center"><Building2 className="w-4 h-4 mr-1.5 text-blue-400" /> Capital: {capital}</span>
                                    </div>
                                    {locationRequested !== cityProfiled && (
                                        <p className="mt-3 text-xs text-slate-500 italic">Analyzed as "{locationRequested}" equivalent.</p>
                                    )}
                                </div>

                                <div className="flex flex-col items-center bg-slate-800/50 border border-white/10 rounded-3xl p-6 backdrop-blur-sm min-w-[160px] shadow-inner">
                                    <div className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2">Overall Score</div>
                                    <div className={`text-6xl font-black drop-shadow-lg ${getScoreColor(finalScore)}`}>
                                        {Math.round(finalScore)}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Middle Content Grid */}
                        <div className="p-8 md:p-10 grid grid-cols-1 lg:grid-cols-3 gap-10">

                            {/* Left Column: AI Overview & Strengths/Weaknesses */}
                            <div className="lg:col-span-2 flex flex-col space-y-8">

                                {/* AI Reasoning Block */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase flex items-center">
                                        <TrendingUp className="w-4 h-4 mr-2 text-cyan-400" />
                                        Intelligence Overview
                                    </h3>
                                    <div className="bg-blue-900/10 border border-blue-500/20 rounded-2xl p-6 shadow-inner relative overflow-hidden backdrop-blur-sm">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-cyan-400" />
                                        <p className="text-slate-300 text-base leading-relaxed whitespace-pre-line font-medium italic">
                                            "{explanation}"
                                        </p>
                                    </div>
                                </div>

                                {/* Dynamic Strengths / Weaknesses Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Strengths */}
                                    <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)]">
                                        <h4 className="text-sm font-bold tracking-wider text-green-400 uppercase mb-4 flex items-center">
                                            <CheckCircle2 className="w-4 h-4 mr-2" /> Key Strengths
                                        </h4>
                                        <ul className="space-y-4">
                                            {topStrengths.map(([key, value]) => (
                                                <li key={key} className="flex justify-between items-center text-slate-300">
                                                    <span className="font-medium">{formatMetricName(key)}</span>
                                                    <span className="font-mono text-green-400 font-bold">{Math.round(value)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Weaknesses */}
                                    <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)]">
                                        <h4 className="text-sm font-bold tracking-wider text-red-400 uppercase mb-4 flex items-center">
                                            <AlertTriangle className="w-4 h-4 mr-2" /> Top Risks
                                        </h4>
                                        <ul className="space-y-4">
                                            {topWeaknesses.map(([key, value]) => (
                                                <li key={key} className="flex justify-between items-center text-slate-300">
                                                    <span className="font-medium">{formatMetricName(key)}</span>
                                                    <span className="font-mono text-red-400 font-bold">{Math.round(value)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Warnings */}
                                {warnings && warnings.length > 0 && (
                                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-5 backdrop-blur-sm">
                                        <div className="flex items-start">
                                            <AlertTriangle className="w-5 h-5 text-yellow-400 mr-3 flex-shrink-0 mt-0.5" />
                                            <div className="text-yellow-200/90 text-sm space-y-1">
                                                {warnings.map((w, idx) => <p key={idx}>{w}</p>)}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Radar Chart & Full Breakdown */}
                            <div className="flex flex-col space-y-8 lg:border-l lg:border-white/10 lg:pl-10">

                                <div className="h-64 w-full relative">
                                    {/* Subtle decorative background for radar */}
                                    <div className="absolute inset-0 bg-slate-800/30 rounded-full blur-2xl top-4 scale-75" />
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                                            <PolarGrid stroke="#334155" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }} />
                                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                            <RechartsTooltip
                                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                                                itemStyle={{ fontWeight: 500, color: '#3b82f6' }}
                                            />
                                            <Radar
                                                name={cityProfiled}
                                                dataKey="A"
                                                stroke="#3b82f6"
                                                strokeWidth={3}
                                                fill="#3b82f6"
                                                fillOpacity={0.3}
                                                isAnimationActive={true}
                                                animationDuration={1500}
                                                animationBegin={200}
                                            />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-5 border-b border-white/10 pb-2">
                                        Complete Telemetry
                                    </h3>
                                    <MetricBar icon={ShieldCheck} label="Safety & Security" score={detailedScores.safety} explanation="Crime rates and overall civil security." />
                                    <MetricBar icon={HeartPulse} label="Healthcare Quality" score={detailedScores.healthcare} explanation="Accessibility and quality of medical infrastructure." />
                                    <MetricBar icon={Building2} label="Cost of Living" score={detailedScores.costOfLiving} explanation="Local purchasing power and essential expenses." />
                                    <MetricBar icon={Leaf} label="Environmental Score" score={detailedScores.environment} explanation="Macro ecological health and sustainability index." />
                                    <MetricBar icon={Wind} label="Air Quality (AQI)" score={detailedScores.airQuality} explanation="Atmospheric health and particulate matter concentration." />
                                    <MetricBar icon={ThermometerSun} label="Weather Comfort" score={detailedScores.weather} explanation="Variance from ideal physiological temperature ranges." />
                                </div>

                            </div>
                        </div>

                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default CountryDetailModal;
