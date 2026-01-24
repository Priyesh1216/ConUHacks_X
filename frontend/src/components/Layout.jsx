import React from 'react';
import Header from './Header';
import { Outlet } from 'react-router-dom';

const Layout = () => {
    return (
        <div className="min-h-screen pt-20 pb-12">
            <Header />
            <main className="container animate-fade-in">
                <Outlet />
            </main>

            <footer className="mt-20 text-center text-slate-500 text-sm">
                <p>&copy; 2026 SecureFind Inc. Privacy-First Recovery.</p>
            </footer>
        </div>
    );
};

export default Layout;
