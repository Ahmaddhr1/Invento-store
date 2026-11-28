"use client";
// A soft fade between pages. Opacity only: moving the whole page would make
// the phone repaint everything on each navigation.
import { motion } from "motion/react";

export default function Template({ children }) {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, ease: "easeOut" }}>
      {children}
    </motion.main>
  );
}
