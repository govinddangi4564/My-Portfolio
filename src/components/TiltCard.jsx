import { motion } from "framer-motion";

export default function TiltCard({
  children,
  className = "",
  hoverY = -4,
  style = {},
}) {
  return (
    <motion.div
      whileHover={{ y: hoverY }}
      transition={{
        type: "spring",
        stiffness: 380,
        damping: 28,
      }}
      className={`relative ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}
