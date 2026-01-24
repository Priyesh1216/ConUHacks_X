import React, { useState, useEffect, useRef } from 'react';
import { Shield, Search, Database, LogOut, LogIn, Menu, X } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false);
        navigate('/login');
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="fixed top-0 w-full z-50 bg-[#162645] border-b border-[#2c3e50] shadow-md">
            <div className="w-full px-8 flex flex-row items-center justify-between h-24">
                {/* Left: Branding - Bigger Font as requested */}
                <NavLink to="/" className="flex flex-row items-center gap-5 group no-underline" onClick={() => setIsMenuOpen(false)}>
                    <div className="h-14 w-14 flex items-center justify-center bg-white rounded-lg shadow-sm group-hover:bg-blue-50">
                        <Shield size={32} className="text-[#0a6ed1]" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-3xl font-bold tracking-tight text-white font-sans whitespace-nowrap leading-none">
                            SecureFind
                        </span>
                        <span className="text-sm font-light text-gray-300 tracking-widest uppercase mt-1">
                            Enterprise
                        </span>
                    </div>
                </NavLink>

                {/* Right: Expandable Menu Toggle */}
                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={`p-3 rounded-md text-white hover:bg-white/10 border transition-colors ${isMenuOpen ? 'bg-white/10 border-white/50' : 'border-transparent'}`}
                        aria-label="Toggle menu"
                    >
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>

                    {/* Expandable Dropdown Menu */}
                    {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-4 w-72 bg-[#162645] border border-[#2c3e50] rounded-lg shadow-xl overflow-hidden flex flex-col p-2 origin-top-right z-50">
                            <NavLink
                                to="/"
                                onClick={() => setIsMenuOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 rounded-md text-sm font-bold tracking-wide ${isActive
                                        ? 'bg-[#0a6ed1] text-white shadow-sm'
                                        : 'text-gray-200 hover:bg-white/5'
                                    }`
                                }
                            >
                                <Search size={18} />
                                Check Lost Item
                            </NavLink>

                            {user ? (
                                <>
                                    <div className="h-px bg-white/10 my-2 mx-2"></div>
                                    <NavLink
                                        to="/assistant"
                                        onClick={() => setIsMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-3 rounded-md text-sm font-bold tracking-wide ${isActive
                                                ? 'bg-[#0a6ed1] text-white shadow-sm'
                                                : 'text-gray-200 hover:bg-white/5'
                                            }`
                                        }
                                    >
                                        <Database size={18} />
                                        Assistant
                                    </NavLink>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 px-4 py-3 rounded-md text-sm font-bold text-red-400 hover:bg-red-500/10 hover:text-red-300 w-full text-left mt-1"
                                    >
                                        <LogOut size={18} />
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="h-px bg-white/10 my-2 mx-2"></div>
                                    <NavLink
                                        to="/login"
                                        onClick={() => setIsMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-3 rounded-md text-sm font-bold tracking-wide ${isActive
                                                ? 'bg-white text-[#162645]'
                                                : 'text-gray-200 hover:bg-white/5'
                                            }`
                                        }
                                    >
                                        <LogIn size={18} />
                                        Staff Login
                                    </NavLink>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
