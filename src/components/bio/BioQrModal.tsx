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
      toast.success("Link berhasil disalin!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin link.");
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${BIO_PROFILE.name} — Official Links`,
          text: "Terhubung dengan Muhammad Rakha Syamputra di",
          url: BIO_PROFILE.bioUrl,
        });
      } catch {
        // User cancelled native share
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-blue-200/80 dark:border-sky-400/20 p-6 shadow-2xl overflow-visible"
          >
            {/* Coura peeking decoration */}
            <motion.img
              src="/Coura - Peak.png"
              alt="Coura peeking"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="w-20 h-auto absolute -top-12 right-5 drop-shadow-xl pointer-events-none select-none"
              draggable={false}
            />

            <button
              onClick={onClose}
              aria-label="Tutup modal QR"
              className="absolute top-4 left-4 w-8 h-8 rounded-full border border-border bg-background/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X size={16} />
            </button>

            <div className="text-center pt-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-semibold bg-blue-500/10 text-blue-600 dark:text-sky-400 border border-blue-500/20">
                {BIO_PROFILE.domain}
              </span>
              <h3 className="font-heading font-bold text-lg text-foreground mt-2.5">
                Scan untuk Terhubung
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Bagikan QR Code ini di event, CV, atau presentasi
              </p>

              {/* QR Code Wrapper */}
              <div className="mt-5 mx-auto w-fit p-4 rounded-2xl bg-white shadow-inner border border-slate-200 relative">
                <QRCodeSVG
                  value={BIO_PROFILE.bioUrl}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#0f172a"
                  level="H"
                  imageSettings={{
                    src: "/letter-r.png",
                    height: 36,
                    width: 36,
                    excavate: true,
                  }}
                />
              </div>

              {/* Action Buttons */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-semibold border border-border bg-background/80 hover:bg-muted transition-all active:scale-95"
                >
                  {copied ? <Check size={14} style={{ color: "#10b981" }} /> : <Copy size={14} />}
                  {copied ? "Tersalin!" : "Copy URL"}
                </button>
                <button
                  onClick={handleNativeShare}
                  className="flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition-all hover:opacity-95 active:scale-95"
                  style={{ background: "linear-gradient(135deg, hsl(215 100% 55%), hsl(196 100% 47%))" }}
                >
                  <Share2 size={14} />
                  Bagikan
                </button>
              </div>

              <a
                href={BIO_PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Kunjungi mrakha.my.id <ExternalLink size={11} />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
