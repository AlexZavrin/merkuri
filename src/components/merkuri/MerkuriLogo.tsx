import { motion } from "framer-motion";

interface MerkuriLogoProps {
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  speaking?: boolean;
}

export function MerkuriLogo({ size = "md", animated = true, speaking = false }: MerkuriLogoProps) {
  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  return (
    <motion.div
      className={`relative ${sizeClasses[size]} flex items-center justify-center`}
      animate={speaking ? { scale: [1, 1.05, 1] } : animated ? { y: [0, -5, 0] } : {}}
      transition={
        speaking
          ? { duration: 0.5, repeat: Infinity, ease: "easeInOut" }
          : { duration: 3, repeat: Infinity, ease: "easeInOut" }
      }
    >
      {/* Outer glow ring */}
      <motion.div
        className="absolute inset-0 rounded-full merkuri-gradient opacity-30 blur-xl"
        animate={speaking ? { opacity: [0.3, 0.6, 0.3] } : { opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main orb */}
      <div className="relative w-full h-full rounded-full merkuri-gradient p-[2px]">
        <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
          {/* Inner gradient orb */}
          <motion.div
            className="w-3/4 h-3/4 rounded-full merkuri-gradient"
            animate={speaking ? { scale: [0.9, 1.1, 0.9] } : {}}
            transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Mercury symbol stylized */}
            <div className="w-full h-full flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                className="w-1/2 h-1/2 text-background"
                fill="currentColor"
              >
                <circle cx="12" cy="8" r="5" />
                <path d="M12 13v7" strokeWidth="2" stroke="currentColor" />
                <path d="M8 17h8" strokeWidth="2" stroke="currentColor" />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Orbiting particles */}
      {animated && (
        <>
          <motion.div
            className="absolute w-2 h-2 rounded-full bg-primary"
            animate={{
              rotate: 360,
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "24px 24px" }}
          />
          <motion.div
            className="absolute w-1.5 h-1.5 rounded-full bg-secondary"
            animate={{
              rotate: -360,
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "-20px 20px" }}
          />
        </>
      )}
    </motion.div>
  );
}
