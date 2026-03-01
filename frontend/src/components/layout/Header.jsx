import React from 'react';
import { Globe2 } from 'lucide-react';

const Header = () => {
    return (
        <header className="bg-slate-900/60 backdrop-blur-md border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col py-4 h-auto md:h-20 justify-center">

                    <div className="flex items-center space-x-3">
                        <Globe2 className="text-blue-500 h-8 w-8 drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]" />
                        <div>
                            <h1 className="font-extrabold text-xl md:text-2xl text-white tracking-tight drop-shadow-sm">
                                Global Relocation Intelligence Engine
                            </h1>
                            <p className="text-slate-300 text-xs md:text-sm font-medium mt-0.5">
                                Compare countries using real-time environmental, health, and economic intelligence.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </header>
    );
};

export default Header;
