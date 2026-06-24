import { useState, useEffect } from "react";
import { useForm, usePage, router } from "@inertiajs/react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiEdit, FiTrash, FiX, FiSearch, FiUpload } from "react-icons/fi";
import { MdOutlineLocalFlorist } from "react-icons/md";
import toast, { Toaster } from "react-hot-toast";
import Navigation from "../../Components/Navigation";

const UNITS = ["piece", "kg", "pot", "tray", "bunch", "unit"];
const CATEGORIES = ["Indoor", "Outdoor", "Succulent", "Tropical", "Herbs", "Flowers", "Trees", "Other"];

const containerVariants = {
    hidden:  { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, when: "beforeChildren" } },
};
const itemVariants = {
    hidden:  { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 120 } },
};

export default function PlantsIndex({ plants, categories, filters }) {
    const { flash } = usePage().props;
    const [search, setSearch]         = useState(filters?.search || "");
    const [filterCat, setFilterCat]   = useState(filters?.category || "");
    const [showModal, setShowModal]   = useState(false);
    const [editPlant, setEditPlant]   = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [imgPreview, setImgPreview] = useState(null);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error)   toast.error(flash.error);
    }, [flash]);

    const { data, setData, post, put, errors, processing, reset } = useForm({
        name: "", sku: "", description: "", unit_price: "", unit: "piece",
        tax_rate: "20", stock: "0", category: "", is_active: true, image: null,
    });

    const openCreate = () => {
        reset(); setEditPlant(null); setImgPreview(null); setShowModal(true);
    };

    const openEdit = (plant) => {
        setData({
            name: plant.name, sku: plant.sku || "", description: plant.description || "",
            unit_price: plant.unit_price, unit: plant.unit, tax_rate: plant.tax_rate,
            stock: plant.stock, category: plant.category || "",
            is_active: plant.is_active, image: null,
        });
        setImgPreview(plant.image_url);
        setEditPlant(plant);
        setShowModal(true);
    };

    const handleImage = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) return toast.error("Image must be under 2MB");
        const reader = new FileReader();
        reader.onload = ev => setImgPreview(ev.target.result);
        reader.readAsDataURL(file);
        setData("image", file);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const fd = new FormData();
        Object.keys(data).forEach(k => {
            if (k === "image") { if (data.image) fd.append(k, data.image); }
            else if (k === "is_active") fd.append(k, data.is_active ? "1" : "0");
            else fd.append(k, data[k] ?? "");
        });

        if (editPlant) {
            fd.append("_method", "PUT");
            router.post(route("plants.update", editPlant.id), fd, {
                forceFormData: true,
                onSuccess: () => { setShowModal(false); reset(); },
            });
        } else {
            router.post(route("plants.store"), fd, {
                forceFormData: true,
                onSuccess: () => { setShowModal(false); reset(); },
            });
        }
    };

    const handleDelete = () => {
        router.delete(route("plants.destroy", deletingId), {
            onSuccess: () => { toast.success("Plant deleted"); setDeletingId(null); },
            onError:   () => toast.error("Failed to delete plant"),
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route("plants.index"), { search, category: filterCat }, { preserveState: true });
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
            <Navigation />
            <Toaster position="top-center" reverseOrder={false} />

            <div className="max-w-6xl mx-auto px-4 pb-10">
                <motion.div
                    initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    {/* Header */}
                    <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                                <MdOutlineLocalFlorist className="text-green-500" /> Plants Catalog
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{plants.length} products</p>
                        </div>
                        <button onClick={openCreate}
                            className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                            <FiPlus /> Add Plant
                        </button>
                    </div>

                    {/* Filters */}
                    <form onSubmit={handleSearch} className="flex flex-wrap gap-3 p-4 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex-1 min-w-[200px] flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700">
                            <FiSearch className="text-gray-400" />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search plants..." className="flex-1 outline-none bg-transparent text-gray-800 dark:text-gray-200 text-sm" />
                        </div>
                        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
                            className="border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm">
                            <option value="">All categories</option>
                            {[...CATEGORIES, ...categories.filter(c => !CATEGORIES.includes(c))].map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors">
                            Filter
                        </button>
                    </form>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/30">
                                <tr>
                                    {["Image", "Name / SKU", "Category", "Price", "Unit", "Stock", "Tax", "Status", "Actions"].map(h => (
                                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <motion.tbody variants={containerVariants} initial="hidden" animate="visible"
                                className="divide-y divide-gray-100 dark:divide-gray-700">
                                {plants.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="text-center py-12 text-gray-400">
                                            <MdOutlineLocalFlorist className="text-4xl mx-auto mb-2 text-gray-300" />
                                            <p>No plants yet. Add your first product!</p>
                                        </td>
                                    </tr>
                                ) : plants.map(plant => (
                                    <motion.tr key={plant.id} variants={itemVariants}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                        <td className="px-4 py-3">
                                            {plant.image_url ? (
                                                <img src={plant.image_url} alt={plant.name}
                                                    className="w-10 h-10 rounded-lg object-cover border border-gray-200 dark:border-gray-600" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                                    <MdOutlineLocalFlorist className="text-green-500 text-lg" />
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-800 dark:text-gray-200">{plant.name}</p>
                                            {plant.sku && <p className="text-xs text-gray-400">#{plant.sku}</p>}
                                        </td>
                                        <td className="px-4 py-3">
                                            {plant.category ? (
                                                <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs">
                                                    {plant.category}
                                                </span>
                                            ) : <span className="text-gray-400 text-sm">—</span>}
                                        </td>
                                        <td className="px-4 py-3 text-gray-800 dark:text-gray-200 font-medium">
                                            {Number(plant.unit_price).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-sm capitalize">{plant.unit}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-sm font-medium ${plant.stock > 0 ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                                                {plant.stock}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-sm">{plant.tax_rate}%</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                                plant.is_active
                                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                    : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                                            }`}>
                                                {plant.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 flex gap-3">
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => openEdit(plant)}
                                                className="text-gray-400 hover:text-blue-500 transition-colors">
                                                <FiEdit size={16} />
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => setDeletingId(plant.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors">
                                                <FiTrash size={16} />
                                            </motion.button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </motion.tbody>
                        </table>
                    </div>
                </motion.div>
            </div>

            {/* Add / Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-40 p-4">
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                                    {editPlant ? "Edit Plant" : "Add Plant Product"}
                                </h3>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                    <FiX size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-5 space-y-4">
                                {/* Image */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Image</label>
                                    <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-green-500 transition-colors">
                                        <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
                                        {imgPreview ? (
                                            <div className="relative">
                                                <img src={imgPreview} alt="preview" className="h-20 w-20 object-cover rounded-lg" />
                                                <button type="button" onClick={e => { e.preventDefault(); setImgPreview(null); setData("image", null); }}
                                                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-0.5 hover:bg-red-600">
                                                    <FiX className="text-white w-3 h-3" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center text-gray-400">
                                                <FiUpload className="text-2xl mb-1" />
                                                <span className="text-xs">Upload image (max 2MB)</span>
                                            </div>
                                        )}
                                    </label>
                                </div>

                                {/* Name + SKU */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name *</label>
                                        <input value={data.name} onChange={e => setData("name", e.target.value)} required
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                            placeholder="e.g. Monstera Deliciosa" />
                                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU</label>
                                        <input value={data.sku} onChange={e => setData("sku", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                            placeholder="e.g. PLT-001" />
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                                    <textarea value={data.description} onChange={e => setData("description", e.target.value)}
                                        rows="2" className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Brief description..." />
                                </div>

                                {/* Price + Unit */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Unit Price *</label>
                                        <input type="number" min="0" step="0.01" value={data.unit_price} onChange={e => setData("unit_price", e.target.value)} required
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm" />
                                        {errors.unit_price && <p className="text-red-500 text-xs mt-1">{errors.unit_price}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Unit *</label>
                                        <select value={data.unit} onChange={e => setData("unit", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* Category + Stock */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                                        <select value={data.category} onChange={e => setData("category", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                            <option value="">Select...</option>
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock</label>
                                        <input type="number" min="0" value={data.stock} onChange={e => setData("stock", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm" />
                                    </div>
                                </div>

                                {/* Tax + Active */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tax Rate (%)</label>
                                        <input type="number" min="0" max="100" value={data.tax_rate} onChange={e => setData("tax_rate", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm" />
                                    </div>
                                    <div className="flex items-end pb-1">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" checked={data.is_active} onChange={e => setData("is_active", e.target.checked)}
                                                className="w-4 h-4 text-green-500 border-gray-300 rounded focus:ring-green-500 accent-green-500" />
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active product</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-2">
                                    <button type="button" onClick={() => setShowModal(false)}
                                        className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={processing}
                                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm disabled:opacity-50">
                                        {processing ? "Saving..." : editPlant ? "Update Plant" : "Add Plant"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete confirm */}
            <AnimatePresence>
                {deletingId && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl max-w-xs w-full">
                            <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">Delete Plant?</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">This action cannot be undone.</p>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setDeletingId(null)}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm">
                                    Cancel
                                </button>
                                <button onClick={handleDelete}
                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm">
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
