import React, { useState } from 'react';
import { Package, Inbox, Check, X } from 'lucide-react';
import AddItemForm from '../components/AddItemForm';
import SharedLayout from '../components/SharedLayout';

const API = 'http://localhost:8000';

const Thumbnail = ({ photoUrl, alt }) => {
    if (!photoUrl) {
        return (
            <div className="w-14 h-14 rounded-md border border-gray-200 bg-gray-50 flex items-center justify-center text-[10px] text-gray-400 font-bold">
                No Img
            </div>
        );
    }

    return (
        <img
            src={`${API}/images/${photoUrl}`}
            alt={alt}
            className="w-14 h-14 rounded-md border border-gray-200 object-cover bg-gray-50"
            loading="lazy"
            onError={(e) => {
                // fallback if image id is invalid / missing
                e.currentTarget.style.display = 'none';
            }}
        />
    );
};

const AssistantDashboard = () => {
    const [matchRunning, setMatchRunning] = useState(false);
    const [matchFound, setMatchFound] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [inquiries, setInquiries] = useState([]);
    const [inventory, setInventory] = useState([]);

    React.useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [inqRes, invRes] = await Promise.all([
                fetch(`${API}/inquiries`),
                fetch(`${API}/inventory`)
            ]);

            if (inqRes.ok) {
                const inqData = await inqRes.json();
                setInquiries(
                    inqData.map((i) => ({
                        id: i.id,
                        item: i.item_name,
                        desc: i.description,
                        date: i.date_lost || (i.created_at ? i.created_at.split('T')[0] : ''),
                        status: i.status,
                        photo_url: i.photo_url || null, // ✅ keep
                    }))
                );
            }

            if (invRes.ok) {
                const invData = await invRes.json();
                setInventory(
                    invData.map((i) => ({
                        id: i.id,
                        item: i.item_name,
                        location: i.location || i.location_found || '',
                        confidence: i.confidence || 0,
                        photo_url: i.photo_url || null, // ✅ keep
                    }))
                );
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();

        // ⚠️ If you also want image upload here, you need the same 2-step upload flow:
        // 1) POST /images/upload (multipart)
        // 2) POST /inventory with photo_url = returned image_id
        //
        // For now, keeping your original behavior (JSON only).

        const formData = {
            item_name: e.target.item_name.value,
            description: e.target.description.value,
            date_found: e.target.date_found.value,
            location_found: e.target.location_found.value,
            storage_bin: e.target.storage_bin?.value || null,
            finder_name: e.target.finder_name?.value || null,
            status: 'Unmatched'
        };

        try {
            const response = await fetch(`${API}/inventory`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setIsModalOpen(false);
                fetchDashboardData();
            } else {
                console.error('Failed to add inventory item:', await response.text());
            }
        } catch (error) {
            console.error('Failed to add inventory item', error);
        }
    };

    const runMatch = async (inquiryId) => {
        setMatchFound(null);
        setMatchRunning(inquiryId);

        try {
            const response = await fetch(`${API}/match/${inquiryId}`, { method: 'POST' });

            if (response.ok) {
                const matches = await response.json();
                if (matches.length > 0) {
                    const bestMatch = matches[0];
                    setMatchFound({
                        inquiryId,
                        inventoryId: bestMatch.id,
                        confidence: bestMatch.confidence,
                        matchItem: bestMatch
                    });
                } else {
                    alert('No matching items found in inventory with high confidence.');
                }
            } else {
                console.error('Match failed:', await response.text());
            }
        } catch (error) {
            console.error('Match failed', error);
        } finally {
            setMatchRunning(false);
        }
    };

    return (
        <SharedLayout showBackButton={true} title="Assistant Dashboard" maxWidth="1400px">
            <div className="flex items-center justify-between border-b border-gray-200 pb-8 mb-12">
                <div className="sap-welcome mb-0">
                    <h2 className="mb-2">Assistant Dashboard</h2>
                    <p>Manage lost item inquiries and private inventory.</p>
                </div>
                <div className="flex gap-4">
                    <div className="glass-panel px-6 py-3 flex items-center gap-3 bg-white border border-gray-200 shadow-sm">
                        <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                        <span className="text-sm font-bold text-green-600 uppercase tracking-wide">
                            System Operational
                        </span>
                    </div>
                </div>
            </div>

            {/* Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162645]/50 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-gray-200">
                        <div className="bg-white px-8 py-6 flex items-center justify-between border-b border-gray-100">
                            <div>
                                <h2 className="text-2xl font-bold text-[#162645] mb-1">
                                    Add New Inventory Item
                                </h2>
                                <p className="text-gray-500 text-sm">
                                    Log a found item into the secure database.
                                </p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-[#162645] transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 overflow-y-auto flex-1 bg-white">
                            <AddItemForm onSubmit={handleAddItem} onCancel={() => setIsModalOpen(false)} />
                        </div>
                    </div>
                </div>
            )}

            <div className="grid lg:grid-cols-12 gap-12">
                {/* Inquiries Column */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-[#162645] flex items-center gap-3">
                            <Inbox size={24} className="text-[#0a6ed1]" />
                            Inquiries
                        </h2>
                        <span className="bg-[#f0f4f8] text-[#0a6ed1] border border-[#d1d9e6] text-sm px-3 py-1 rounded-full font-bold">
                            {inquiries.length} Active
                        </span>
                    </div>

                    <div className="space-y-6">
                        {inquiries.length === 0 ? (
                            <div className="p-6 text-gray-500 text-center text-sm border border-gray-200 rounded bg-white">
                                No active inquiries.
                            </div>
                        ) : (
                            inquiries.map((inq) => (
                                <div
                                    key={inq.id}
                                    className="glass-panel p-6 bg-white hover:border-[#0a6ed1] border-l-4 border-l-transparent hover:border-l-[#0a6ed1] transition-none group shadow-sm"
                                >
                                    <div className="flex gap-4 items-start mb-3">
                                        <Thumbnail photoUrl={inq.photo_url} alt={inq.item} />

                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold text-lg text-[#162645]">{inq.item}</h3>
                                                <span className="text-xs text-[#5e6977] font-mono bg-gray-100 px-2 py-1 rounded">
                                                    {inq.date}
                                                </span>
                                            </div>
                                            <p className="text-sm text-[#5e6977] mt-2 line-clamp-2 leading-relaxed">
                                                {inq.desc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center pt-4 border-t border-gray-100 gap-4">
                                        <span
                                            className={`text-xs px-3 py-1 rounded font-bold uppercase tracking-wide ${inq.status === 'Pending'
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-gray-100 text-gray-600'
                                                }`}
                                        >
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
                        <h2 className="text-2xl font-bold text-[#162645] flex items-center gap-3">
                            <Package size={24} className="text-[#0a6ed1]" />
                            Private Inventory
                        </h2>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="btn btn-primary text-sm py-2 px-6 font-bold tracking-wide shadow-sm"
                        >
                            + Add New Item
                        </button>
                    </div>

                    <div className="glass-panel p-8 min-h-[600px] flex flex-col bg-white shadow-sm">
                        {matchRunning ? (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-20">
                                <div className="relative">
                                    <div className="w-16 h-16 border-4 border-gray-200 border-t-[#0a6ed1] rounded-full animate-spin" />
                                </div>
                                <p className="text-base text-[#5e6977] font-medium">
                                    analyzing description vectors...
                                </p>
                            </div>
                        ) : matchFound ? (
                            <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-lg p-8 animate-fade-in">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="bg-[#0a6ed1] text-white p-3 rounded-full shadow-md">
                                        <Check size={28} strokeWidth={3} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-[#162645]">Match Identified</h3>
                                        <p className="text-[#0284c7] font-bold">
                                            {Math.round((matchFound.confidence || 0) * 100)}% Similarity Score
                                        </p>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-12 bg-white p-8 rounded border border-gray-200 shadow-sm">
                                    <div>
                                        <p className="text-xs uppercase tracking-widest text-gray-500 mb-2 font-bold">
                                            Inquiry
                                        </p>
                                        <p className="font-bold text-lg text-[#162645] mb-2">
                                            {matchFound.matchItem?.inquiry_item_name || '—'}
                                        </p>
                                        <p className="text-gray-600 leading-relaxed text-sm">
                                            {matchFound.matchItem?.inquiry_description || '—'}
                                        </p>
                                    </div>
                                    <div className="border-l-2 border-[#e5e7eb] pl-8">
                                        <p className="text-xs uppercase tracking-widest text-[#0a6ed1] mb-2 font-bold">
                                            Inventory Match
                                        </p>
                                        <p className="font-bold text-lg text-[#162645] mb-2">
                                            {matchFound.matchItem?.item_name || '—'}
                                        </p>
                                        <p className="text-gray-600 leading-relaxed text-sm">
                                            Location:{' '}
                                            <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-[#162645] font-bold">
                                                {matchFound.matchItem?.location || matchFound.matchItem?.location_found || '—'}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 flex gap-8">
                                    <button className="btn btn-primary bg-[#16a34a] hover:bg-[#15803d] border-none shadow-sm">
                                        Notify User &amp; Init Claim
                                    </button>
                                    <button
                                        onClick={() => setMatchFound(null)}
                                        className="btn btn-ghost px-8 text-gray-600 hover:text-[#162645]"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {inventory.length === 0 ? (
                                        <div className="col-span-3 text-center p-8 text-gray-400">
                                            Inventory is empty. Add items to start.
                                        </div>
                                    ) : (
                                        inventory.map((item) => (
                                            <div
                                                key={item.id}
                                                className="bg-white rounded border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-[#0a6ed1] transition-none relative group"
                                            >
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-start gap-3">
                                                        <Thumbnail photoUrl={item.photo_url} alt={item.item} />

                                                        <div>
                                                            <h4 className="font-bold text-base text-[#162645] leading-tight">
                                                                {item.item}
                                                            </h4>
                                                            <p className="text-xs text-gray-500 mt-1 font-medium">
                                                                {item.location || '—'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span
                                                        className="text-[10px] font-bold uppercase tracking-widest text-gray-400 truncate w-16 text-right"
                                                        title={item.id}
                                                    >
                                                        {String(item.id).substring(20)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                                                    <span className="text-xs text-gray-400 font-medium">
                                                        {item.confidence}% Match
                                                    </span>
                                                    <span
                                                        className={`text-[10px] px-2 py-1 rounded uppercase tracking-wider font-bold ${item.confidence > 80
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-gray-100 text-gray-500'
                                                            }`}
                                                    >
                                                        {item.confidence > 80 ? 'Matched' : 'Unmatched'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="mt-12 text-center text-gray-400 text-sm p-6 bg-[#f9fafb] rounded border border-gray-200">
                                    <p className="font-medium">
                                        Inventory is indexed securely. Public access is restricted.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </SharedLayout>
    );
};

export default AssistantDashboard;
