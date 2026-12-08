import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sprout } from "lucide-react";
import { transition } from "@/motionConfig";

/** Shown for a moment after the account is created, before email verification. */
export default function SignUpSuccess({ name }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={transition}
      className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-sm sm:p-10"
    >
      <div className="flex justify-center mb-4">
        <span className="bg-green-100 text-green-600 rounded-full p-4">
          <Sprout size={32} />
        </span>
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Account created!
      </h2>
      <p className="text-gray-500 mb-6">
        Welcome to FarmBridge, <strong>{name}</strong>. Your journey
        starts now.
      </p>
      <Link
        to="/"
        className="inline-block w-full py-3 rounded-full bg-green-500 hover:bg-green-600 transition-colors text-white font-bold text-sm text-center"
      >
        Go to Home
      </Link>
    </motion.div>
  );
}
