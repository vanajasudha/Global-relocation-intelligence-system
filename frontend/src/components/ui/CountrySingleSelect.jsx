import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCountries } from '../../hooks/useCountries';
import { Search, X, Loader2, Globe } from 'lucide-react';

const CountrySingleSelect = ({ selectedCountry, onChange, error, placeholder = "Search and select destination..." }) => {
    const { countries, isLoading, apiError } = useCountries();
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const wrapperRef = useRef(null);
    const inputRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const handleSelect = (country) => {
        onChange(country);
        setSearchTerm('');
        setIsOpen(false);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        onChange(null);
        setSearchTerm('');
        inputRef.current?.focus();
    };

    // Filter available countries
    const filteredCountries = countries.filter(country =>
        country.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative w-full font-sans" ref={wrapperRef}>
            {/* Input Container */}
            <div
                className={`flex items-center p-2 min-h-[50px] bg-slate-900/40 border rounded-lg transition-all cursor-text relative backdrop-blur-md
                    ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-white/10 hover:border-white/30'}
                    ${error ? 'border-red-500/70 ring-2 ring-red-500/20' : ''}
                `}
                onClick={() => {
                    setIsOpen(true);
                    inputRef.current?.focus();
                }}
            >
                {/* Selected State Overlay */}
                {selectedCountry && !isOpen && (
                    <div className="absolute inset-0 flex items-center justify-between px-3 bg-slate-800/80 backdrop-blur-sm border border-white/5 shadow-inner rounded-lg z-10 cursor-pointer">
                        <div className="flex items-center gap-2">
                            <img src={selectedCountry.flag} alt={selectedCountry.name} className="w-5 h-3.5 object-cover rounded-sm shadow-sm border border-white/10" />
                            <span className="font-medium text-white">{selectedCountry.name}</span>
                        </div>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="text-slate-400 hover:text-white focus:outline-none focus:text-white rounded-full hover:bg-slate-700 p-1 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Search Placeholder Overlay */}
                {!selectedCountry && searchTerm === '' && !isOpen && (
                    <div className="absolute left-3 text-slate-400 pointer-events-none flex items-center gap-2 text-sm z-0">
                        <Search className="w-4 h-4 text-blue-500/70" />
                        {placeholder}
                    </div>
                )}

                {/* Input Field */}
                <input
                    ref={inputRef}
                    type="text"
                    className="flex-1 w-full bg-transparent outline-none text-white text-sm py-1 px-1 z-0 relative"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        if (selectedCountry) onChange(null); // clear selection if they start typing
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                />
            </div>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-50 w-full mt-1.5 bg-slate-900/95 backdrop-blur-3xl border border-white/10 rounded-lg shadow-[0_8px_32px_rgba(0,0,0,0.5)] max-h-60 overflow-y-auto py-1 origin-top"
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center p-4 text-slate-400 text-sm">
                                <Loader2 className="w-4 h-4 mr-2 animate-spin text-blue-400" />
                                Loading countries...
                            </div>
                        ) : apiError ? (
                            <div className="p-4 text-red-500 text-sm text-center">
                                {apiError}
                            </div>
                        ) : filteredCountries.length === 0 ? (
                            <div className="p-4 text-slate-400 text-sm text-center flex flex-col items-center">
                                <Globe className="w-6 h-6 text-slate-600 mb-2" />
                                No matches found for "{searchTerm}"
                            </div>
                        ) : (
                            filteredCountries.map((country) => (
                                <div
                                    key={country.code}
                                    onClick={() => handleSelect(country)}
                                    className={`flex items-center px-4 py-2.5 hover:bg-slate-800/80 cursor-pointer transition-colors ${selectedCountry?.code === country.code ? 'bg-blue-500/20' : ''}`}
                                >
                                    <img src={country.flag} alt={country.name} className="w-6 h-4 object-cover rounded shadow-sm border border-white/10 mr-3" />
                                    <span className={`text-sm ${selectedCountry?.code === country.code ? 'font-bold text-blue-400' : 'font-medium text-slate-200'}`}>
                                        {country.name}
                                    </span>
                                </div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CountrySingleSelect;
