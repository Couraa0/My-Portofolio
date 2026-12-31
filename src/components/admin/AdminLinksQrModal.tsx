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

  const handleSelectLink = (id: string) => {
    setSelectedId(id);
  };

  const SelectedIcon = selected.icon;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-900/45 backdrop-blur-sm animate-[fadeIn_0.18s_ease-out]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="QR Code & Semua Link"
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] sm:max-h-[90vh] bg-white rounded-t-[28px] sm:rounded-[28px] border border-[#ebecef] shadow-[0_28px_70px_-16px_rgba(15,23,42,0.28)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-[#18181b] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <QrCode size={19} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold leading-tight m-0 truncate">
                QR Code &amp; Semua Link
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 m-0 truncate">
                Scan, salin, atau unduh QR untuk portofolio, bio hub, dan sosial media
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Tutup modal QR"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-6 overflow-y-auto grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr] gap-4 sm:gap-5 items-stretch">
          {/* Links List */}
          <div className="order-2 md:order-1 flex flex-col gap-2 min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400 m-0 mb-0.5">
              Pilih Link ({ADMIN_QR_LINKS.length})
            </p>
            {ADMIN_QR_LINKS.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLink(item.id)}
                  className={`w-full text-left flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#18181b] text-white border-[#18181b] shadow-md'
                      : 'bg-[#f7f8fa] hover:bg-white border-[#ebecef] hover:border-zinc-300'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-2xs"
                    style={{ background: item.iconBg }}
                  >
                    <Icon size={17} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs sm:text-[13px] font-bold truncate ${
                          isSelected ? 'text-white' : 'text-[#141417]'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${
                          isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-white text-zinc-600 border border-[#ebecef]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] m-0 truncate font-medium ${
                        isSelected ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {item.handle}
                    </p>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-white text-[#18181b]'
                        : 'bg-white text-zinc-400 border border-[#ebecef]'
                    }`}
                  >
                    <QrCode size={14} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* QR Preview Card */}
          <div className="order-1 md:order-2 bg-[#f7f8fa] rounded-[24px] border border-[#ebecef] p-4 sm:p-5 flex flex-col items-center justify-between text-center gap-3 sm:gap-3.5">
            <div className="flex flex-col items-center gap-1.5 w-full">
              <span
                className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shadow-sm"
                style={{ background: selected.iconBg }}
              >
                <SelectedIcon size={19} />
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-[#141417] m-0">
                {selected.label}
              </h3>
              <p className="text-[11px] font-mono text-zinc-700 bg-white border border-[#ebecef] rounded-full px-3 py-0.5 m-0 max-w-full truncate">
                {selected.id === 'gmail' ? BIO_PROFILE.email : selected.url}
              </p>
            </div>

            <div
              ref={qrWrapRef}
              className="bg-white p-3 sm:p-4 rounded-2xl border border-[#ebecef] shadow-xs flex items-center justify-center"
            >
              <QRCodeCanvas
                value={selected.url}
                size={176}
                level="H"
                includeMargin={true}
                fgColor="#141417"
                bgColor="#ffffff"
                className="w-[156px] h-[156px] sm:w-[186px] sm:h-[186px]"
              />
            </div>

            <div className="w-full space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(selected)}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full bg-white hover:bg-zinc-100 border border-[#ebecef] text-[#141417] text-xs font-bold transition-colors cursor-pointer"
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
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full bg-[#18181b] hover:bg-[#27272a] text-white text-xs font-bold transition-colors no-underline shadow-2xs"
                >
                  <ExternalLink size={14} />
                  <span>Buka Link</span>
                </a>
              </div>

              <button
                type="button"
                onClick={handleDownloadQr}
                className="w-full inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full text-white text-xs font-bold transition-all cursor-pointer border-0"
                style={{ background: '#ff5724' }}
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
