import { useState, useEffect } from "react";
import { useForm, usePage, router } from "@inertiajs/react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiEdit, FiTrash, FiX, FiSearch, FiMail, FiPhone, FiMapPin } from "react-icons/fi";
import { MdOutlinePeople } from "react-icons/md";
import toast, { Toaster } from "react-hot-toast";
import Navigation from "../../Components/Navigation";

const containerVariants = {
    hidden:  { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, when: "beforeChildren" } },
};
const itemVariants = {
    hidden:  { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 120 } },
};

export default function CustomersIndex({ customers, filters }) {
    const { flash } = usePage().props;
    const [search, setSearch]         = useState(filters?.search || "");
    const [showModal, setShowModal]   = useState(false);
    const [editCustomer, setEdit]     = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error)   toast.error(flash.error);
    }, [flash]);

    const { data, setData, errors, processing, reset } = useForm({
        name: "", email: "", phone: "", address: "", city: "", country: "", tax_number: "",
    });

    const openCreate = () => { reset(); setEdit(null); setShowModal(true); };
    const openEdit = (c) => {
        setData({ name: c.name, email: c.email || "", phone: c.phone || "",
            address: c.address || "", city: c.city || "", country: c.country || "", tax_number: c.tax_number || "" });
        setEdit(c); setShowModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editCustomer) {
            router.put(route("customers.update", editCustomer.id), data, {
                onSuccess: () => { setShowModal(false); reset(); },
            });
        } else {
            router.post(route("customers.store"), data, {
                onSuccess: () => { setShowModal(false); reset(); },
            });
        }
    };

    const handleDelete = () => {
        router.delete(route("customers.destroy", deletingId), {
            onSuccess: () => { setDeletingId(null); toast.success("Customer deleted"); },
            onError:   () => toast.error("Cannot delete — has associated invoices"),
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route("customers.index"), { search }, { preserveState: true });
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
                                <MdOutlinePeople className="text-blue-500" /> Customers
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{customers.length} total customers</p>
                        </div>
                        <button onClick={openCreate}
                            className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                            <FiPlus /> Add Customer
                        </button>
                    </div>

                    {/* Search */}
                    <form onSubmit={handleSearch} className="flex gap-3 p-4 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex-1 flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700">
                            <FiSearch className="text-gray-400" />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search by name or email..."
                                className="flex-1 outline-none bg-transparent text-gray-800 dark:text-gray-200 text-sm" />
                        </div>
                        <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors">
                            Search
                        </button>
                    </form>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/30">
                                <tr>
                                    {["Name", "Email", "Phone", "City", "Invoices", "Tax №", "Actions"].map(h => (
                                        <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <motion.tbody variants={containerVariants} initial="hidden" animate="visible"
                                className="divide-y divide-gray-100 dark:divide-gray-700">
                                {customers.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-12 text-gray-400">
                                            <MdOutlinePeople className="text-4xl mx-auto mb-2 text-gray-300" />
                                            <p>No customers yet.</p>
                                        </td>
                                    </tr>
                                ) : customers.map(customer => (
                                    <motion.tr key={customer.id} variants={itemVariants}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-sm">
                                                    {customer.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-medium text-gray-800 dark:text-gray-200">{customer.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-sm text-gray-600 dark:text-gray-300">
                                            {customer.email || <span className="text-gray-300 dark:text-gray-600">—</span>}
                                        </td>
                                        <td className="px-5 py-3 text-sm text-gray-600 dark:text-gray-300">
                                            {customer.phone || <span className="text-gray-300 dark:text-gray-600">—</span>}
                                        </td>
                                        <td className="px-5 py-3 text-sm text-gray-600 dark:text-gray-300">
                                            {customer.city || <span className="text-gray-300 dark:text-gray-600">—</span>}
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-medium">
                                                {customer.invoices_count} invoices
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-sm text-gray-500 dark:text-gray-400">
                                            {customer.tax_number || "—"}
                                        </td>
                                        <td className="px-5 py-3 flex gap-3">
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => openEdit(customer)}
                                                className="text-gray-400 hover:text-blue-500 transition-colors">
                                                <FiEdit size={16} />
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => setDeletingId(customer.id)}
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
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                                    {editCustomer ? "Edit Customer" : "Add Customer"}
                                </h3>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                    <FiX size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-5 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
                                    <input value={data.name} onChange={e => setData("name", e.target.value)} required
                                        className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Customer or company name" />
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            <FiMail className="inline mr-1" />Email
                                        </label>
                                        <input type="email" value={data.email} onChange={e => setData("email", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                            placeholder="email@example.com" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            <FiPhone className="inline mr-1" />Phone
                                        </label>
                                        <input value={data.phone} onChange={e => setData("phone", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                            placeholder="+212 6xx xxx xxx" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        <FiMapPin className="inline mr-1" />Address
                                    </label>
                                    <textarea value={data.address} onChange={e => setData("address", e.target.value)}
                                        rows="2" className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Street address" />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                                        <input value={data.city} onChange={e => setData("city", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                            placeholder="Casablanca" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
                                        <input value={data.country} onChange={e => setData("country", e.target.value)}
                                            className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                            placeholder="Morocco" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tax Number (IF/RC)</label>
                                    <input value={data.tax_number} onChange={e => setData("tax_number", e.target.value)}
                                        className="w-full p-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Optional" />
                                </div>

                                <div className="flex justify-end gap-3 pt-2">
                                    <button type="button" onClick={() => setShowModal(false)}
                                        className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={processing}
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm disabled:opacity-50">
                                        {processing ? "Saving..." : editCustomer ? "Update" : "Add Customer"}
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
                            <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">Delete Customer?</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">This will also remove their invoice association.</p>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setDeletingId(null)}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm">
                                    Cancel
                                </button>
                                <button onClick={handleDelete}
                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm">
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
