import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MessageCircle,
  QrCode,
  X,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { BIO_LINKS, BIO_PROFILE } from '@/data/bioLinks';

interface QrLinkItem {
  id: string;
  label: string;
  handle: string;
  url: string;
  accentHex: string;
  badge: string;
  icon: LucideIcon;
  iconBg: string;
}

const ADMIN_QR_LINKS: QrLinkItem[] = [
  {
    id: 'portfolio',
    label: 'Official Portfolio',
    handle: 'mrakha.my.id',
    url: BIO_PROFILE.portfolioUrl,
    accentHex: '#0284c7',
    badge: 'WEB UTAMA',
    icon: Globe,
    iconBg: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
  },
  {
    id: 'bio',
    label: 'Bio Link Hub',
    handle: BIO_PROFILE.domain,
    url: BIO_PROFILE.bioUrl,
    accentHex: '#0ea5e9',
    badge: 'LINK HUB',
    icon: Link2,
    iconBg: 'linear-gradient(135deg, #22d3ee 0%, #0ea5e9 100%)',
  },
  {
    id: 'linkedin',
    label: BIO_LINKS.linkedin.title,
    handle: BIO_LINKS.linkedin.handle,
    url: BIO_LINKS.linkedin.url,
    accentHex: '#0A66C2',
    badge: 'PRO',
    icon: Linkedin,
    iconBg: BIO_LINKS.linkedin.iconBg,
  },
  {
    id: 'github',
    label: BIO_LINKS.github.title,
    handle: BIO_LINKS.github.handle,
    url: BIO_LINKS.github.url,
    accentHex: '#4f46e5',
    badge: 'CODE',
    icon: Github,
    iconBg: BIO_LINKS.github.iconBg,
  },
  {
    id: 'instagram',
    label: BIO_LINKS.instagram.title,
    handle: BIO_LINKS.instagram.handle,
    url: BIO_LINKS.instagram.url,
    accentHex: '#e11d48',
    badge: 'SOCIAL',
    icon: Instagram,
    iconBg: BIO_LINKS.instagram.iconBg,
  },
  {
    id: 'whatsapp',
    label: BIO_LINKS.whatsapp.title,
    handle: BIO_LINKS.whatsapp.handle,
    url: BIO_LINKS.whatsapp.url,
    accentHex: '#10b981',
    badge: 'CHAT',
    icon: MessageCircle,
    iconBg: BIO_LINKS.whatsapp.iconBg,
  },
  {
    id: 'gmail',
    label: BIO_LINKS.gmail.title,
    handle: BIO_LINKS.gmail.handle,
    url: BIO_LINKS.gmail.url,
    accentHex: '#2563eb',
    badge: 'EMAIL',
    icon: Mail,
    iconBg: BIO_LINKS.gmail.iconBg,
  },
];

interface AdminLinksQrModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AdminLinksQrModal({ open, onClose }: AdminLinksQrModalProps) {
  const [selectedId, setSelectedId] = useState<string>('portfolio');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const qrWrapRef = useRef<HTMLDivElement>(null);

  const selected = ADMIN_QR_LINKS.find((item) => item.id === selectedId) || ADMIN_QR_LINKS[0];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async (item: QrLinkItem) => {
    const valueToCopy = item.id === 'gmail' ? BIO_PROFILE.email : item.url;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopiedId(item.id);
      toast.success(`${item.label} berhasil disalin!`);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
    } catch {
      toast.error('Gagal menyalin tautan.');
    }
  };

  const handleDownloadQr = () => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (!canvas) {
      toast.error('QR code belum siap diunduh.');
      return;
    }
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `qr-rakha-${selected.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(`QR ${selected.label} berhasil diunduh!`);
  };

  const SelectedIcon = selected.icon;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5 bg-slate-900/45 backdrop-blur-sm animate-[fadeIn_0.18s_ease-out]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="QR Code & Semua Link"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white rounded-[24px] border border-sky-200 shadow-[0_28px_70px_-16px_rgba(2,132,199,0.35)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-sky-500 via-sky-400 to-cyan-400 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/35 flex items-center justify-center shrink-0 backdrop-blur-sm">
              <QrCode size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold leading-tight m-0 truncate">
                QR Code &amp; Semua Link
              </h2>
              <p className="text-[11px] sm:text-xs text-sky-50 m-0 truncate">
                Scan, salin, atau unduh QR untuk portofolio, bio hub, dan sosial media
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/35 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Tutup modal QR"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr] gap-4 sm:gap-5 items-stretch">
          {/* Links List */}
          <div className="flex flex-col gap-2 min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 m-0 mb-0.5">
              Pilih Link ({ADMIN_QR_LINKS.length})
            </p>
            {ADMIN_QR_LINKS.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400 shadow-[0_8px_20px_-10px_rgba(14,165,233,0.45)]'
                      : 'bg-[#f8fbff] hover:bg-white border-sky-100 hover:border-sky-300'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm"
                    style={{ background: item.iconBg }}
                  >
                    <Icon size={17} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-[13px] font-bold text-slate-900 truncate">
                        {item.label}
                      </span>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-white text-sky-700 border border-sky-200 shrink-0">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 m-0 truncate font-medium">
                      {item.handle}
                    </p>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-sky-500 text-white'
                        : 'bg-white text-slate-400 border border-slate-200'
                    }`}
                  >
                    <QrCode size={14} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* QR Preview Card */}
          <div className="bg-gradient-to-b from-sky-50 via-white to-sky-50/70 rounded-[22px] border border-sky-200 p-4 sm:p-5 flex flex-col items-center justify-between text-center gap-3.5">
            <div className="flex flex-col items-center gap-1.5 w-full">
              <span
                className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shadow-md"
                style={{ background: selected.iconBg }}
              >
                <SelectedIcon size={19} />
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 m-0">
                {selected.label}
              </h3>
              <p className="text-[11px] font-mono text-sky-700 bg-sky-100/70 border border-sky-200 rounded-full px-3 py-0.5 m-0 max-w-full truncate">
                {selected.id === 'gmail' ? BIO_PROFILE.email : selected.url}
              </p>
            </div>

            <div
              ref={qrWrapRef}
              className="bg-white p-4 rounded-2xl border-2 border-sky-200 shadow-[0_12px_28px_-14px_rgba(14,165,233,0.45)] flex items-center justify-center"
            >
              <QRCodeCanvas
                value={selected.url}
                size={190}
                level="H"
                includeMargin={true}
                fgColor="#0c4a6e"
                bgColor="#ffffff"
              />
            </div>

            <div className="w-full space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(selected)}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  {copiedId === selected.id ? (
                    <>
                      <Check size={14} className="text-emerald-600" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>

                <a
                  href={selected.url}
                  target={selected.id === 'gmail' ? undefined : '_blank'}
                  rel={selected.id === 'gmail' ? undefined : 'noopener noreferrer'}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-colors no-underline shadow-sm"
                >
                  <ExternalLink size={14} />
                  <span>Buka Link</span>
                </a>
              </div>

              <button
                type="button"
                onClick={handleDownloadQr}
                className="w-full inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Download size={14} />
                <span>Download QR (.PNG)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
