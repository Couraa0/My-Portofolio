import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";

interface TiltGlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
}

export function TiltGlassCard({
  children,
  className = "",
  glowColor = "rgba(255, 255, 255, 0.45)",
  maxTilt = 4.5,
}: TiltGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    mouseX.set(relX - 0.5);
    mouseY.set(relY - 0.5);
    setGlarePos({ x: relX * 100, y: relY * 100, active: true });
  };

  const handlePointerEnd = () => {
    mouseX.set(0);
    mouseY.set(0);
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div style={{ perspective: 1100 }} className="w-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") handlePointerEnd();
        }}
        style={{
          rotateX,
          rotateY,
        }}
        className={`relative ${className}`}
      >
        {children}

        {/* Specular Cursor Glare */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
          style={{
            opacity: glarePos.active ? 1 : 0,
            background: `radial-gradient(300px circle at ${glarePos.x}% ${glarePos.y}%, ${glowColor}, transparent 68%)`,
          }}
        />

        {/* Specular top glass edge highlight */}
        <div
          className="pointer-events-none absolute inset-x-5 top-0 h-[1.5px] rounded-full z-20"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.92), transparent)",
          }}
        />
      </motion.div>
    </div>
  );
}
