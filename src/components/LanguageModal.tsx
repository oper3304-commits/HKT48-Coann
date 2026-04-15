import { motion, AnimatePresence } from 'motion/react';
import { X, Heart } from 'lucide-react';
import { useAppStore, Language } from '../store';
import { translations } from '../data';
import { cn } from '../utils';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LanguageModal({ isOpen, onClose }: LanguageModalProps) {
  const { language, setLanguage } = useAppStore();
  const t = translations[language];

  const handleSelect = (lang: Language) => {
    setLanguage(lang);
    // 0.2초 대기 후 모달 닫기 (선택된 애니메이션을 보여주기 위함)
    setTimeout(() => {
      onClose();
    }, 250);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[2rem] p-6 pb-12 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
          >
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black tracking-tight">{t.language_settings}</h2>
              <button onClick={onClose} className="p-2 bg-gray-100 rounded-full active:scale-95 transition-transform">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex flex-col space-y-3">
              {(['kr', 'en', 'jp'] as Language[]).map((lang) => {
                const isActive = language === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => handleSelect(lang)}
                    className={cn(
                      "relative p-5 rounded-3xl border-2 font-bold text-lg transition-all active:scale-95 flex items-center justify-between overflow-hidden",
                      isActive ? "border-black bg-black text-white" : "border-gray-100 hover:border-gray-300 bg-white text-black"
                    )}
                  >
                    <span>{lang === 'kr' ? '한국어 (KR)' : lang === 'en' ? 'English (EN)' : '日本語 (JP)'}</span>
                    {isActive && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', bounce: 0.5 }}
                      >
                        <Heart className="w-6 h-6 fill-white text-white animate-pop" />
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
