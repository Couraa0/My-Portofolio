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
            className="relative w-full max-w-sm studio-bento-card p-4 sm:p-6 overflow-visible"
          >
            <motion.img
              src="/Coura - Peak.webp"
              alt="Coura peeking"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12 }}
              className="w-16 sm:w-20 h-auto absolute -top-10 sm:-top-12 right-4 sm:right-5 drop-shadow-md pointer-events-none select-none"
              draggable={false}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close QR modal"
              className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border bg-secondary hover:bg-[var(--p-obsidian)] text-muted-foreground hover:text-[var(--p-obsidian-on)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>

            <div className="text-center pt-3 sm:pt-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-[10px] font-mono font-bold studio-badge-accent">
                {BIO_PROFILE.domain}
              </span>
              <h3 className="font-heading font-extrabold text-base sm:text-lg text-foreground mt-2 sm:mt-2.5 m-0">
                Scan to Connect
              </h3>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 m-0">
                Share this QR code at events, on your CV, or in slides
              </p>

              <div className="mt-4 sm:mt-5 mx-auto w-fit p-3 sm:p-4 rounded-2xl bg-white border border-[#ebecef] shadow-xs relative">
                <QRCodeSVG
                  value={BIO_PROFILE.bioUrl}
                  size={180}
                  className="w-[148px] h-[148px] sm:w-[180px] sm:h-[180px]"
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

              <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="studio-btn-secondary py-2 sm:py-2.5 px-3 text-[11.5px] sm:text-xs cursor-pointer"
                >
                  {copied ? <Check size={13.5} className="text-emerald-500" /> : <Copy size={13.5} />}
                  <span>{copied ? "Copied!" : "Copy URL"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="studio-btn-obsidian py-2 sm:py-2.5 px-3 text-[11.5px] sm:text-xs cursor-pointer"
                >
                  <Share2 size={13.5} />
                  <span>Share</span>
                </button>
              </div>

              <a
                href={BIO_PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 sm:mt-3.5 inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors"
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
