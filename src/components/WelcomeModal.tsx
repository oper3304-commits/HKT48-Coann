import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Home, BookOpen, Lightbulb } from 'lucide-react';
import { useAppStore } from '../store';

export const WelcomeModal: React.FC = () => {
  const { language, translations, welcomeModalSeen, setWelcomeModalSeen } = useAppStore();
  const t = translations?.[language] || {};

  return (
    <AnimatePresence>
      {!welcomeModalSeen && (
        <motion.div
          key="welcome-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            key="welcome-modal-content"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-[95%] sm:w-full h-auto max-h-[90vh] max-w-none sm:max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
          {/* Header */}
          <div className="bg-black p-6 text-white relative flex justify-center items-center">
            <h2 className="text-xl font-bold">{t.welcome_title}</h2>
            <button
              onClick={() => setWelcomeModalSeen(true)}
              className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors z-10"
              aria-label="Close"
            >
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            <p className="text-gray-700 font-medium leading-relaxed">
              {t.welcome_greeting}
            </p>

            <div className="space-y-4">
              <div className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                  <Home size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{t.welcome_home_title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{t.welcome_home_desc}</p>
                </div>
              </div>

              <div className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600 shrink-0">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{t.welcome_reviews_title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{t.welcome_reviews_desc}</p>
                </div>
              </div>

              <div className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600 shrink-0">
                  <Lightbulb size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{t.welcome_lightstick_title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{t.welcome_lightstick_desc}</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-400 text-center italic">
              {t.welcome_footer}
            </p>
          </div>

          {/* Footer Button */}
          <div className="p-6 pt-0 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <button
              onClick={() => setWelcomeModalSeen(true)}
              className="w-full py-4 bg-black text-white rounded-2xl font-bold shadow-lg shadow-gray-200 active:scale-95 transition-transform"
            >
              {t.complete}
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);
};
