import { Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    MdOutlineReceiptLong,
    MdOutlineLocalFlorist,
    MdOutlinePeople,
    MdOutlineSettings,
    MdOutlineLogout,
    MdOutlineMenu,
    MdOutlineClose,
} from "react-icons/md";

const navLinks = [
    { href: "invoices.index",   label: "Invoices",  icon: MdOutlineReceiptLong },
    { href: "plants.index",     label: "Plants",    icon: MdOutlineLocalFlorist },
    { href: "customers.index",  label: "Customers", icon: MdOutlinePeople },
    { href: "settings.index",   label: "Settings",  icon: MdOutlineSettings },
];

export default function Navigation() {
    const { auth, url } = usePage().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        router.post(route("logout"));
    };

    return (
        <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 mb-6 sticky top-0 z-20 shadow-sm">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href={route("invoices.index")} className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                            <MdOutlineLocalFlorist className="text-white text-lg" />
                        </div>
                        <span className="font-bold text-gray-800 dark:text-white text-lg">
                            PlantInvoice
                        </span>
                    </Link>

                    {/* Desktop nav links */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ href, label, icon: Icon }) => {
                            const active = route().current(href);
                            return (
                                <Link
                                    key={href}
                                    href={route(href)}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                        active
                                            ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400"
                                            : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    }`}
                                >
                                    <Icon className="text-lg" />
                                    {label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* User + logout */}
                    <div className="hidden md:flex items-center gap-3">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                            {auth?.user?.name}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                            <MdOutlineLogout className="text-lg" />
                            Logout
                        </button>
                    </div>

                    {/* Mobile toggle */}
                    <button
                        className="md:hidden text-gray-600 dark:text-gray-300"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <MdOutlineClose size={24} /> : <MdOutlineMenu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="md:hidden border-t border-gray-200 dark:border-gray-700 overflow-hidden"
                    >
                        <div className="px-4 py-3 space-y-1">
                            {navLinks.map(({ href, label, icon: Icon }) => (
                                <Link
                                    key={href}
                                    href={route(href)}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <Icon className="text-lg" />
                                    {label}
                                </Link>
                            ))}
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                                <MdOutlineLogout className="text-lg" />
                                Logout
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
