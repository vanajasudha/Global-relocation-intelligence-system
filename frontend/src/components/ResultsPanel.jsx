import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import CountryCard from './CountryCard';
import LoadingDashboard from './ui/LoadingDashboard';
import CountryDetailModal from './CountryDetailModal';

const ResultsPanel = ({ results, isLoading }) => {
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedRank, setSelectedRank] = useState(null);

    const openModal = (data, rank) => {
        setSelectedCountry(data);
        setSelectedRank(rank);
    };

    const closeModal = () => {
        setSelectedCountry(null);
        setSelectedRank(null);
    };

    if (isLoading) {
        return (
            <section className="flex-grow min-h-[500px]">
                <LoadingDashboard />
            </section>
        );
    }

    // If no results have been generated yet
    if (!results) {
        return (
            <section className="flex-grow bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all p-6 flex flex-col items-center justify-center min-h-[500px]">
                <div className="text-center max-w-md">
                    <div className="w-16 h-16 bg-slate-800/80 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-1 ring-white/5">
                        <span className="text-2xl opacity-80">🌍</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Ready for Analysis</h2>
                    <p className="text-slate-400 text-sm">
                        Configure your destinations and lifestyle priorities using the panel to generate a ranked intelligence report.
                    </p>
                </div>
            </section>
        );
    }

    // If results array is empty
    if (results.length === 0) {
        return (
            <section className="flex-grow bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center min-h-[500px] shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                <h2 className="text-xl font-bold text-white mb-2">No Valid Data</h2>
                <p className="text-slate-400 text-sm">We couldn't generate an analysis for the provided locations.</p>
            </section>
        );
    }

    // 1. Data for the Overall Score BarChart
    const barData = results.map(city => ({
        name: city.location,
        Score: city.finalScore,
    }));

    // 2. Data for the Multi-dimensional Radar Chart
    // We want the metrics to be the outer points (angles), and each country to be a polygon
    // e.g. [{ subject: 'Risk', 'Tokyo': 95, 'London': 80 }, { subject: 'Health'... }]

    // Safety check - if we have fewer than 1 country, Radar is awkward. 
    // We'll safely map up to 3 countries.
    const radarData = [
        { subject: 'Travel Security' },
        { subject: 'Healthcare Quality' },
        { subject: 'Environmental Score' }
    ];

    results.forEach(city => {
        radarData[0][city.location] = city.metrics.travelRisk;
        radarData[1][city.location] = city.metrics.health;
        radarData[2][city.location] = city.metrics.environment;
    });

    // Professional crisp color palette to ensure distinct overlaps
    const countryColors = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'];

    return (
        <section className="flex-grow flex flex-col space-y-6">

            {/* Title Header */}
            <div className="flex items-end justify-between border-b border-white/10 pb-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">Intelligence Rankings</h2>
                    <p className="text-slate-300 text-sm mt-1">Based on your strategic priorities.</p>
                </div>
                <div className="text-xs bg-blue-500/20 text-blue-400 font-semibold px-3 py-1.5 rounded-full border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                    {results.length} Destinations Analyzed
                </div>
            </div>

            {/* Recharts Visualization Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-4">

                {/* Radar Chart: Metric Breakdown Overlay */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                    className="bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] h-[400px] flex flex-col items-center hover:bg-slate-900/70 transition-colors"
                >
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2 self-start w-full border-b border-white/10 pb-2">
                        Comparative Dimensions
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                            <PolarGrid stroke="#334155" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 600 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 10px 25px -3px rgba(0,0,0,0.6)' }}
                                itemStyle={{ fontWeight: 500 }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />

                            {results.map((city, index) => (
                                <Radar
                                    key={city.location}
                                    name={city.location}
                                    dataKey={city.location}
                                    stroke={countryColors[index % countryColors.length]}
                                    strokeWidth={3}
                                    fill={countryColors[index % countryColors.length]}
                                    fillOpacity={0.25}
                                    isAnimationActive={true}
                                    animationBegin={400}
                                    animationDuration={1500}
                                    animationEasing="ease-out"
                                />
                            ))}
                        </RadarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Bar Chart: Overall Final Score */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                    className="bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] h-[400px] hover:bg-slate-900/70 transition-colors"
                >
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-white/10 pb-2">
                        Overall Intelligence Score
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={barData}
                            margin={{ top: 20, right: 20, left: -20, bottom: 5 }}
                            barSize={60}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#cbd5e1', fontSize: 13, fontWeight: 600 }} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 10px 25px -3px rgba(0,0,0,0.6)' }}
                                cursor={{ fill: '#334155', opacity: 0.3 }}
                            />
                            <Bar
                                dataKey="Score"
                                radius={[6, 6, 0, 0]}
                                activeBar={{ stroke: '#3b82f6', strokeWidth: 2 }}
                                animationBegin={400}
                                animationDuration={1500}
                                animationEasing="ease-out"
                            >
                                {/* We map individual colors to the bars to match the Radar chart */}
                                {barData.map((entry, index) => (
                                    <cell key={`cell-${index}`} fill={countryColors[index % countryColors.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* The Staggered List of Cards */}
            <motion.div
                className="flex flex-col space-y-4"
                initial="hidden"
                animate="show"
                variants={{
                    hidden: { opacity: 0 },
                    show: {
                        opacity: 1,
                        transition: {
                            staggerChildren: 0.15,
                            delayChildren: 0.5
                        }
                    }
                }}
            >
                {results.map((cityData, index) => (
                    <motion.div
                        key={cityData.location || index}
                        onClick={() => openModal(cityData, index + 1)}
                        className="cursor-pointer block focus:outline-none"
                        variants={{
                            hidden: { opacity: 0, x: -20 },
                            show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
                        }}
                        whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                        whileTap={{ scale: 0.99 }}
                    >
                        <CountryCard
                            data={cityData}
                            rank={index + 1}
                        />
                    </motion.div>
                ))}
            </motion.div>

            {/* Modal */}
            <CountryDetailModal
                isOpen={!!selectedCountry}
                onClose={closeModal}
                data={selectedCountry}
                rank={selectedRank}
            />

        </section>
    );
};

export default ResultsPanel;
