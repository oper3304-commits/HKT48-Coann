import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Youtube, Instagram, Music2, Globe, BookOpen, ShoppingBag, MessageSquare, Mail, Smartphone, Apple, Radio, Heart, Star } from 'lucide-react';
import { useAppStore } from '../store';
import { cn } from '../utils';
import { useState } from 'react';

interface OfficialLinksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type LinkItem = {
  id: string;
  label: { kr: string; en: string; jp: string };
  icon: any;
  url?: string;
  color: string;
  iconColor?: string;
  subLinks?: { label: string; url: string; icon?: any }[];
};

export default function OfficialLinksModal({ isOpen, onClose }: OfficialLinksModalProps) {
  const { language } = useAppStore();
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const links: LinkItem[] = [
    { 
      id: 'official', 
      label: { kr: '공식 사이트', en: 'Official Site', jp: '公式サイト' }, 
      icon: Globe, 
      url: 'https://www.hkt48.jp/', 
      color: 'bg-black',
      iconColor: 'text-white'
    },
    { 
      id: 'youtube', 
      label: { kr: 'YouTube', en: 'YouTube', jp: 'YouTube' }, 
      icon: Youtube, 
      url: 'https://www.youtube.com/user/HKT48', 
      color: 'bg-[#FF0000]',
      iconColor: 'text-white'
    },
    { 
      id: 'sub_youtube', 
      label: { kr: 'Sub YouTube', en: 'Sub YouTube', jp: 'サブYouTube' }, 
      icon: Youtube, 
      url: 'https://www.youtube.com/@HKT48_toto-to', 
      color: 'bg-[#FF0000]/10',
      iconColor: 'text-[#FF0000]'
    },
    { 
      id: 'tiktok', 
      label: { kr: 'TikTok', en: 'TikTok', jp: 'TikTok' }, 
      icon: Music2, 
      url: 'https://www.tiktok.com/@hkt48official', 
      color: 'bg-black',
      iconColor: 'text-white'
    },
    { 
      id: 'instagram', 
      label: { kr: 'Instagram', en: 'Instagram', jp: 'Instagram' }, 
      icon: Instagram, 
      url: 'https://www.instagram.com/official_hkt48', 
      color: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
      iconColor: 'text-white'
    },
    { 
      id: 'x', 
      label: { kr: 'X (Twitter)', en: 'X (Twitter)', jp: 'X (Twitter)' }, 
      icon: X, 
      color: 'bg-black',
      iconColor: 'text-white',
      subLinks: [
        { label: 'Official', url: 'https://x.com/hkt48_official_' },
        { label: '5기생 (5th Gen)', url: 'https://x.com/hkt48_5kisei' },
        { label: '6기생 (6th Gen)', url: 'https://x.com/6kisei_hkt48' },
        { label: '7기생 (7th Gen)', url: 'https://x.com/hkt48_7kisei' },
      ]
    },
    { 
      id: 'showroom', 
      label: { kr: 'SHOWROOM', en: 'SHOWROOM', jp: 'SHOWROOM' }, 
      icon: Smartphone, 
      url: 'https://www.showroom-live.com/r/hkt48_official', 
      color: 'bg-[#00d2ff]/10',
      iconColor: 'text-[#00d2ff]'
    },
    { 
      id: 'fanclub', 
      label: { kr: 'Fanclub', en: 'Fanclub', jp: 'ファンクラブ' }, 
      icon: Heart, 
      url: 'https://hkt48.boosty.app/', 
      color: 'bg-pink-50',
      iconColor: 'text-pink-500'
    },
    { 
      id: 'blog', 
      label: { kr: 'Blog', en: 'Blog', jp: 'ブログ' }, 
      icon: BookOpen, 
      url: 'https://ameblo.jp/hkt48/', 
      color: 'bg-[#2dcd00]/10',
      iconColor: 'text-[#2dcd00]'
    },
    { 
      id: 'goods', 
      label: { kr: 'Goods', en: 'Goods', jp: 'グッズ' }, 
      icon: ShoppingBag, 
      url: 'https://official-goods-store.jp/hkt48/', 
      color: 'bg-gray-100',
      iconColor: 'text-black'
    },
    { 
      id: 'collection', 
      label: { kr: '스타코레', en: 'StarColle', jp: 'スタコレ' }, 
      icon: Star, 
      url: 'https://collection.boosty.app/group/hkt48', 
      color: 'bg-yellow-50',
      iconColor: 'text-yellow-500'
    },
    { 
      id: 'chat', 
      label: { kr: 'Chat', en: 'Chat', jp: 'チャット' }, 
      icon: MessageSquare, 
      url: 'https://sp.boosty.app/HKT48-chat/home', 
      color: 'bg-blue-50',
      iconColor: 'text-blue-500'
    },
    { 
      id: 'mail', 
      label: { kr: 'MAIL', en: 'MAIL', jp: 'メール' }, 
      icon: Mail, 
      color: 'bg-gray-100',
      iconColor: 'text-gray-600',
      subLinks: [
        { label: 'Android', url: 'https://play.google.com/store/apps/details?id=com.camobile.hkt48mail&pli=1', icon: Smartphone },
        { label: 'iOS', url: 'https://apps.apple.com/jp/app/hkt48-mail/id1333900546', icon: Apple },
      ]
    },
    { 
      id: 'radio', 
      label: { kr: 'Radio', en: 'Radio', jp: 'ラジオ' }, 
      icon: Radio, 
      url: 'https://radio.nogi46.me', 
      color: 'bg-purple-50',
      iconColor: 'text-purple-600'
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-[90%] sm:w-full h-auto max-h-[85vh] sm:max-h-[90vh] max-w-lg bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
              <h2 className="text-2xl font-black tracking-tight">Official Links</h2>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                {links.map((link) => {
                  const Icon = link.icon;
                  const isGroup = !!link.subLinks;
                  const isActive = activeGroup === link.id;

                  return (
                    <div key={link.id} className="flex flex-col items-center space-y-2">
                      <button
                        onClick={() => {
                          if (isGroup) {
                            setActiveGroup(isActive ? null : link.id);
                          } else if (link.url) {
                            window.open(link.url, '_blank');
                          }
                        }}
                        className={cn(
                          "w-full aspect-square rounded-[2rem] flex flex-col items-center justify-center transition-all active:scale-95 relative group overflow-hidden",
                          link.color,
                          isActive ? "ring-4 ring-offset-2 ring-black" : ""
                        )}
                      >
                        <Icon className={cn("w-8 h-8 group-hover:scale-110 transition-transform", link.iconColor)} />
                        {!isGroup && (
                          <ExternalLink className={cn("absolute top-3 right-3 w-3 h-3 opacity-30", link.iconColor)} />
                        )}
                      </button>
                      <span className="text-[10px] font-black text-gray-500 text-center leading-tight">
                        {link.label[language]}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Sub Links Area */}
              <AnimatePresence mode="wait">
                {activeGroup && (
                  <motion.div
                    key={activeGroup}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-8 bg-gray-50 rounded-3xl p-4 space-y-3"
                  >
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">
                      {links.find(l => l.id === activeGroup)?.label[language]} Options
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {links.find(l => l.id === activeGroup)?.subLinks?.map((sub, idx) => {
                        const SubIcon = sub.icon || ExternalLink;
                        return (
                          <button
                            key={idx}
                            onClick={() => window.open(sub.url, '_blank')}
                            className="flex items-center space-x-3 p-3 bg-white rounded-2xl border-2 border-gray-100 hover:border-black transition-all active:scale-95"
                          >
                            <div className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center">
                              <SubIcon className="w-4 h-4 text-black" />
                            </div>
                            <span className="text-xs font-bold truncate">{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-gray-50 text-center shrink-0">
              <p className="text-[10px] font-bold text-gray-400">HKT48 Official Social Media & Resources</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
