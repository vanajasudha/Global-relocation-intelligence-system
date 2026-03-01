import React from 'react';
import Header from './Header';
import Container from './Container';
import { motion } from 'framer-motion';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col font-sans selection:bg-blue-500 selection:text-white relative z-0">
            <div className="fixed inset-0 -z-10 w-full h-full bg-slate-950 pointer-events-none overflow-hidden">
                {/* Blurred travel background image globally */}
                <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 w-[110%] h-[110%] -left-[5%] -top-[5%] bg-cover bg-center bg-no-repeat blur-[8px] opacity-60"
                    style={{ backgroundImage: "url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2400&auto=format&fit=crop')" }}
                />
                {/* Dark Gradient Overlay for Readability */}
                <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-slate-950/90 via-slate-900/80 to-slate-800/60" />
            </div>

            <Header />

            {/* Main Content Area */}
            <main className="flex-grow flex py-8 relative">
                <Container className="flex flex-col gap-8">
                    {children}
                </Container>
            </main>

        </div>
    );
};

export default Layout;
