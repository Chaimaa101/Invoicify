// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { Link, useForm, usePage } from "@inertiajs/react";
import { useEffect } from "react";
import { HiOutlineMail } from "react-icons/hi";
import { FiArrowLeft } from "react-icons/fi";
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

function ForgotPassword() {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/forgot-password");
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
                    <Link
                        href={route("login")}
                        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 mb-4 transition-colors"
                    >
                        <FiArrowLeft /> Back to sign in
                    </Link>

                    <motion.h2
                        variants={itemVariants}
                        className="text-3xl font-bold mb-2 text-gray-800 dark:text-white"
                    >
                        Forgot your password?
                    </motion.h2>
                    <motion.p
                        variants={itemVariants}
                        className="mb-6 text-sm text-gray-500 dark:text-gray-400"
                    >
                        No worries. Enter your email and we'll send you a link
                        to reset it.
                    </motion.p>

                    {/* Email Input */}
                    <motion.div variants={itemVariants} className="mb-4">
                        <label
                            className="text-base text-gray-700 mb-1 block dark:text-gray-300"
                            htmlFor="email"
                        >
                            Email
                            {errors.email && (
                                <span className="ml-2 text-red-500 animate-pulse">*</span>
                            )}
                        </label>
                        <div
                            className={`flex gap-2 justify-between items-center px-3 py-2 border ${
                                errors.email
                                    ? "border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-900/20"
                                    : "border-gray-300 hover:border-blue-500 dark:border-gray-600"
                            } rounded-lg transition-all duration-300 ease-in-out`}
                        >
                            <input
                                className="outline-none border-none flex-1 placeholder-gray-400 bg-transparent dark:text-white dark:placeholder-gray-500"
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Enter your email"
                                value={data.email}
                                onChange={(e) => setData("email", e.target.value)}
                                aria-invalid={!!errors.email}
                                aria-describedby="emailError"
                            />
                            <HiOutlineMail
                                className={`text-xl ${
                                    errors.email
                                        ? "text-red-500 dark:text-red-400"
                                        : "text-gray-400 dark:text-gray-500"
                                } transition-colors duration-300`}
                            />
                        </div>
                        {errors.email && (
                            <p
                                id="emailError"
                                className="mt-2 text-red-600 dark:text-red-400 text-sm font-medium"
                            >
                                {errors.email}
                            </p>
                        )}
                    </motion.div>

                    {/* Submit Button */}
                    <motion.button
                        variants={itemVariants}
                        type="submit"
                        disabled={processing}
                        className={`bg-blue-500 hover:bg-blue-600 text-white text-lg w-full py-2 rounded-lg transition-all ${
                            processing ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                    >
                        {processing ? "Sending link..." : "Send reset link"}
                    </motion.button>
                </form>
            </motion.div>
        </motion.div>
    );
}

export default ForgotPassword;
