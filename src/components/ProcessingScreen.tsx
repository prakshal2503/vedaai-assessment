import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function ProcessingScreen({ stepLabel }: { stepLabel: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 min-h-[400px]">
      <motion.div animate={{ scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
        <Sparkles size={40} className="text-orange-500" />
      </motion.div>
      <p className="text-lg font-semibold text-gray-800">Extracting...</p>
      <p className="text-sm text-gray-400">{stepLabel}</p>
    </div>
  );
}