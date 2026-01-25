
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import "./LandingPage.css";

export default function LandingPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const allTiles = [
        {
            icon: "📦",
            title: "Inventory",
            description: "Manage and review private inventory records.",
            roles: ['admin']
        },
        {
            icon: "🔍",
            title: "Lost Item Search",
            description: "Submit text or image inquiries.",
            roles: ['admin', 'user']
        },
        {
            icon: "📝",
            title: "Report Found Item",
            description: "Log a found item.",
            roles: ['admin', 'user']
        },
        {
            icon: "🧠",
            title: "Match Review",
            description: "Verify high-confidence matches.",
            roles: ['admin'] // Assuming review is privileged
        },
        {
            icon: "👥",
            title: "Assistants",
            description: "Manage access and roles.",
            roles: ['admin']
        },
        {
            icon: "⚙️",
            title: "Settings",
            description: "System configuration and logs.",
            roles: ['admin']
        }
    ];

    // Filter tiles based on user role
    const tiles = allTiles.filter(tile => {
        if (!user) return false;
        return tile.roles.includes(user.role);
    });

    return (
        <div className="sap-app">
            {/* Header */}
            <header className="sap-header">
                <div className="sap-header-left">
                    <h1>SAP Internal Tool</h1>
                    <span>Hackathon Prototype</span>
                </div>
                <div className="sap-header-right">
                    <span className="sap-user-name">{user?.username} ({user?.role})</span>
                    <button onClick={handleLogout} className="sap-logout-btn">Logout</button>
                </div>
            </header>

            {/* Main Content */}
            <main className="sap-container">
                <section className="sap-welcome">
                    <h2>Welcome</h2>
                    <p>Select a function to get started.</p>
                </section>

                <section className="sap-tile-grid">
                    {tiles.map((tile, index) => (
                        <div
                            className="sap-tile"
                            key={index}
                            onClick={() => {
                                if (tile.title === "Lost Item Search") {
                                    navigate('/inquiry');
                                } else if (tile.title === "Report Found Item") {
                                    navigate('/report-found');
                                } else if (['Inventory', 'Match Review', 'Assistants'].includes(tile.title)) {
                                    navigate('/assistant');
                                } else {
                                    console.log("Navigation not implemented for this tile yet.");
                                }
                            }}
                        >
                            <div className="sap-tile-icon">{tile.icon}</div>
                            <div className="sap-tile-title">{tile.title}</div>
                            <div className="sap-tile-desc">{tile.description}</div>
                        </div>
                    ))}
                </section>
            </main>

            {/* Footer */}
            <footer className="sap-footer">
                © 2026 Internal SAP-Style Tool
            </footer>
        </div>
    );
}
