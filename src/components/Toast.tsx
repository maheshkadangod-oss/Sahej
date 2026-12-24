import { motion, AnimatePresence } from 'motion/react';

interface ToastProps {
  message: string;
}

export default function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        // At the top, over the app name: lower down it hid the Emergency Helplines button.
        <motion.div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          className="fixed top-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none left-1/2 -translate-x-1/2 z-50 w-max max-w-[86vw] text-center bg-night text-mist text-sm px-5 py-3 rounded-2xl shadow-lg"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
