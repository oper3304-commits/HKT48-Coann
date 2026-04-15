import React, { useState } from 'react';
import { useAppStore } from '../store';
import { translations, Member } from '../data';
import { getBirthdayInfo, cn, isGraduated, getProxiedImageUrl } from '../utils';
import { Cake, Heart, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import MemberProfileModal from './MemberProfileModal';
import { generateMemberImage } from '../services/aiService';

export default function Members() {
  const { language, biases, removeBias, toggleBias, sortPreference, setSortPreference, members, updateMember, setError } = useAppStore();
  const t = translations[language];
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  // Filter out graduated members
  const activeMembers = members.filter(m => !isGraduated(m.gradDate));

  // Apply sorting
  const sortedMembers = [...activeMembers].sort((a, b) => {
    if (sortPreference === 'name') {
      return a.name[language].localeCompare(b.name[language]);
    } else if (sortPreference === 'birthday') {
      const aMonth = a.birthMonth;
      const aDay = a.birthDay;
      const bMonth = b.birthMonth;
      const bDay = b.birthDay;
      if (aMonth !== bMonth) return aMonth - bMonth;
      return aDay - bDay;
    } else if (sortPreference === 'generation') {
      const getGen = (m: Member) => {
        if (!m.generation) return 999;
        const genStr = m.generation.kr;
        const match = genStr.match(/(\d+)/);
        return match ? parseInt(match[1]) : 999;
      };
      return getGen(a) - getGen(b);
    }
    return 0; // default order
  });

  const biasMembers = biases.map(id => activeMembers.find(m => m.id === id)).filter(Boolean) as typeof members;
  const nonBiasMembers = sortedMembers.filter(m => !biases.includes(m.id));

  const getBiasLabel = (index: number, total: number) => {
    if (total === 1) return t.bias_single;
    return t.bias_rank.replace('{n}', (index + 1).toString());
  };

  const handleGenerateImage = async (e: React.MouseEvent | null, member: Member) => {
    if (e) e.stopPropagation();
    if (generatingId) return;

    setGeneratingId(member.id);
    try {
      const imageUrl = await generateMemberImage(member.name.en);
      updateMember(member.id, { profilePicUrl: imageUrl });
    } catch (error) {
      console.error("Failed to generate member image:", error);
      setError({
        message: language === 'kr' 
          ? `${member.name[language]}의 AI 프로필 생성에 실패했습니다. 다시 시도하시겠습니까?` 
          : language === 'jp'
          ? `${member.name[language]}のAIプロフィールの生成に失敗しました。もう一度お試しください。`
          : `Failed to generate AI profile for ${member.name[language]}. Would you like to try again?`,
        onRetry: () => handleGenerateImage(null, member)
      });
    } finally {
      setGeneratingId(null);
    }
  };

  const renderMember = (member: Member, isBias: boolean, index?: number) => {
    const bdayInfo = getBirthdayInfo(member.birthMonth, member.birthDay);
    const isGenerating = generatingId === member.id;
    
    return (
      <motion.div 
        layoutId={`member-${member.id}`}
        key={member.id} 
        className="flex flex-col items-center space-y-2 relative"
      >
        <div 
          className="relative cursor-pointer group"
          onClick={() => setSelectedMember(member)}
        >
          <div className={cn(
            "w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-4 transition-all duration-300 relative",
            isBias ? "border-black" : "border-transparent hover:border-gray-200",
            bdayInfo.isUpcoming && "animate-birthday-glow",
            isGenerating && "opacity-50 scale-95"
          )}>
            <img 
              src={getProxiedImageUrl(member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`)} 
              alt={member.name[language]}
              className={cn(
                "w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110",
                !member.profilePicUrl && "grayscale-[0.5] opacity-80"
              )}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
            />
            
            {/* AI Generation Overlay/Button */}
            {!member.profilePicUrl && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => handleGenerateImage(e, member)}
                  disabled={isGenerating}
                  className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors active:scale-90"
                  title="AI 프로필 생성"
                >
                  {isGenerating ? (
                    <Loader2 className="w-5 h-5 text-black animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-black" />
                  )}
                </button>
              </div>
            )}

            {isGenerating && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                <Loader2 className="w-8 h-8 text-white animate-spin drop-shadow-md" />
              </div>
            )}
          </div>
          
          {bdayInfo.isUpcoming && (
            <div className="absolute -top-2 -right-2 bg-black text-white text-[10px] sm:text-xs font-black px-2 py-1 rounded-full flex items-center space-x-1 animate-bounce-soft shadow-md z-10">
              <Cake className="w-3 h-3 text-pink-400" />
              <span>{bdayInfo.text}</span>
            </div>
          )}

          <button 
            onClick={(e) => {
              e.stopPropagation();
              toggleBias(member.id);
            }}
            className={cn(
              "absolute -bottom-1 -right-1 rounded-full p-1.5 shadow-md active:scale-95 transition-all z-10 border-2",
              isBias ? "bg-white border-black" : "bg-white/80 border-transparent hover:bg-white hover:border-gray-300 backdrop-blur-sm"
            )}
          >
            <Heart className={cn(
              "w-5 h-5 transition-all duration-300",
              isBias ? "fill-black text-black animate-pop" : "fill-transparent text-gray-400"
            )} />
          </button>
        </div>

        
        <div className="flex flex-col items-center">
          {isBias && index !== undefined && (
            <span className="text-[10px] sm:text-xs font-black text-pink-500 mb-0.5">
              {getBiasLabel(index, biasMembers.length)}
            </span>
          )}
          <span className="text-sm sm:text-base font-bold text-center leading-tight">
            {member.name[language]}
          </span>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-12 space-y-10 pb-10 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight">{t.members}</h1>
        
        <div className="flex bg-gray-100 rounded-full p-1">
          {(['default', 'name', 'birthday', 'generation'] as const).map((option) => (
            <button
              key={option}
              onClick={() => setSortPreference(option)}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-black transition-all",
                sortPreference === option ? "bg-white shadow-sm" : "text-gray-400"
              )}
            >
              {option === 'default' ? t.sort_default : option === 'name' ? t.sort_name : option === 'birthday' ? t.sort_birthday : t.sort_generation}
            </button>
          ))}
        </div>
      </div>

      {/* Biases Section */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-black flex items-center space-x-2">
          <span>{t.my_biases}</span>
          <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
            🖤
          </motion.span>
        </h2>
        
        {biasMembers.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10 gap-y-8 gap-x-4">
            {biasMembers.map((m, index) => renderMember(m, true, index))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-[2rem] p-8 border-2 border-gray-100 text-center text-gray-400 font-bold">
            {t.empty_bias}
          </div>
        )}
      </section>

      {/* Teams Section */}
      {['H', 'KIV', 'Trainee'].map((team) => {
        const teamMembers = nonBiasMembers.filter(m => m.team === team);
        if (teamMembers.length === 0) return null;

        return (
          <section key={team} className="space-y-4">
            <h3 className={cn(
              "text-xl md:text-2xl font-black",
              team === 'H' ? "text-[#6CBA4D]" : team === 'KIV' ? "text-[#5791D1]" : "text-[#cccccc]"
            )}>
              {team === 'Trainee' ? t.trainees : `Team ${team}`}
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10 gap-y-8 gap-x-4">
              {teamMembers.map(m => renderMember(m, false))}
            </div>
          </section>
        );
      })}

      <AnimatePresence>
        {selectedMember && (
          <MemberProfileModal 
            member={selectedMember} 
            onClose={() => setSelectedMember(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
