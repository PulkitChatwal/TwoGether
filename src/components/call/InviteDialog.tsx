"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Link2, X } from "lucide-react";
import { generateInviteAction } from "@/app/room/[slug]/actions";

export function InviteDialog({
  slug,
  open,
  onClose,
}: {
  slug: string;
  open: boolean;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);

  async function generate() {
    setLoading(true);
    setError(undefined);
    const result = await generateInviteAction(slug);
    setLoading(false);
    if (result.ok) setUrl(result.url);
    else setError(result.error);
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked; user can select manually */
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-sm rounded-3xl p-7 shadow-soft"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/25 to-plum-500/25 text-blush-300">
                  <Link2 className="h-5 w-5" />
                </div>
                <h2 className="font-display text-xl font-semibold">
                  Invite someone in
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Share this link. It works for 24 hours.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-full p-1.5 text-muted transition-colors hover:bg-white/5 hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!url ? (
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="btn-primary w-full text-sm disabled:opacity-60"
              >
                {loading ? "Creating link…" : "Create invite link"}
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5">
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-muted outline-none"
                />
                <button
                  type="button"
                  onClick={copy}
                  className="btn-primary shrink-0 px-4 py-2 text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> Copy
                    </>
                  )}
                </button>
              </div>
            )}

            {error && (
              <p className="mt-3 text-center text-sm text-blush-300">{error}</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
