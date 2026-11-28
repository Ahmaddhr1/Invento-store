"use client";
// A soft fade-and-rise between pages.
import { motion } from "motion/react";

export default function Template({ children }) {
  return (
    <motion.main initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.main>
  );
}
