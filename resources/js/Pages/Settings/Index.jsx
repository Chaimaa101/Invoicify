import { useEffect, useState } from "react";
import { useForm, usePage } from "@inertiajs/react";
import { motion } from "framer-motion";
import { FiUpload, FiX, FiSave } from "react-icons/fi";
import { MdOutlineSettings } from "react-icons/md";
import toast, { Toaster } from "react-hot-toast";
import Navigation from "../../Components/Navigation";

const currencies = [
    { code: "MAD", name: "Moroccan Dirham" },
    { code: "EUR", name: "Euro" },
    { code: "USD", name: "US Dollar" },
    { code: "GBP", name: "British Pound" },
];

export default function SettingsIndex({ settings }) {
    const { flash } = usePage().props;
    const [logoPreview, setLogoPreview] = useState(settings?.logo_url || null);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error)   toast.error(flash.error);
    }, [flash]);

    const { data, setData, post, errors, processing } = useForm({
        company_name:    settings?.company_name    || "",
        company_email:   settings?.company_email   || "",
        company_phone:   settings?.company_phone   || "",
        company_address: settings?.company_address || "",
        company_city:    settings?.company_city    || "",
        company_country: settings?.company_country || "",
        tax_number:      settings?.tax_number      || "",
        default_currency:  settings?.default_currency  || "MAD",
        default_tax_rate:  settings?.default_tax_rate  || "20",
        invoice_terms:   settings?.invoice_terms   || "",
        invoice_notes:   settings?.invoice_notes   || "",
        logo:            null,
    });

    const handleLogoUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) return toast.error("Please upload an image file");
        if (file.size > 2 * 1024 * 1024) return toast.error("File size should be less than 2MB");
        const reader = new FileReader();
        reader.onload = (ev) => setLogoPreview(ev.target.result);
        reader.readAsDataURL(file);
        setData("logo", file);
    };

    const removeLogo = () => { setLogoPreview(null); setData("logo", null); };

    const handleSubmit = (e) => {
        e.preventDefault();
        const fd = new FormData();
        Object.keys(data).forEach(key => {
            if (key === "logo") { if (data.logo) fd.append(key, data.logo); }
            else if (data[key] !== null && data[key] !== undefined) fd.append(key, data[key]);
        });
        post(route("settings.update"), { data: fd, forceFormData: true });
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
            <Navigation />
            <Toaster position="top-center" reverseOrder={false} />

            <div className="max-w-3xl mx-auto px-4 pb-10">
                <motion.div
                    initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center gap-3 p-5 border-b border-gray-200 dark:border-gray-700">
                        <MdOutlineSettings className="text-2xl text-gray-500 dark:text-gray-400" />
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Company Settings</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">This information appears on your invoices</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} encType="multipart/form-data" className="p-6 space-y-6">

                        {/* Logo */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Company Logo
                            </label>
                            <div className="flex items-center gap-4">
                                <label className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
                                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                                    {logoPreview ? (
                                        <div className="relative w-full h-full p-2">
                                            <img src={logoPreview} alt="Logo" className="w-full h-full object-contain rounded-lg" />
                                            <button type="button" onClick={e => { e.preventDefault(); removeLogo(); }}
                                                className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full hover:bg-red-600 transition-colors shadow">
                                                <FiX className="w-3 h-3 text-white" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center text-gray-400 p-3 text-center">
                                            <FiUpload className="text-2xl mb-1" />
                                            <span className="text-xs">Upload logo</span>
                                            <span className="text-xs text-gray-300 dark:text-gray-600">PNG/JPG max 2MB</span>
                                        </div>
                                    )}
                                </label>
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Your company logo</p>
                                    <p>Appears on invoices as a header and as a subtle watermark in the background.</p>
                                    <p className="mt-1 text-xs text-gray-400">Recommended: square PNG with transparent background</p>
                                </div>
                            </div>
                        </div>

                        {/* Company info */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">Company Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company Name</label>
                                    <input value={data.company_name} onChange={e => setData("company_name", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Your company name" />
                                    {errors.company_name && <p className="text-red-500 text-xs mt-1">{errors.company_name}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                    <input type="email" value={data.company_email} onChange={e => setData("company_email", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="company@email.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                                    <input value={data.company_phone} onChange={e => setData("company_phone", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="+212 6xx xxx xxx" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tax Number (IF/RC)</label>
                                    <input value={data.tax_number} onChange={e => setData("tax_number", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="IF / RC number" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                                    <input value={data.company_city} onChange={e => setData("company_city", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Casablanca" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
                                    <input value={data.company_country} onChange={e => setData("company_country", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Morocco" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                                    <textarea value={data.company_address} onChange={e => setData("company_address", e.target.value)}
                                        rows="2" className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="Street address" />
                                </div>
                            </div>
                        </div>

                        {/* Invoice defaults */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">Invoice Defaults</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default Currency</label>
                                    <select value={data.default_currency} onChange={e => setData("default_currency", e.target.value)}
                                        className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm">
                                        {currencies.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default Tax Rate (%)</label>
                                    <div className="relative">
                                        <input type="number" min="0" max="100" value={data.default_tax_rate}
                                            onChange={e => setData("default_tax_rate", e.target.value)}
                                            className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm" />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default Invoice Notes</label>
                                    <textarea value={data.invoice_notes} onChange={e => setData("invoice_notes", e.target.value)}
                                        rows="2" className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="e.g. Thank you for your business!" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Terms</label>
                                    <textarea value={data.invoice_terms} onChange={e => setData("invoice_terms", e.target.value)}
                                        rows="2" className="w-full p-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                                        placeholder="e.g. Payment due within 30 days of invoice date." />
                                </div>
                            </div>
                        </div>

                        {/* Save button */}
                        <div className="flex justify-end pt-2">
                            <button type="submit" disabled={processing}
                                className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                                <FiSave />
                                {processing ? "Saving..." : "Save Settings"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
