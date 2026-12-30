import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { X, Copy, Check, Share2, ExternalLink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BIO_PROFILE } from "@/data/bioLinks";

interface BioQrModalProps {
  open: boolean;
  onClose: () => void;
}

export function BioQrModal({ open, onClose }: BioQrModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(BIO_PROFILE.bioUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${BIO_PROFILE.name} — Official Links`,
          text: "Connect with Muhammad Rakha Syamputra at",
          url: BIO_PROFILE.bioUrl,
        });
      } catch {
        // cancelled
      }
    } else {
      handleCopy();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm studio-bento-card p-6 overflow-visible"
          >
            <motion.img
              src="/Coura - Peak.webp"
              alt="Coura peeking"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12 }}
              className="w-20 h-auto absolute -top-12 right-5 drop-shadow-md pointer-events-none select-none"
              draggable={false}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close QR modal"
              className="absolute top-4 left-4 w-8 h-8 rounded-full border border-border bg-secondary hover:bg-[var(--p-obsidian)] text-muted-foreground hover:text-[var(--p-obsidian-on)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>

            <div className="text-center pt-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold studio-badge-accent">
                {BIO_PROFILE.domain}
              </span>
              <h3 className="font-heading font-extrabold text-lg text-foreground mt-2.5 m-0">
                Scan to Connect
              </h3>
              <p className="text-xs text-muted-foreground mt-1 m-0">
                Share this QR code at events, on your CV, or in slides
              </p>

              <div className="mt-5 mx-auto w-fit p-4 rounded-2xl bg-white border border-[#ebecef] shadow-xs relative">
                <QRCodeSVG
                  value={BIO_PROFILE.bioUrl}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#141417"
                  level="H"
                  imageSettings={{
                    src: "/letter-r.png",
                    height: 36,
                    width: 36,
                    excavate: true,
                  }}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="studio-btn-secondary py-2.5 px-3 text-xs cursor-pointer"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  <span>{copied ? "Copied!" : "Copy URL"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="studio-btn-obsidian py-2.5 px-3 text-xs cursor-pointer"
                >
                  <Share2 size={14} />
                  <span>Share</span>
                </button>
              </div>

              <a
                href={BIO_PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>Visit mrakha.my.id</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
