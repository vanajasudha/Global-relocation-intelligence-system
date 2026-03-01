import React, { useState, useRef, useEffect } from 'react';
import { useCountries } from '../../hooks/useCountries';
import { Search, X, Loader2, Globe } from 'lucide-react';

const CountryMultiSelect = ({ selectedCountries, onChange, error }) => {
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
        if (!selectedCountries.some(c => c.code === country.code)) {
            onChange([...selectedCountries, country]);
            setSearchTerm('');
            inputRef.current?.focus();
        }
    };

    const handleRemove = (countryCode) => {
        onChange(selectedCountries.filter(c => c.code !== countryCode));
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Backspace' && searchTerm === '' && selectedCountries.length > 0) {
            // Remove last selected item when backspace is pressed on empty search
            onChange(selectedCountries.slice(0, -1));
        }
    };

    // Filter available countries
    const availableCountries = countries.filter(country =>
        !selectedCountries.some(selected => selected.code === country.code) &&
        country.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative w-full font-sans" ref={wrapperRef}>
            {/* Input / Tags Container */}
            <div
                className={`flex flex-wrap items-center gap-2 p-2 min-h-[50px] bg-white border rounded-lg transition-all cursor-text relative
                    ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-300 hover:border-slate-400'}
                    ${error ? 'border-red-500/70 ring-2 ring-red-500/20' : ''}
                `}
                onClick={() => {
                    setIsOpen(true);
                    inputRef.current?.focus();
                }}
            >
                {/* Search Placeholder Overlay */}
                {!selectedCountries.length && searchTerm === '' && (
                    <div className="absolute left-3 text-slate-400 pointer-events-none flex items-center gap-2 text-sm z-0">
                        <Search className="w-4 h-4 text-blue-500/70" />
                        Search and select destinations...
                    </div>
                )}

                {/* Selected Tags */}
                {selectedCountries.map((country) => (
                    <div
                        key={country.code}
                        className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-md text-sm shadow-sm z-10 animate-in zoom-in-95 duration-200"
                    >
                        <img src={country.flag} alt={country.name} className="w-4 h-3 object-cover rounded-sm shadow-sm border border-slate-300/50" />
                        <span className="font-medium">{country.name}</span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemove(country.code);
                            }}
                            className="text-slate-400 hover:text-slate-600 focus:outline-none focus:text-slate-600 rounded-full hover:bg-slate-200 p-0.5 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ))}

                {/* Input Field (Sibling to Tags) */}
                <input
                    ref={inputRef}
                    type="text"
                    className="flex-1 min-w-[120px] bg-transparent outline-none text-slate-800 text-sm py-1 z-10"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                />
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200 py-1 origin-top">
                    {isLoading ? (
                        <div className="flex items-center justify-center p-4 text-slate-500 text-sm">
                            <Loader2 className="w-4 h-4 mr-2 animate-spin text-blue-500" />
                            Loading countries...
                        </div>
                    ) : apiError ? (
                        <div className="p-4 text-red-500 text-sm text-center">
                            {apiError}
                        </div>
                    ) : availableCountries.length === 0 ? (
                        <div className="p-4 text-slate-500 text-sm text-center flex flex-col items-center">
                            <Globe className="w-6 h-6 text-slate-300 mb-2" />
                            No matches found for "{searchTerm}"
                        </div>
                    ) : (
                        availableCountries.map((country) => (
                            <div
                                key={country.code}
                                onClick={() => handleSelect(country)}
                                className="flex items-center px-4 py-2.5 hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                                <img src={country.flag} alt={country.name} className="w-6 h-4 object-cover rounded shadow-sm border border-slate-200 mr-3" />
                                <span className="font-medium text-slate-800 text-sm">{country.name}</span>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default CountryMultiSelect;
