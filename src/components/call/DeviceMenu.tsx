"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronUp } from "lucide-react";
import { useMediaDeviceSelect } from "@livekit/components-react";
import { cn } from "@/lib/utils";

/**
 * Compact device picker for a single kind (camera or mic). Renders a small
 * chevron button that pops a list of devices. Custom-styled to match the app
 * rather than using LiveKit's default menu.
 */
export function DeviceMenu({
  kind,
  label,
}: {
  kind: MediaDeviceKind;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const { devices, activeDeviceId, setActiveMediaDevice } =
    useMediaDeviceSelect({ kind });

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Choose ${label}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-7 w-6 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground"
      >
        <ChevronUp
          className={cn(
            "h-4 w-4 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* click-away */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <motion.ul
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="glass absolute bottom-10 left-1/2 z-50 max-h-64 w-64 -translate-x-1/2 overflow-auto rounded-2xl p-1.5 shadow-soft"
            >
              <li className="px-3 py-1.5 text-xs uppercase tracking-wider text-muted/70">
                {label}
              </li>
              {devices.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted">
                  No devices found
                </li>
              )}
              {devices.map((d) => {
                const active = d.deviceId === activeDeviceId;
                return (
                  <li key={d.deviceId}>
                    <button
                      type="button"
                      onClick={() => {
                        void setActiveMediaDevice(d.deviceId);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-white/5",
                        active ? "text-foreground" : "text-muted",
                      )}
                    >
                      <Check
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          active ? "opacity-100 text-blush-300" : "opacity-0",
                        )}
                      />
                      <span className="truncate">
                        {d.label || "Unnamed device"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
