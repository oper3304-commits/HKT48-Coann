import { useState, useRef, useMemo } from 'react';
import { useAppStore } from '../store';
import { translations, members, Member } from '../data';
import { getBirthdayInfo, cn, isGraduated, getProxiedImageUrl } from '../utils';
import { Cake, Heart, Zap, MessageSquare, Globe, User } from 'lucide-react';
import { motion, Reorder, AnimatePresence } from 'motion/react';
import MemberProfileModal from './MemberProfileModal';
import OfficialLinksModal from './OfficialLinksModal';
import UpcomingBirthdaysModal from './UpcomingBirthdaysModal';

interface HomeProps {
  onOpenLightstick: (memberId?: string) => void;
  onReviewClick: (review: any) => void;
}

export default function Home({ onOpenLightstick, onReviewClick }: HomeProps) {
  const { language, nickname, biases, biasStartDates, setBiases, reviews, members, translations, dDayFormat, setEditingReview, setCurrentView } = useAppStore();
  const t = translations?.[language] || {};
  const biasesRef = useRef<HTMLElement>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isOfficialLinksOpen, setIsOfficialLinksOpen] = useState(false);
  const [isUpcomingBirthdaysOpen, setIsUpcomingBirthdaysOpen] = useState(false);

  // Random greeting logic
  const greetings = useMemo(() => {
    if (language === 'kr') return [
      '오늘도 HKT48과 함께 즐거운 하루 보내세요! ✨',
      '최애 멤버와 함께 행복한 시간 되세요! 💖',
      'HKT48의 에너지를 받아 힘찬 하루 되세요! ⚡',
      '오늘도 반짝이는 하루가 되길 응원해요! 🌟',
      'HKT48과 함께라면 오늘도 최고의 날! 🌈',
      '멤버들의 미소처럼 밝은 하루 보내세요! 😊',
      '당신의 덕질을 언제나 응원합니다! 📣'
    ];
    if (language === 'jp') return [
      '今日もHKT48と一緒に楽しい一日を！ ✨',
      '推しメンと一緒に幸せな時間を過ごしてください！ 💖',
      'HKT48のパワーで元気な一日を！ ⚡',
      '今日も輝く一日になりますように！ 🌟',
      'HKT48と一緒なら今日も最高の日！ 🌈',
      'メンバーの笑顔のような明るい一日を！ 😊',
      'あなたの推し活をいつも応援しています！ 📣'
    ];
    return [
      'Have a great day with HKT48! ✨',
      'Enjoy your happy time with your bias! 💖',
      'Have an energetic day with HKT48! ⚡',
      'Wishing you a sparkling day today! 🌟',
      'Today is the best day with HKT48! 🌈',
      'Have a bright day like the members\' smiles! 😊',
      'Always rooting for your fan life! 📣'
    ];
  }, [language]);

  const randomGreeting = useMemo(() => {
    return greetings[Math.floor(Math.random() * greetings.length)];
  }, [greetings]);

  // Filter out graduated members
  const activeMembers = members.filter(m => !isGraduated(m.gradDate));

  // We want to keep biases in the order they were selected, so we map over the biases array
  const biasMembers = biases.map(id => activeMembers.find(m => m.id === id)).filter(Boolean) as typeof members;

  const getDDay = (startDate?: string) => {
    if (!startDate) return null;
    const start = new Date(startDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const firstBias = biasMembers[0];
  const lightstickGradient = firstBias?.lightstickColors 
    ? `linear-gradient(135deg, ${firstBias.lightstickColors[0]}, ${firstBias.lightstickColors[1] || firstBias.lightstickColors[0]})`
    : 'linear-gradient(135deg, #000000, #444444)';

  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-12 space-y-10 pb-10 max-w-7xl mx-auto w-full">
      {/* Greeting Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight font-cute">
            {nickname}
          </h1>
          <p className="text-gray-500 font-medium font-cute">{randomGreeting}</p>
        </div>
        <div className="w-16 h-16 rounded-full bg-gray-100 border-2 border-gray-100 overflow-hidden flex-shrink-0">
          {useAppStore.getState().profileImage ? (
            <img src={useAppStore.getState().profileImage!} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <User className="w-8 h-8" />
            </div>
          )}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-6 max-w-4xl mx-auto w-full">
        <button 
          onClick={() => onOpenLightstick()}
          style={{ background: lightstickGradient }}
          className="flex flex-col items-center justify-center p-3 sm:p-4 md:p-8 rounded-2xl sm:rounded-3xl border-2 border-transparent hover:scale-105 transition-all active:scale-95 space-y-1 sm:space-y-2 shadow-lg text-white"
        >
          <Zap className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 drop-shadow-md" />
          <span className="text-[10px] sm:text-xs md:text-lg font-black drop-shadow-md font-cute">{t.lightstick}</span>
        </button>
        <button 
          onClick={() => setIsUpcomingBirthdaysOpen(true)}
          className="flex flex-col items-center justify-center p-3 sm:p-4 md:p-8 bg-gray-50 rounded-2xl sm:rounded-3xl border-2 border-gray-100 hover:border-black transition-colors active:scale-95 space-y-1 sm:space-y-2"
        >
          <Cake className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 text-black" />
          <span className="text-[10px] sm:text-xs md:text-lg font-bold font-cute">{language === 'kr' ? '생일' : language === 'jp' ? '誕生日' : 'Birthdays'}</span>
        </button>
        <button 
          onClick={() => setIsOfficialLinksOpen(true)}
          className="flex flex-col items-center justify-center p-3 sm:p-4 md:p-8 bg-gray-50 rounded-2xl sm:rounded-3xl border-2 border-gray-100 hover:border-black transition-colors active:scale-95 space-y-1 sm:space-y-2"
        >
          <Globe className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 text-black" />
          <span className="text-[10px] sm:text-xs md:text-lg font-bold font-cute">{language === 'kr' ? '공식 사이트' : language === 'jp' ? '公式サイト' : 'Official Site'}</span>
        </button>
      </div>

      {/* My Biases Quick View */}
      {biasMembers.length > 0 && (
        <section ref={biasesRef} className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl md:text-3xl font-black flex items-center space-x-2 font-cute">
              <span>{t.my_biases}</span>
              <Heart className="w-6 h-6 fill-black text-black" />
            </h2>
            <div className="flex items-center space-x-2">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hold & Drag to Reorder</p>
            </div>
          </div>
          
          <div className="overflow-auto pr-2 -mr-2 scrollbar-hide">
            <Reorder.Group 
              axis="y" 
              values={biases} 
              onReorder={setBiases}
              className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10 gap-4 sm:gap-6 p-2"
            >
              {biases.map((id) => {
                const member = activeMembers.find(m => m.id === id);
                if (!member) return null;
                const days = getDDay(biasStartDates[id]);
                
                return (
                  <Reorder.Item 
                    key={id} 
                    value={id}
                    drag
                    whileDrag={{ 
                      scale: 1.1, 
                      rotate: 5,
                      zIndex: 50,
                      boxShadow: "0px 20px 40px rgba(0,0,0,0.15)" 
                    }}
                    className="flex flex-col items-center space-y-3 cursor-grab active:cursor-grabbing"
                  >
                    <div 
                      className="flex flex-col items-center space-y-3"
                      onClick={() => setSelectedMember(member)}
                    >
                      <div className="relative">
                        <motion.div 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-black shadow-lg"
                        >
                          <img 
                            src={getProxiedImageUrl(member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`)} 
                            alt={member.name[language]}
                            className="w-full h-full object-cover object-top pointer-events-none"
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                          />
                        </motion.div>
                        <div className="absolute -bottom-1 -right-1 bg-pink-500 text-white p-1.5 rounded-full border-2 border-white shadow-md pointer-events-none">
                          <Heart className="w-3 h-3 fill-white" />
                        </div>
                      </div>
                      <div className="flex flex-col items-center pointer-events-none text-center">
                        <span className="text-xs sm:text-sm font-black truncate w-20 sm:w-24">{member.name[language]}</span>
                        {days !== null && (
                          <span className="text-[10px] font-black text-pink-500">
                            {dDayFormat === 'days' ? `D+${days}` : biasStartDates[id]?.replace(/-/g, '.')}
                          </span>
                        )}
                      </div>
                    </div>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>
          </div>
        </section>
      )}

      {/* Recent Reviews Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-3xl font-black flex items-center space-x-2 font-cute">
            <span>{t.quick_reviews}</span>
            <MessageSquare className="w-6 h-6 text-black" />
          </h2>
        </div>
        
        <div className="flex overflow-x-auto pb-4 -mx-6 px-6 space-x-4 scrollbar-hide">
          {reviews.length === 0 ? (
            <div className="w-full bg-gray-50 rounded-[2rem] p-8 text-center text-gray-400 font-bold border-2 border-gray-100">
              {language === 'kr' ? '아직 작성된 후기가 없습니다.' : language === 'jp' ? 'まだ作成されたレポがありません。' : 'No reviews written yet.'}
            </div>
          ) : (
            reviews.slice(0, 5).map(review => (
              <motion.div 
                key={review.id}
                whileHover={{ y: -5 }}
                onClick={() => onReviewClick(review)}
                className="flex-shrink-0 w-64 bg-gray-50 rounded-[2rem] p-5 border-2 border-gray-100 flex flex-col space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black px-2 py-1 bg-gray-200 rounded-full uppercase">
                    {review.category === 'concert' ? t.concert_theater : review.category === 'theater' ? t.theater_performance : review.category === 'online' ? t.online_talk : t.hightouch_event}
                  </span>
                  <span className="text-[10px] font-bold text-gray-400">{review.date}</span>
                </div>
                <h3 className="font-bold text-lg truncate">{review.title || review.eventName || '제목 없음'}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{review.content || (review.dialogues.length > 0 ? review.dialogues[0].content : '')}</p>
              </motion.div>
            ))
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedMember && (
          <MemberProfileModal 
            member={selectedMember} 
            onClose={() => setSelectedMember(null)} 
          />
        )}
      </AnimatePresence>

      <OfficialLinksModal 
        isOpen={isOfficialLinksOpen} 
        onClose={() => setIsOfficialLinksOpen(false)} 
      />

      <UpcomingBirthdaysModal
        isOpen={isUpcomingBirthdaysOpen}
        onClose={() => setIsUpcomingBirthdaysOpen(false)}
        members={activeMembers}
        language={language}
        onSelectMember={setSelectedMember}
      />
    </div>
  );
}
