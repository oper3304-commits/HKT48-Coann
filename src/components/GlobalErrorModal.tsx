import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, RotateCcw, X } from 'lucide-react';
import { useAppStore } from '../store';
import { translations } from '../data';

export default function GlobalErrorModal() {
  const { error, setError, language } = useAppStore();
  const t = translations[language];

  if (!error) return null;

  const handleRetry = () => {
    if (error.onRetry) {
      error.onRetry();
    }
    setError(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setError(null)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl p-8 flex flex-col items-center text-center space-y-6"
        >
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-black text-gray-900">
              {language === 'kr' ? '문제가 발생했습니다' : language === 'jp' ? 'エラーが発生しました' : 'Something went wrong'}
            </h3>
            <p className="text-sm font-medium text-gray-500 leading-relaxed">
              {error.message}
            </p>
          </div>

          <div className="flex flex-col w-full gap-3">
            {error.onRetry && (
              <button
                onClick={handleRetry}
                className="w-full py-4 bg-black text-white rounded-2xl font-black flex items-center justify-center space-x-2 active:scale-95 transition-transform"
              >
                <RotateCcw className="w-5 h-5" />
                <span>{language === 'kr' ? '다시 시도' : language === 'jp' ? 'やり直す' : 'Retry'}</span>
              </button>
            )}
            <button
              onClick={() => setError(null)}
              className="w-full py-4 bg-gray-100 text-gray-900 rounded-2xl font-black active:scale-95 transition-transform"
            >
              {language === 'kr' ? '닫기' : language === 'jp' ? '閉じる' : 'Close'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
