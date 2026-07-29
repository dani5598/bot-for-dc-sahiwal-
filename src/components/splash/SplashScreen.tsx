"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, Sparkles } from "lucide-react";
import { BRANDING, brandName } from "@/lib/branding";

/**
 * Branded splash overlay shown briefly on first load, then fades to reveal the
 * page. Carries the BITSOL Marketing attribution.
 */
export function SplashScreen({ duration = 2000 }: { duration?: number }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(t);
  }, [duration]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="gov-gradient fixed inset-0 z-[100] flex flex-col items-center justify-center text-white"
          role="status"
          aria-label={`${BRANDING.product.name} loading`}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 140, damping: 14 }}
            className="flex flex-col items-center gap-5"
          >
            <div className="relative">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/20" />
              <div className="relative grid size-20 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/30 backdrop-blur-md">
                <Building2 className="size-10" />
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight">
                {BRANDING.product.name}
              </h1>
              <p className="mt-1 text-sm text-white/80">
                {BRANDING.product.department}
              </p>
              <p className="mt-0.5 text-xs text-white/60">
                {BRANDING.product.subtitle}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="absolute bottom-10 flex flex-col items-center gap-1 text-xs text-white/70"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5" /> {BRANDING.product.poweredBy}
            </span>
            <span>
              Powered by <span className="font-semibold text-white">{brandName}</span>
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
