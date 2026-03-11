"use client"

import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

export default function ClientSideLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  return (
    <AnimatePresence mode="wait">
      {/*
        This key is the most important part. 
        It tells AnimatePresence that the page has changed.
      */}
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 15 }} // Start invisible and slightly down
        animate={{ opacity: 1, y: 0 }}   // Fade in and slide up
        exit={{ opacity: 0, y: -15 }}  // Fade out and slide up
        transition={{ duration: 0.5, ease: "easeInOut" }} // A smooth 0.5s transition
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}