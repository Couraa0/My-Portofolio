import { useState, useEffect } from "react";
import { motion, type Variants } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { WifiOff, RefreshCw, Radio } from "lucide-react";

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.12, duration: 0.6, ease: [0.25, 0.4, 0.25, 1] },
    }),
};

const NoConnection = () => {
    const [isRetrying, setIsRetrying] = useState(false);

    const handleRetry = () => {
        setIsRetrying(true);
        setTimeout(() => {
            if (navigator.onLine) {
                window.location.reload();
            } else {
                setIsRetrying(false);
            }
        }, 2000);
    };

    // Auto-reload when connection is back
    useEffect(() => {
        const handleOnline = () => window.location.reload();
        window.addEventListener("online", handleOnline);
        return () => window.removeEventListener("online", handleOnline);
    }, []);

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
            <Helmet>
                <title>Rakha | Offline</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            {/* ── Background decorations ── */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div
                    className="absolute inset-0 opacity-[0.5] bg-graph-paper"
                    style={{
                        maskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)",
                        WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)",
                    }}
                />

                {/* Gradient blobs */}
                <div
                    className="absolute -top-48 -left-48 w-[500px] h-[500px] rounded-full opacity-[0.12] blur-[100px]"
                    style={{ background: "radial-gradient(circle, hsl(37 100% 50%), transparent 70%)" }}
                />
                <div
                    className="absolute -bottom-48 -right-48 w-[500px] h-[500px] rounded-full opacity-[0.1] blur-[100px]"
                    style={{ background: "radial-gradient(circle, hsl(344 85% 60%), transparent 70%)" }}
                />
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-[0.08] blur-[90px]"
                    style={{ background: "radial-gradient(circle, hsl(250 84% 60%), transparent 70%)" }}
                />

                {/* Signal waves animation */}
                {[1, 2, 3].map((ring) => (
                    <motion.div
                        key={ring}
                        animate={{ scale: [1, 2.5], opacity: [0.15, 0] }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            delay: ring * 0.8,
                            ease: "easeOut",
                        }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                            width: 80,
                            height: 80,
                            border: "2px solid hsl(37 100% 50% / 0.3)",
                        }}
                    />
                ))}

                {/* Floating disconnected icons */}
                <motion.div
                    animate={{ y: [0, -12, 0], rotate: [0, 5, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[20%] right-[18%] opacity-25"
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="hsl(37 100% 50%)" strokeWidth="1.5">
                        <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.56 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </motion.div>
                <motion.div
                    animate={{ y: [0, 10, 0], x: [0, -5, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[22%] left-[15%] opacity-20"
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(344 85% 60%)" strokeWidth="1.5">
                        <path d="M23 4v6h-6M1 20v-6h6" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </motion.div>
            </div>

            {/* ── Content ── */}
            <div className="relative z-10 text-center px-6 py-8 max-w-lg mx-auto">

                {/* Inline SVG Coura Offline Mascot (works 100% offline with zero network requests) */}
                <motion.div
                    custom={0}
                    variants={fadeUp}
                    initial="hidden"
                    animate="show"
                    className="relative mb-6 flex justify-center"
                >
                    {/* Soft glow */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div
                            className="w-36 h-36 rounded-full blur-3xl opacity-20"
                            style={{ background: "hsl(37 100% 50%)" }}
                        />
                    </div>

                    <motion.div
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                        className="relative select-none"
                    >
                        <svg
                            width="138"
                            height="148"
                            viewBox="0 0 140 150"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-label="Coura Offline Mascot"
                            className="drop-shadow-xl"
                        >
                            {/* Antennas */}
                            <path d="M52 28L44 13" stroke="#2B3B63" strokeWidth="3.5" strokeLinecap="round" />
                            <circle cx="43" cy="11" r="4.5" fill="#93C5FD" stroke="#2B3B63" strokeWidth="2.5" />
                            <path d="M88 28L96 13" stroke="#2B3B63" strokeWidth="3.5" strokeLinecap="round" />
                            <circle cx="97" cy="11" r="4.5" fill="#F59E0B" stroke="#2B3B63" strokeWidth="2.5" />
                            {/* Disconnected antenna spark */}
                            <path d="M107 6L113 3M109 13L116 14" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />

                            {/* Side ears */}
                            <rect x="19" y="47" width="12" height="24" rx="6" fill="#BFDBFE" stroke="#2B3B63" strokeWidth="3" />
                            <rect x="109" y="47" width="12" height="24" rx="6" fill="#BFDBFE" stroke="#2B3B63" strokeWidth="3" />

                            {/* Head shell */}
                            <rect x="26" y="25" width="88" height="68" rx="22" fill="#F8FAFC" stroke="#2B3B63" strokeWidth="3.5" />
                            {/* Visor screen */}
                            <rect x="34" y="33" width="72" height="52" rx="15" fill="#10203E" />
                            {/* Screen highlight */}
                            <path d="M41 44C41 40.5 43.5 38 47 38H55" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />

                            {/* Dizzy offline eyes (x x) */}
                            <path d="M48 51L56 59M56 51L48 59" stroke="#7DD3FC" strokeWidth="3.2" strokeLinecap="round" />
                            <path d="M84 51L92 59M92 51L84 59" stroke="#7DD3FC" strokeWidth="3.2" strokeLinecap="round" />
                            {/* Wavy offline mouth */}
                            <path d="M59 69C62 66 65 72 68 69C71 66 74 72 77 69C79 67 81 69 81 69" stroke="#7DD3FC" strokeWidth="2.8" strokeLinecap="round" />

                            {/* Arms */}
                            <path d="M35 103L24 120" stroke="#F8FAFC" strokeWidth="11" strokeLinecap="round" />
                            <path d="M35 103L24 120" stroke="#2B3B63" strokeWidth="3.2" strokeLinecap="round" />
                            <circle cx="22" cy="122" r="6" fill="#93C5FD" stroke="#2B3B63" strokeWidth="2.8" />

                            <path d="M105 103L116 120" stroke="#F8FAFC" strokeWidth="11" strokeLinecap="round" />
                            <path d="M105 103L116 120" stroke="#2B3B63" strokeWidth="3.2" strokeLinecap="round" />
                            <circle cx="118" cy="122" r="6" fill="#93C5FD" stroke="#2B3B63" strokeWidth="2.8" />

                            {/* Torso */}
                            <rect x="37" y="95" width="66" height="36" rx="18" fill="#F8FAFC" stroke="#2B3B63" strokeWidth="3.5" />
                            <path d="M39 115C39 124 47 131 56 131H84C93 131 101 124 101 115H39Z" fill="#93C5FD" />
                            {/* Chest C badge */}
                            <path d="M74 104A5 5 0 1 0 74 111" stroke="#3B82F6" strokeWidth="2.6" strokeLinecap="round" />

                            {/* Legs */}
                            <rect x="47" y="129" width="16" height="14" rx="7" fill="#BFDBFE" stroke="#2B3B63" strokeWidth="3" />
                            <rect x="77" y="129" width="16" height="14" rx="7" fill="#BFDBFE" stroke="#2B3B63" strokeWidth="3" />
                        </svg>

                        {/* Offline Wifi badge */}
                        <span
                            className="absolute -bottom-1 -right-2 w-10 h-10 rounded-2xl flex items-center justify-center border border-amber-500/30 bg-card shadow-lg"
                        >
                            <WifiOff size={18} style={{ color: "hsl(37 100% 45%)" }} />
                            <span
                                className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
                                style={{ background: "hsl(344 85% 60%)", animation: "pulse 2s infinite" }}
                            />
                        </span>
                    </motion.div>
                </motion.div>

                {/* Badge */}
                <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show">
                    <div
                        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold mb-4"
                        style={{
                            background: "hsl(37 100% 50% / 0.08)",
                            border: "1px solid hsl(37 100% 50% / 0.25)",
                            color: "hsl(37 100% 38%)",
                        }}
                    >
                        <WifiOff size={12} />
                        Tidak Ada Koneksi Internet
                    </div>
                </motion.div>

                <motion.h2
                    custom={2}
                    variants={fadeUp}
                    initial="hidden"
                    animate="show"
                    className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-3"
                >
                    Kamu sedang{" "}
                    <span className="text-gradient-rose">offline</span>
                </motion.h2>

                <motion.p
                    custom={3}
                    variants={fadeUp}
                    initial="hidden"
                    animate="show"
                    className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6"
                >
                    Coura tidak bisa terhubung ke server karena internet terputus. Halaman akan otomatis dimuat ulang saat jaringan tersambung kembali.
                </motion.p>

                {/* Compact offline status card (no website routes table) */}
                <motion.div
                    custom={4}
                    variants={fadeUp}
                    initial="hidden"
                    animate="show"
                    className="mb-7 rounded-2xl border border-border/70 bg-card/80 backdrop-blur-md px-4 py-3.5 text-left shadow-sm"
                >
                    <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex items-center gap-2 font-semibold text-foreground">
                            <Radio size={14} className="text-amber-500 animate-pulse" />
                            Auto-Reconnect Aktif
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                            Status: Offline
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">
                        Pastikan Wi-Fi, hotspot, atau data seluler kamu aktif, lalu tekan tombol di bawah untuk memeriksa ulang.
                    </p>
                </motion.div>

                {/* CTA Buttons */}
                <motion.div
                    custom={5}
                    variants={fadeUp}
                    initial="hidden"
                    animate="show"
                    className="flex flex-wrap items-center justify-center gap-4"
                >
                    <button
                        onClick={handleRetry}
                        disabled={isRetrying}
                        className="group rounded-full px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:scale-105 flex items-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
                        style={{
                            background: "linear-gradient(135deg, hsl(37 100% 50%), hsl(344 85% 60%))",
                            boxShadow: "0 8px 30px hsl(37 100% 50% / 0.25)",
                        }}
                    >
                        <RefreshCw size={16} className={isRetrying ? "animate-spin" : ""} />
                        {isRetrying ? "Mencoba..." : "Coba Lagi"}
                    </button>
                </motion.div>

                {/* Footer brand */}
                <motion.div
                    custom={6}
                    variants={fadeUp}
                    initial="hidden"
                    animate="show"
                    className="mt-9"
                >
                    <span className="font-heading text-lg font-bold tracking-tight">
                        <span className="text-gradient">Rakha</span>
                        <span className="text-muted-foreground/50">.</span>
                    </span>
                    <p className="text-[10px] text-muted-foreground/50 mt-1">
                        © {new Date().getFullYear()} Muhammad Rakha Syamputra
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default NoConnection;
