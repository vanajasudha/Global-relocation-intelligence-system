import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Shield, Activity, Leaf, AlertTriangle, TrendingUp } from 'lucide-react';

const CountryCard = ({ data, rank }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    // Helper for color coding the final score
    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-blue-600';
        if (score >= 40) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getScoreBg = (score) => {
        if (score >= 80) return 'bg-green-500';
        if (score >= 60) return 'bg-blue-500';
        if (score >= 40) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <motion.div
            layout
            animate={rank === 1 ? {
                boxShadow: [
                    '0 0 0px 0px rgba(59, 130, 246, 0)',
                    '0 0 20px 2px rgba(59, 130, 246, 0.3)',
                    '0 0 0px 0px rgba(59, 130, 246, 0)'
                ]
            } : {}}
            transition={rank === 1 ? {
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
            } : {}}
            className={`backdrop-blur-md rounded-3xl overflow-hidden transition-all duration-300 ${rank === 1
                    ? 'bg-gradient-to-br from-blue-900/60 to-purple-900/40 border border-blue-400/30'
                    : 'bg-slate-900/60 border border-white/10 hover:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.3)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
                }`}
        >

            {/* Card Header (Always Visible) */}
            <div
                className="p-5 flex items-center justify-between cursor-pointer group"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center space-x-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full font-black shadow-inner
                        ${rank === 1 ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0' : 'bg-slate-800/80 border border-white/10 text-slate-300'}
                    `}>
                        #{rank}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center drop-shadow-sm">
                            {data.location} <span className="ml-2 text-2xl drop-shadow-md">{data.flag}</span>
                        </h3>
                        <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">{data.country}</span>
                    </div>
                </div>

                <div className="flex items-center space-x-6">
                    <div className="text-right">
                        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Final Score</span>
                        <span className={`text-3xl font-black drop-shadow-md ${getScoreColor(data.finalScore)}`}>
                            {data.finalScore}
                        </span>
                    </div>
                    <div className="text-slate-400 group-hover:text-white transition-colors">
                        {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                    </div>
                </div>
            </div>

            {/* Expandable Details Area */}
            {isExpanded && (
                <div className="px-6 pb-6 pt-2 border-t border-white/5 bg-slate-900/40">

                    {/* AI Reasoning Notice */}
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6 backdrop-blur-sm">
                        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                            {data.explanation}
                        </p>
                    </div>

                    <p className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-4 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2 text-blue-400" />
                        Intelligence Breakdown
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Travel Risk Metric */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-semibold text-slate-200 flex items-center">
                                    <Shield className="w-4 h-4 mr-1.5 text-blue-400" /> Travel Risk
                                </span>
                                <span className="text-slate-400 font-mono">{data.metrics.travelRisk}/100</span>
                            </div>
                            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden border border-white/5">
                                <div className={`h-full rounded-full ${getScoreBg(data.metrics.travelRisk)} shadow-[0_0_10px_rgba(255,255,255,0.3)]`} style={{ width: `${data.metrics.travelRisk}%` }}></div>
                            </div>
                        </div>

                        {/* Health Metric */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-semibold text-slate-200 flex items-center">
                                    <Activity className="w-4 h-4 mr-1.5 text-blue-400" /> Healthcare
                                </span>
                                <span className="text-slate-400 font-mono">{data.metrics.health}/100</span>
                            </div>
                            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden border border-white/5">
                                <div className={`h-full rounded-full ${getScoreBg(data.metrics.health)} shadow-[0_0_10px_rgba(255,255,255,0.3)]`} style={{ width: `${data.metrics.health}%` }}></div>
                            </div>
                        </div>

                        {/* Environment Metric */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-semibold text-slate-200 flex items-center">
                                    <Leaf className="w-4 h-4 mr-1.5 text-blue-400" /> Environment
                                </span>
                                <span className="text-slate-400 font-mono">{data.metrics.environment}/100</span>
                            </div>
                            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden border border-white/5">
                                <div className={`h-full rounded-full ${getScoreBg(data.metrics.environment)} shadow-[0_0_10px_rgba(255,255,255,0.3)]`} style={{ width: `${data.metrics.environment}%` }}></div>
                            </div>
                        </div>

                    </div>

                    {/* Any warnings */}
                    {data.warnings && data.warnings.length > 0 && (
                        <div className="mt-6 flex items-start space-x-2 text-yellow-300 bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20 backdrop-blur-sm">
                            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <div className="text-sm">
                                {data.warnings.map(w => <p key={w}>{w}</p>)}
                            </div>
                        </div>
                    )}

                </div>
            )}

        </motion.div>
    );
};

export default CountryCard;
