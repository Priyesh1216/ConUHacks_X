    import React, { useState } from 'react';
    import { Upload, CheckCircle, Search, Lock, Shield } from 'lucide-react';

    const UserPortal = () => {
        const [submitted, setSubmitted] = useState(false);
        const [file, setFile] = useState(null);
        const [activeTab, setActiveTab] = useState('submit');
        const [myInquiries, setMyInquiries] = useState([]);
        const [loading, setLoading] = useState(false);

        // Fetch Inquiries
        React.useEffect(() => {
            if (activeTab === 'history') {
                fetchInquiries();
            }
        }, [activeTab]);

        const fetchInquiries = async () => {
            try {
                const response = await fetch('http://localhost:8000/inquiries');
                if (response.ok) {
                    const data = await response.json();
                    // Map API fields to UI fields
                    const formatted = data.map(item => ({
                        id: item.id,
                        item: item.item_name,
                        date: item.date_lost || item.created_at.split('T')[0],
                        status: item.status
                    }));
                    setMyInquiries(formatted);
                }
            } catch (error) {
                console.error("Failed to fetch inquiries", error);
            }
        };

       const handleSubmit = async (e) => {
            e.preventDefault();
            setLoading(true);

            try {
                let imageId = null;

                // 1️⃣ Upload image (optional)
                if (e.target.photo?.files[0]) {
                    const imageForm = new FormData();
                    imageForm.append("file", e.target.photo.files[0]);

                    const imageRes = await fetch("http://localhost:8000/images/upload", {
                        method: "POST",
                        body: imageForm,
                    });

                    if (!imageRes.ok) {
                        throw new Error("Image upload failed");
                    }

                    const imageData = await imageRes.json();
                    imageId = imageData.image_id;
                }

                // 2️⃣ Submit inquiry
                const payload = {
                    item_name: e.target.item_name.value,
                    description: e.target.description.value,
                    date_lost: e.target.date_lost.value || null,
                    location: e.target.location.value || null,
                    status: "Pending",
                    photo_url: imageId,
                };

                const response = await fetch("http://localhost:8000/inquiries", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(errText);
                }

                // ✅ response is defined here
                setSubmitted(true);
                fetchInquiries();

            } catch (err) {
                console.error("Submission failed:", err);
                alert("Submission failed. Check console for details.");
            } finally {
                setLoading(false);
            }
        };

        const handleFileChange = (e) => {
            if (e.target.files[0]) {
                setFile(URL.createObjectURL(e.target.files[0]));
            }
        };

        if (submitted) {
            return (
                <div className="max-w-md mx-auto mt-24 text-center p-12 glass-panel border border-green-200 bg-white shadow-sm">
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle className="text-green-600" size={40} />
                    </div>
                    <h2 className="text-3xl font-bold mb-4 text-[#162645]">Inquiry Received</h2>
                    <p className="text-[#5e6977] mb-10 leading-relaxed text-sm">
                        Our system is securely cross-referencing your description with our private inventory.
                        You will be notified only if a high-confidence match is found.
                    </p>
                    <button
                        onClick={() => setSubmitted(false)}
                        className="btn btn-primary w-full shadow-sm"
                    >
                        Submit another inquiry
                    </button>
                </div>
            );
        }

        return (
            <div className="max-w-7xl mx-auto py-20 px-8">
                <div className="text-center mb-20">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight text-white">
                        Recover your items, <span className="text-[#4db8ff]">privately.</span>
                    </h1>
                    <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                        Secure enterprise matching technology protects your lost property without exposing inventory details.
                    </p>
                </div>

                {/* Tabs - Enterprise Segmented Control */}
                <div className="flex justify-center mb-16 mt-8">
                    <div className="flex gap-8">
                        <button
                            onClick={() => setActiveTab('submit')}
                            className={`btn px-8 py-3 rounded-md text-sm font-bold flex items-center gap-3 border ${activeTab === 'submit' ? 'bg-[#0a6ed1] text-white border-[#0a6ed1] shadow-lg' : 'bg-transparent text-white hover:bg-white/10 border-white/30'}`}
                        >
                            <Search size={18} strokeWidth={2.5} />
                            Submit Inquiry
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`btn px-8 py-3 rounded-md text-sm font-bold flex items-center gap-3 border ${activeTab === 'history' ? 'bg-[#0a6ed1] text-white border-[#0a6ed1] shadow-lg' : 'bg-transparent text-white hover:bg-white/10 border-white/30'}`}
                        >
                            <CheckCircle size={18} strokeWidth={2.5} />
                            My Inquiries
                        </button>
                    </div>
                </div>

                {activeTab === 'submit' ? (
                    <div className="grid md:grid-cols-12 gap-20 items-start">
                        {/* Form Section */}
                        <div className="md:col-span-7 glass-panel p-10 bg-white border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-8 text-[#0a6ed1] bg-[#e5f0fa] p-3 rounded w-fit border border-[#bae6fd]">
                                <Lock size={16} />
                                <span className="text-xs font-bold uppercase tracking-wider">End-to-End Encrypted</span>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div>
                                    <label className="label">Item Name</label>
                                    <input
                                        name="item_name"
                                        type="text"
                                        placeholder="e.g. Blue Leather Wallet"
                                        className="input-field"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="label">Description & Distinctive Marks</label>
                                    <textarea
                                        name="description"
                                        rows="5"
                                        placeholder="e.g. Has a small scratch on the corner..."
                                        className="input-field resize-none leading-relaxed"
                                        required
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <label className="label">Date Lost</label>
                                        <input name="date_lost" type="date" className="input-field" />
                                    </div>
                                    <div>
                                        <label className="label">Location</label>
                                        <input name="location" type="text" placeholder="e.g. Hall Building" className="input-field" />
                                    </div>
                                </div>

                                <div>
                                    <label className="label">Upload Photo (Optional)</label>
                                    <div className="border-2 border-dashed border-gray-300 bg-[#f9fafb] hover:bg-gray-50 rounded-lg p-12 text-center relative cursor-pointer group">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                            onChange={handleFileChange}
                                        />

                                        {file ? (
                                            <div className="relative">
                                                <img src={file} alt="Preview" className="max-h-56 mx-auto rounded shadow-lg" />
                                                <span className="text-sm text-green-600 mt-4 block font-bold">Photo Added Successfully</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:border-[#0a6ed1] transition-colors">
                                                    <Upload size={24} className="text-gray-400 group-hover:text-[#0a6ed1]" />
                                                </div>
                                                <p className="text-base text-gray-600 font-medium">Click to upload or drag and drop</p>
                                                <p className="text-xs text-gray-400 mt-2">PNG, JPG up to 10MB</p>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary w-full text-lg py-4 mt-8 shadow-sm">
                                    <Search size={20} strokeWidth={3} />
                                    Start Secure Search
                                </button>
                            </form>
                        </div>

                        {/* Visual Section */}
                        <div className="md:col-span-5 space-y-8 md:mt-4">
                            <div className="rounded-lg p-10 bg-white border border-gray-200 shadow-sm relative overflow-hidden">
                                <h3 className="font-bold text-xl mb-6 text-[#162645] relative z-10">Process Overview</h3>
                                <ul className="space-y-8 relative z-10">
                                    <li className="flex gap-4 items-start">
                                        <div className="flex-shrink-0 w-8 h-8 bg-[#e5f0fa] rounded-full flex items-center justify-center text-sm font-bold text-[#0a6ed1]">1</div>
                                        <p className="text-[#5e6977] text-sm leading-relaxed">You submit a private inquiry. Details remain encrypted.</p>
                                    </li>
                                    <li className="flex gap-4 items-start">
                                        <div className="flex-shrink-0 w-8 h-8 bg-[#e5f0fa] rounded-full flex items-center justify-center text-sm font-bold text-[#0a6ed1]">2</div>
                                        <p className="text-[#5e6977] text-sm leading-relaxed">System cross-references description vectors securely.</p>
                                    </li>
                                    <li className="flex gap-4 items-start">
                                        <div className="flex-shrink-0 w-8 h-8 bg-[#e5f0fa] rounded-full flex items-center justify-center text-sm font-bold text-[#0a6ed1]">3</div>
                                        <p className="text-[#5e6977] text-sm leading-relaxed">Match alerts are sent only when confidence &gt; 95%.</p>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-[#162645] p-10 rounded-lg shadow-sm text-white">
                                <p className="text-lg italic leading-relaxed font-light opacity-90">
                                    "Enterprise-grade security ensures lost items aren't exposed to public view, mitigating fraud."
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-5xl mx-auto animate-fade-in">
                        <div className="space-y-4">
                            {myInquiries.map(ticket => (
                                <div key={ticket.id} className="glass-panel p-6 flex items-center justify-between group bg-white border border-gray-200 shadow-sm hover:border-[#0a6ed1] transition-all">
                                    <div className="flex gap-6 items-center">
                                        <div className="w-12 h-12 bg-[#f0f4f8] rounded flex items-center justify-center text-gray-400">
                                            <Search size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-[#162645] mb-0.5">{ticket.item}</h3>
                                            <p className="text-sm text-gray-500">Submitted on {ticket.date}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wide ${ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                            ticket.status === 'Under Review' ? 'bg-amber-100 text-amber-700' :
                                                'bg-gray-100 text-gray-600'
                                            }`}>
                                            {ticket.status}
                                        </span>
                                        <span className="text-xs text-gray-400 font-mono tracking-wider">{ticket.id}</span>
                                    </div>
                                </div>
                            ))}

                            <div className="text-center mt-12 p-8 border-2 border-dashed border-gray-200 rounded-lg bg-[#f9fafb]">
                                <p className="text-gray-500 mb-1 font-medium text-sm">Don't see your inquiry?</p>
                                <p className="text-xs text-gray-400">Resolved items are archived after 30 days.</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    export default UserPortal;
