"use client";
import { motion } from "framer-motion";
import { EASE_VOGUE, DURATION } from "@/lib/design";

export default function VaultContentEntrance({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?:   number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, delay, ease: EASE_VOGUE }}
    >
      {children}
    </motion.div>
  );
}
