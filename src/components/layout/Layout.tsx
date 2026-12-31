import { Outlet } from "react-router-dom";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ScrollProgress from "@/components/common/ScrollProgress";
import ScrollSectionConnector, {
  ScrollRibbonNetwork,
} from "@/components/common/ScrollSectionConnector";
import CursorSpotlight from "@/components/common/CursorSpotlight";
import MusicPopup from "@/components/widgets/MusicPopup";
import MobileBottomBar from "@/components/layout/MobileBottomBar";

const Chatbot = lazy(() => import("@/components/widgets/Chatbot"));

const Layout = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mountChatbot, setMountChatbot] = useState(false);
  const pendingChatToggleRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Defer background Chatbot bundle & video mount until after first paint / idle,
  // while still opening immediately if the user taps a "Coura AI" trigger early.
  useEffect(() => {
    const onEarlyToggle = () => {
      if (!mountChatbot) {
        pendingChatToggleRef.current = true;
        setMountChatbot(true);
      }
    };
    window.addEventListener("toggleChatbot", onEarlyToggle);

    const timer = window.setTimeout(() => {
      setMountChatbot(true);
    }, 1200);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("toggleChatbot", onEarlyToggle);
    };
  }, [mountChatbot]);

  useEffect(() => {
    if (mountChatbot && pendingChatToggleRef.current) {
      pendingChatToggleRef.current = false;
      const t = window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent("toggleChatbot"));
      }, 60);
      return () => window.clearTimeout(t);
    }
  }, [mountChatbot]);

  useEffect(() => {
    // Only instantiate Audio element when user actually plays music
    if (!isPlaying && !audioRef.current) return;

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.src = "/Music.mp3";
      audioRef.current.preload = "none";
      audioRef.current.loop = true;
      audioRef.current.volume = 0.5;
    }

    if (isPlaying) {
      audioRef.current.play().catch((e) => console.error("Audio play blocked by browser:", e));
    } else {
      audioRef.current.pause();
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [isPlaying]);

  const toggleAudio = () => setIsPlaying((prev) => !prev);

  return (
    <div className="min-h-screen relative bg-background text-foreground flex flex-col transition-colors duration-300 overflow-x-clip">
      <CursorSpotlight />
      <ScrollProgress />

      <Navbar isPlaying={isPlaying} toggleAudio={toggleAudio} />
      <MusicPopup isPlaying={isPlaying} toggleAudio={toggleAudio} />

      {/* Main Studio Bento Workspace + Continuous Interconnected Abstract Ribbon Network */}
      <main className="relative z-10 flex-1 flex flex-col min-w-0 transition-all duration-300 pb-1">
        <ScrollRibbonNetwork />
        <div className="relative z-[2] flex-1 flex flex-col min-w-0">
          <Outlet />
        </div>
      </main>

      {/* Clean Architectural Terminal Connector Plugging Final Section into Footer (100% Full at Bottom) */}
      <ScrollSectionConnector variant="terminal" />

      <Footer />
      {mountChatbot && (
        <Suspense fallback={null}>
          <Chatbot />
        </Suspense>
      )}
      <MobileBottomBar />
    </div>
  );
};

export default Layout;
