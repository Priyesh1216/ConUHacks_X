import React, { useState } from 'react';
import { Package, Inbox, Check, X, Upload, Search, CloudLightning } from 'lucide-react';

const AssistantDashboard = () => {
    const [matchRunning, setMatchRunning] = useState(false);
    const [matchFound, setMatchFound] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [inquiries, setInquiries] = useState([]);
    const [inventory, setInventory] = useState([]);

    // Fetch Data on Load
    React.useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [inqRes, invRes] = await Promise.all([
                fetch('http://localhost:8000/inquiries'),
                fetch('http://localhost:8000/inventory')
            ]);

            if (inqRes.ok) {
                const inqData = await inqRes.json();
                setInquiries(inqData.map(i => ({
                    id: i.id,
                    item: i.item_name,
                    desc: i.description,
                    date: i.date_lost || i.created_at.split('T')[0],
                    status: i.status
                })));
            }

            if (invRes.ok) {
                const invData = await invRes.json();
                setInventory(invData.map(i => ({
                    id: i.id,
                    item: i.item_name,
                    location: i.location || i.location_found,
                    confidence: i.confidence || 0
                })));
            }
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        const formData = {
            item_name: e.target.item_name.value,
            description: e.target.description.value,
            date_found: e.target.date_found.value,
            location_found: e.target.location_found.value,
            storage_bin: e.target.storage_bin.value,
            finder_name: e.target.finder_name.value,
            status: "Unmatched"
        };

        try {
            const response = await fetch('http://localhost:8000/inventory', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setIsModalOpen(false);
                fetchDashboardData(); // Refresh lists
            }
        } catch (error) {
            console.error("Failed to add inventory item", error);
        }
    };

    const runMatch = async (inquiryId) => {
        setMatchFound(null);
        setMatchRunning(inquiryId);

        try {
            const response = await fetch(`http://localhost:8000/match/${inquiryId}`, {
                method: 'POST'
            });

            if (response.ok) {
                const matches = await response.json();
                if (matches.length > 0) {
                    // Start with the highest confidence match
                    const bestMatch = matches[0];
                    setMatchFound({
                        inquiryId,
                        inventoryId: bestMatch.id,
                        confidence: bestMatch.confidence,
                        matchItem: bestMatch
                    });
                } else {
                    alert("No matching items found in inventory with high confidence.");
                }
            }
        } catch (error) {
            console.error("Match failed", error);
        } finally {
            setMatchRunning(false);
        }
    };

    return (
        <div className="space-y-12 py-12 relative">
            {/* Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162645]/80 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="bg-white px-8 py-6 flex items-center justify-between border-b border-gray-100">
                            <div>
                                <h2 className="text-2xl font-bold text-[#162645] mb-1">Add New Inventory Item</h2>
                                <p className="text-gray-500 text-sm">Log a found item into the secure database.</p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-[#162645] transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Body - Scrollable */}
                        <div className="p-8 overflow-y-auto flex-1 bg-white">
                            <form className="space-y-8" onSubmit={handleAddItem} id="add-item-form">
                                <div>
                                    <label className="label">Item Name</label>
                                    <input
                                        name="item_name"
                                        type="text"
                                        placeholder="e.g. Red Scarf"
                                        className="input-field"
                                        autoFocus
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="label">Description & Distinctive Marks</label>
                                    <textarea
                                        name="description"
                                        rows="4"
                                        placeholder="Detailed description of the item..."
                                        className="input-field resize-none leading-relaxed"
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <label className="label">Date Found</label>
                                        <input name="date_found" type="date" className="input-field" />
                                    </div>
                                    <div>
                                        <label className="label">Location Found</label>
                                        <input name="location_found" type="text" placeholder="e.g. Library 3rd Floor" className="input-field" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <label className="label">Storage Bin Location</label>
                                        <input name="storage_bin" type="text" placeholder="e.g. Bin A12" className="input-field border-l-4 border-l-[#f0ab00]" />
                                    </div>
                                    <div>
                                        <label className="label">Finder Name (Optional)</label>
                                        <input name="finder_name" type="text" placeholder="Staff Name" className="input-field" />
                                    </div>
                                </div>

                                <div>
                                    <label className="label">Upload Photo</label>
                                    <div className="border-2 border-dashed border-gray-300 bg-[#f9fafb] hover:bg-gray-50 rounded-lg p-8 text-center relative cursor-pointer group">
                                        <div className="w-12 h-12 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:border-[#0a6ed1]">
                                            <Upload size={20} className="text-gray-400 group-hover:text-[#0a6ed1]" />
                                        </div>
                                        <p className="text-sm text-gray-600 font-medium">Click to upload image</p>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 bg-gray-50 border-t border-gray-200 flex justify-end gap-4">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="btn btn-ghost text-gray-600 hover:text-[#162645] hover:bg-gray-200 border-transparent"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="add-item-form"
                                className="btn btn-primary shadow-lg"
                            >
                                <CloudLightning size={18} />
                                Safe Item to Inventory
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between border-b border-white/10 pb-8">
                <div>
                    <h1 className="text-4xl font-bold text-white mb-2">Assistant Dashboard</h1>
                    <p className="text-lg text-gray-300">Manage lost item inquiries and private inventory.</p>
                </div>
                <div className="flex gap-4">
                    <div className="glass-panel px-6 py-3 flex items-center gap-3 bg-white/5 border border-white/10 shadow-sm backdrop-blur-sm">
                        <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
                        <span className="text-sm font-bold text-green-400 uppercase tracking-wide">System Operational</span>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-12">

                {/* Inquiries Column */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <Inbox size={24} className="text-[#4db8ff]" />
                            Inquiries
                        </h2>
                        <span className="bg-[#0f172a] text-[#4db8ff] border border-[#2c3e50] text-sm px-3 py-1 rounded-full font-bold">{inquiries.length} Active</span>
                    </div>

                    <div className="space-y-6">
                        {inquiries.length === 0 ? (
                            <div className="p-6 text-gray-500 text-center text-sm border border-white/10 rounded">No active inquiries.</div>
                        ) : (
                            inquiries.map(inq => (
                                <div key={inq.id} className="glass-panel p-6 bg-white hover:border-[#0a6ed1] border-l-4 border-l-transparent hover:border-l-[#0a6ed1] transition-none group">
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-bold text-lg text-[#162645]">{inq.item}</h3>
                                        <span className="text-xs text-[#5e6977] font-mono bg-gray-100 px-2 py-1 rounded">{inq.date}</span>
                                    </div>
                                    <p className="text-sm text-[#5e6977] mb-6 line-clamp-2 leading-relaxed">{inq.desc}</p>

                                    <div className="flex justify-between items-center pt-4 border-t border-gray-100 gap-4">
                                        <span className={`text-xs px-3 py-1 rounded font-bold uppercase tracking-wide ${inq.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
                                            {inq.status}
                                        </span>
                                        <button
                                            onClick={() => runMatch(inq.id)}
                                            disabled={matchRunning || matchFound}
                                            className="text-sm bg-[#0a6ed1] hover:bg-[#0050a0] text-white px-5 py-2.5 rounded font-semibold shadow-sm transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {matchRunning === inq.id ? 'Processing...' : 'Run Match'}
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Inventory Column */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <Package size={24} className="text-[#4db8ff]" />
                            Private Inventory
                        </h2>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="btn btn-primary text-sm py-2 px-6 font-bold tracking-wide border-white/20 shadow-lg"
                        >
                            + Add New Item
                        </button>
                    </div>

                    <div className="glass-panel p-8 min-h-[600px] flex flex-col bg-white">
                        {matchRunning ? (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-20">
                                <div className="relative">
                                    <div className="w-16 h-16 border-4 border-gray-200 border-t-[#0a6ed1] rounded-full animate-spin"></div>
                                </div>
                                <p className="text-base text-[#5e6977] font-medium"> analyzing description vectors...</p>
                            </div>
                        ) : matchFound ? (
                            <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-lg p-8 animate-fade-in">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="bg-[#0a6ed1] text-white p-3 rounded-full shadow-md">
                                        <Check size={28} strokeWidth={3} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-[#162645]">Match Identified</h3>
                                        <p className="text-[#0284c7] font-bold">98% Similarity Score</p>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-12 bg-white p-8 rounded border border-gray-200 shadow-sm">
                                    <div>
                                        <p className="text-xs uppercase tracking-widest text-gray-500 mb-2 font-bold">Inquiry</p>
                                        <p className="font-bold text-lg text-[#162645] mb-2">Blue Leather Wallet</p>
                                        <p className="text-gray-600 leading-relaxed text-sm">"Lost near Hall Building..."</p>
                                    </div>
                                    <div className="border-l-2 border-[#e5e7eb] pl-8">
                                        <p className="text-xs uppercase tracking-widest text-[#0a6ed1] mb-2 font-bold">Inventory Match</p>
                                        <p className="font-bold text-lg text-[#162645] mb-2">Blue Wallet (Coach)</p>
                                        <p className="text-gray-600 leading-relaxed text-sm">Location: <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-[#162645] font-bold">B3</span></p>
                                    </div>
                                </div>

                                <div className="mt-8 flex gap-8">
                                    <button className="btn btn-primary bg-[#16a34a] hover:bg-[#15803d] border-none shadow-sm">
                                        Notify User & Init Claim
                                    </button>
                                    <button onClick={() => setMatchFound(null)} className="btn btn-ghost px-8 text-gray-600 hover:text-[#162645]">
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {inventory.length === 0 ? (
                                        <div className="col-span-3 text-center p-8 text-gray-400">Inventory is empty. Add items to start.</div>
                                    ) : (
                                        inventory.map(item => (
                                            <div key={item.id} className="bg-white rounded border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-[#0a6ed1] transition-none relative group">

                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="w-10 h-10 rounded bg-[#f0f4f8] flex items-center justify-center text-[#162645]">
                                                        <Package size={20} />
                                                    </div>
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 truncate w-16 text-right" title={item.id}>{String(item.id).substring(20)}</span>
                                                </div>

                                                <h4 className="font-bold text-base mb-2 text-[#162645]">{item.item}</h4>
                                                <p className="text-xs text-gray-500 mb-6 flex items-center gap-2 font-medium">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                                                    {item.location}
                                                </p>

                                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                                                    <span className="text-xs text-gray-400 font-medium">{item.confidence}% Match</span>
                                                    <span className={`text-[10px] px-2 py-1 rounded uppercase tracking-wider font-bold ${item.confidence > 80 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                        {item.confidence > 80 ? 'Matched' : 'Unmatched'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="mt-12 text-center text-gray-400 text-sm p-6 bg-[#f9fafb] rounded border border-gray-200">
                                    <p className="font-medium">Inventory is indexed securely. Public access is restricted.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssistantDashboard;
