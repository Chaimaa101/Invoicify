// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { useForm, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.2, delayChildren: 0.3 },
    },
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
};

function ResetPassword({ token, email }) {
    const { flash } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    const { data, setData, post, processing, errors } = useForm({
        token: token,
        email: email || "",
        password: "",
        password_confirmation: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/reset-password");
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-inter container mx-auto w-full min-h-screen flex items-center justify-center px-4"
        >
            <Toaster position="top-center" reverseOrder={false} />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full max-w-md h-fit my-auto rounded-2xl border border-gray-200 px-6 py-8 shadow-lg dark:bg-gray-800 dark:border-gray-700"
            >
                <form onSubmit={handleSubmit}>
                    <motion.h2
                        variants={itemVariants}
                        className="text-3xl font-bold mb-2 text-gray-800 dark:text-white"
                    >
                        Reset your password
                    </motion.h2>
                    <motion.p
                        variants={itemVariants}
                        className="mb-6 text-sm text-gray-500 dark:text-gray-400"
                    >
                        Choose a new password for your account.
                    </motion.p>

                    {/* Email (read-only, pre-filled from link) */}
                    <motion.div variants={itemVariants} className="mb-3">
                        <label className="text-base text-gray-700 mb-1 block dark:text-gray-300">
                            Email
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg outline-none bg-transparent dark:text-white"
                            placeholder="your@email.com"
                        />
                        {errors.email && (
                            <p className="mt-2 text-red-600 dark:text-red-400 text-sm font-medium">
                                {errors.email}
                            </p>
                        )}
                    </motion.div>

                    {/* New Password */}
                    <motion.div variants={itemVariants} className="mb-3">
                        <label className="text-base text-gray-700 mb-1 block dark:text-gray-300">
                            New password
                            {errors.password && (
                                <span className="ml-2 text-red-500 animate-pulse">*</span>
                            )}
                        </label>
                        <div
                            className={`flex gap-2 justify-between items-center px-3 py-2 border ${
                                errors.password
                                    ? "border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-900/20"
                                    : "border-gray-300 hover:border-blue-500 dark:border-gray-600"
                            } rounded-lg transition-all duration-300 ease-in-out`}
                        >
                            <input
                                className="outline-none border-none flex-1 placeholder-gray-400 bg-transparent dark:text-white dark:placeholder-gray-500"
                                type={showPassword ? "text" : "password"}
                                value={data.password}
                                onChange={(e) => setData("password", e.target.value)}
                                placeholder="At least 8 characters"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="text-gray-400 hover:text-gray-600 transition-colors dark:text-gray-500 dark:hover:text-gray-400"
                            >
                                {showPassword ? <FaRegEyeSlash className="text-xl" /> : <FaRegEye className="text-xl" />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="mt-2 text-red-600 dark:text-red-400 text-sm font-medium">
                                {errors.password}
                            </p>
                        )}
                    </motion.div>

                    {/* Confirm Password */}
                    <motion.div variants={itemVariants} className="mb-5">
                        <label className="text-base text-gray-700 mb-1 block dark:text-gray-300">
                            Confirm new password
                        </label>
                        <div className="flex gap-2 justify-between items-center px-3 py-2 border border-gray-300 hover:border-blue-500 dark:border-gray-600 rounded-lg transition-all duration-300 ease-in-out">
                            <input
                                className="outline-none border-none flex-1 placeholder-gray-400 bg-transparent dark:text-white dark:placeholder-gray-500"
                                type={showConfirm ? "text" : "password"}
                                value={data.password_confirmation}
                                onChange={(e) => setData("password_confirmation", e.target.value)}
                                placeholder="Re-enter password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirm(!showConfirm)}
                                className="text-gray-400 hover:text-gray-600 transition-colors dark:text-gray-500 dark:hover:text-gray-400"
                            >
                                {showConfirm ? <FaRegEyeSlash className="text-xl" /> : <FaRegEye className="text-xl" />}
                            </button>
                        </div>
                    </motion.div>

                    {/* Submit */}
                    <motion.button
                        variants={itemVariants}
                        type="submit"
                        disabled={processing}
                        className={`bg-blue-500 hover:bg-blue-600 text-white text-lg w-full py-2 rounded-lg transition-all ${
                            processing ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                    >
                        {processing ? "Resetting..." : "Reset password"}
                    </motion.button>
                </form>
            </motion.div>
        </motion.div>
    );
}

export default ResetPassword;
