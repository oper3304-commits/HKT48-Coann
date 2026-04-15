import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Home as HomeIcon, MessageSquare, Zap, Users, Settings as SettingsIcon, ChevronUp } from 'lucide-react';
import { useAppStore, Language } from '../store';
import { translations } from '../data';
import { cn } from '../utils';
import Home from './Home';
import Members from './Members';
import Settings from './Settings';
import Reviews from './Reviews';
import LightstickModal from './LightstickModal';
import OfficialLinksModal from './OfficialLinksModal';
import { WelcomeModal } from './WelcomeModal';

import ErrorBoundary from './ErrorBoundary';
import GlobalErrorModal from './GlobalErrorModal';
import Toast from './Toast';

export default function MainLayout() {
  const { language, setLanguage, translations, setEditingReview, setCurrentView } = useAppStore();
  const t = translations?.[language] || {};
  const [activeTab, setActiveTab] = useState('home');
  const [isLightstickOpen, setIsLightstickOpen] = useState(false);
  const [isOfficialLinksOpen, setIsOfficialLinksOpen] = useState(false);
  const [lightstickMemberId, setLightstickMemberId] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const tabs = [
    { id: 'home', icon: HomeIcon, label: t.home },
    { id: 'reviews', icon: MessageSquare, label: t.reviews },
    { id: 'lightstick', icon: Zap, label: t.lightstick },
    { id: 'members', icon: Users, label: t.members },
    { id: 'settings', icon: SettingsIcon, label: t.settings },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (mainRef.current) {
        setShowScrollTop(mainRef.current.scrollTop > 300);
      }
    };

    const mainElement = mainRef.current;
    if (mainElement) {
      mainElement.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (mainElement) {
        mainElement.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const scrollToTop = () => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleLanguage = () => {
    const langs: Language[] = ['kr', 'en', 'jp'];
    const nextIndex = (langs.indexOf(language) + 1) % langs.length;
    setLanguage(langs[nextIndex]);
  };

  const handleTabClick = (tabId: string) => {
    if (tabId === 'lightstick') {
      setLightstickMemberId(null);
      setIsLightstickOpen(true);
    } else {
      setActiveTab(tabId);
      if (mainRef.current) {
        mainRef.current.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  };

  const handleOpenLightstick = (memberId?: string) => {
    setLightstickMemberId(memberId || null);
    setIsLightstickOpen(true);
  };

  const handleReviewClick = (review: any) => {
    setEditingReview(review);
    setCurrentView('dialogue_editor');
    setActiveTab('reviews');
  };

  return (
    <ErrorBoundary>
      <div className="app-container bg-white text-black">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 flex justify-center safe-top shrink-0">
        <div className="w-full max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="w-10" /> {/* Spacer for centering */}
          
          <button 
            onClick={() => setActiveTab('home')}
            className="text-xl font-black tracking-tight hover:opacity-70 transition-opacity"
          >
            {t.app_name}
          </button>
          
          <motion.button 
            whileTap={{ scale: 0.8, rotate: 180 }}
            onClick={toggleLanguage}
            className="h-10 px-3 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors space-x-1.5"
          >
            <Globe className="w-5 h-5" />
            <span className="text-xs font-black uppercase">{language}</span>
          </motion.button>
        </div>
      </header>

      {/* Main Content */}
      <main ref={mainRef} className="flex-1 w-full overflow-y-auto overflow-x-hidden scrolling-touch">
        <div className="max-w-7xl mx-auto w-full h-full">
          {activeTab === 'home' && (
            <Home 
              onOpenLightstick={handleOpenLightstick} 
              onReviewClick={handleReviewClick}
            />
          )}
          {activeTab === 'reviews' && <Reviews />}
          {activeTab === 'members' && <Members />}
          {activeTab === 'settings' && <Settings />}
          {activeTab !== 'home' && activeTab !== 'reviews' && activeTab !== 'members' && activeTab !== 'settings' && (
            <div className="flex items-center justify-center h-full text-gray-400 font-bold">
              Coming Soon
            </div>
          )}
        </div>
      </main>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-28 right-6 z-50 p-4 bg-black text-white rounded-full shadow-2xl active:scale-90 transition-transform"
          >
            <ChevronUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-100 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center shrink-0">
        <div className="w-full max-w-md flex justify-around items-center px-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id && tab.id !== 'lightstick';
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className="flex flex-col items-center p-2 space-y-1 relative w-16"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-gray-100 rounded-2xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className={cn("w-6 h-6 transition-colors", isActive ? "text-black" : "text-gray-400")} />
                <span className={cn("text-[10px] font-bold transition-colors", isActive ? "text-black" : "text-gray-400")}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <LightstickModal 
        isOpen={isLightstickOpen} 
        onClose={() => setIsLightstickOpen(false)} 
        initialMemberId={lightstickMemberId}
      />

      <OfficialLinksModal 
        isOpen={isOfficialLinksOpen} 
        onClose={() => setIsOfficialLinksOpen(false)} 
      />

      <WelcomeModal />
      <GlobalErrorModal />
      <Toast />
    </div>
  </ErrorBoundary>
);
}
