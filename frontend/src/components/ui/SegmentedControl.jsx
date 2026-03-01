import React from 'react';
import { motion } from 'framer-motion';

const SegmentedControl = ({ options, value, onChange }) => {
    return (
        <div className="relative flex items-center bg-slate-950/50 p-1.5 rounded-xl border border-white/5 shadow-inner">
            {options.map((option) => {
                const isActive = value === option;
                return (
                    <button
                        key={option}
                        type="button"
                        onClick={() => onChange(option)}
                        className={`
                            relative z-10 flex-1 py-2 px-3 text-sm font-semibold rounded-lg transition-colors duration-200
                            ${isActive ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'}
                        `}
                    >
                        {isActive && (
                            <motion.div
                                layoutId="activeTabPill"
                                className="absolute inset-0 bg-slate-800 rounded-lg shadow-md border border-white/10 ring-1 ring-white/5 -z-10"
                                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                            />
                        )}
                        {option}
                    </button>
                );
            })}
        </div>
    );
};

export default SegmentedControl;
