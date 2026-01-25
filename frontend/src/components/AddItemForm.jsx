import React from 'react';
import { Upload, CloudLightning } from 'lucide-react';

const AddItemForm = ({ onSubmit, onCancel }) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(e);
    };

    return (
        <form className="space-y-8" onSubmit={handleSubmit} id="add-item-form">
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

            <div className="grid grid-cols-1 gap-8">
                <div>
                    <label className="label">Finder Name (Optional)</label>
                    <input name="finder_name" type="text" placeholder="Staff Name" className="input-field" />
                </div>
            </div>

            <div>
                <label className="label">Upload Photo</label>

                {/* Hidden file input */}
                <input
                    id="photo-upload"
                    name="photo"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                document.getElementById('preview-image').src = e.target.result;
                                document.getElementById('preview-container').classList.remove('hidden');
                                document.getElementById('upload-placeholder').classList.add('hidden');
                            };
                            reader.readAsDataURL(file);
                        }
                    }}
                />

                {/* Clickable button-style container */}
                <button
                    type="button"
                    onClick={() => document.getElementById("photo-upload").click()}
                    className="w-full border-2 border-dashed border-gray-300 bg-[#f9fafb] hover:bg-gray-50 rounded-lg p-8 text-center group transition-colors"
                >
                    <div id="upload-placeholder" className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-white border border-gray-200 rounded-full flex items-center justify-center mb-4 group-hover:border-[#0a6ed1] transition-colors shadow-sm">
                            <Upload size={20} className="text-gray-400 group-hover:text-[#0a6ed1]" />
                        </div>
                        <p className="text-sm font-medium text-gray-700">Click to upload photo</p>
                        <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB</p>
                    </div>

                    <div id="preview-container" className="hidden relative">
                        <img
                            id="preview-image"
                            alt="Preview"
                            className="h-32 w-auto max-w-full mx-auto rounded shadow-sm object-contain"
                        />
                        <div className="mt-4 flex items-center justify-center gap-2 text-green-600 text-sm font-bold">
                            <Upload size={16} />
                            Change Photo
                        </div>
                    </div>
                </button>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn btn-ghost text-gray-600 hover:text-[#162645] hover:bg-gray-200 border-transparent"
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    className="btn btn-primary shadow-lg"
                >
                    <CloudLightning size={18} />
                    Save Item to Inventory
                </button>
            </div>
        </form>
    );
};

export default AddItemForm;
