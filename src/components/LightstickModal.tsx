import { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store';
import { members, translations } from '../data';
import { cn } from '../utils';

interface LightstickModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMemberId?: string | null;
}

export default function LightstickModal({ isOpen, onClose, initialMemberId }: LightstickModalProps) {
  const { biases, language } = useAppStore();
  const t = translations[language];
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [showOnlyBiases, setShowOnlyBiases] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [showTeamFilters, setShowTeamFilters] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [isOff, setIsOff] = useState(false);

  const teams = useMemo(() => Array.from(new Set(members.map(m => m.team))), []);

  const displayedMembers = useMemo(() => {
    if (showOnlyBiases) return members.filter(m => biases.includes(m.id));
    
    if (selectedTeam) {
      return members.filter(m => m.team === selectedTeam);
    }
    
    // Default: sorted by team
    return [...members].sort((a, b) => a.team.localeCompare(b.team));
  }, [showOnlyBiases, biases, selectedTeam]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedMemberId(initialMemberId || biases[0] || members[0]?.id || null);
      setIsOff(false);
    }
  }, [isOpen, initialMemberId, biases]);

  useEffect(() => {
    if (selectedMemberId && scrollContainerRef.current) {
      const selectedElement = scrollContainerRef.current.querySelector(`[data-member-id="${selectedMemberId}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [selectedMemberId]);

  const currentMemberIndex = useMemo(() => 
    displayedMembers.findIndex(m => m.id === selectedMemberId),
    [displayedMembers, selectedMemberId]
  );

  const handlePrevMember = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentMemberIndex > 0) {
      setSelectedMemberId(displayedMembers[currentMemberIndex - 1].id);
    } else {
      setSelectedMemberId(displayedMembers[displayedMembers.length - 1].id);
    }
  };

  const handleNextMember = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentMemberIndex < displayedMembers.length - 1) {
      setSelectedMemberId(displayedMembers[currentMemberIndex + 1].id);
    } else {
      setSelectedMemberId(displayedMembers[0].id);
    }
  };

  // Get the selected bias's lightstick colors, or default to HKT48 colors (Black & White)
  const currentMember = useMemo(() => selectedMemberId ? members.find(m => m.id === selectedMemberId) : null, [selectedMemberId]);
  const colors = useMemo(() => isOff ? ['#000000', '#000000'] : (currentMember?.lightstickColors || ['#000000', '#FFFFFF']), [isOff, currentMember]);
  const color1 = colors[0] || '#000000';
  const color2 = colors[1] || '#FFFFFF';

  // Helper to determine if text should be dark or light based on background color
  const getContrastYIQ = (hexcolor: string) => {
    hexcolor = hexcolor.replace("#", "");
    if (hexcolor.length === 3) {
      hexcolor = hexcolor.split('').map(c => c + c).join('');
    }
    const r = parseInt(hexcolor.substr(0, 2), 16);
    const g = parseInt(hexcolor.substr(2, 2), 16);
    const b = parseInt(hexcolor.substr(4, 2), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? 'text-black' : 'text-white';
  };

  const getColorName = (hex: string, lang: string) => {
    const colorMap: Record<string, { kr: string, en: string, jp: string }> = {
      '#FFA500': { kr: '오렌지', en: 'Orange', jp: 'オレンジ' },
      '#9F44D3': { kr: '보라', en: 'Purple', jp: '紫色' },
      '#FFFF00': { kr: '노랑', en: 'Yellow', jp: '黄色' },
      '#F8ABA6': { kr: '핑크', en: 'Pink', jp: 'ピンク' },
      '#FF2424': { kr: '레드', en: 'Red', jp: '赤色' },
      '#B2EBF4': { kr: '스카이블루', en: 'Light Blue', jp: '水色' },
      '#0100FF': { kr: '블루', en: 'Blue', jp: '青色' },
      '#FFFFFF': { kr: '화이트', en: 'White', jp: '白色' },
      '#2F9D27': { kr: '초록', en: 'Green', jp: '緑色' },
      '#20b2aa': { kr: '에메랄드 그린', en: 'Emerald Green', jp: 'エメラルドグリーン' },
      '#FFBCC1': { kr: '연핑크', en: 'Light Pink', jp: 'ライトピンク' },
      '#FF1493': { kr: '딥핑크', en: 'Deep Pink', jp: 'ディープピンク' },
      '#E2B0FF': { kr: '연보라', en: 'Light Purple', jp: 'ライトパープル' },
      '#ADD8E6': { kr: '라이트 블루', en: 'Light blue', jp: 'ライトブルー' },
      '#000000': { kr: '블랙', en: 'Black', jp: 'ブラック' },
    };
    
    const normalizedHex = hex.toLowerCase();
    const entry = Object.entries(colorMap).find(([key]) => key.toLowerCase() === normalizedHex);
    
    if (entry) {
      return entry[1][lang as keyof typeof entry[1]] || hex;
    }
    return hex;
  };

  useEffect(() => {
    if (isOpen) {
      // Vibrate
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
      }

      // Play sound
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      setAudioContext(ctx);

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5
      oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5); // Drop to A4

      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.5);
    } else {
      if (audioContext) {
        audioContext.close();
        setAudioContext(null);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="flex flex-col items-center justify-between h-full w-full p-2 sm:p-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] relative z-10"
          onClick={() => setIsOff(!isOff)}
        >
          {/* Header Controls */}
          <div 
            className="w-full max-w-2xl flex flex-col items-center space-y-2 sm:space-y-4 z-[110] shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center space-x-1 sm:space-x-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowOnlyBiases(false);
                  setShowTeamFilters(prev => !prev);
                  setSelectedTeam(null);
                }}
                className={cn(
                  "flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-black transition-all",
                  !showOnlyBiases ? "bg-white text-black" : "bg-white/10 text-white"
                )}
              >
                <span>{(t as any).all_members}</span>
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowOnlyBiases(true);
                  setSelectedTeam(null);
                }}
                className={cn(
                  "flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-black transition-all",
                  showOnlyBiases ? "bg-white text-black" : "bg-white/10 text-white"
                )}
              >
                <Heart className={cn("w-3 h-3 sm:w-4 sm:h-4", showOnlyBiases ? "fill-black" : "fill-transparent")} />
                <span>{(t as any).only_biases}</span>
              </button>
            </div>

            {(showTeamFilters || selectedTeam) && !showOnlyBiases && (
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTeam(null);
                  }}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-[9px] font-black uppercase transition-all border-2",
                    selectedTeam === null ? "bg-white text-black border-white" : "bg-white/10 text-white border-transparent"
                  )}
                >
                  All
                </button>
                {[
                  { label: 'Team H', id: 'H' },
                  { label: 'Team KIV', id: 'KIV' },
                  { label: 'Trainee', id: 'Trainee' }
                ].map(team => (
                  <button
                    key={team.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTeam(team.id);
                    }}
                    className={cn(
                      "px-4 py-2 rounded-full flex items-center justify-center text-xs font-black uppercase transition-all border-2",
                      selectedTeam === team.id ? "bg-white text-black border-white" : "bg-white/10 text-white border-transparent"
                    )}
                  >
                    {team.label}
                  </button>
                ))}
              </div>
            )}

            <div 
              ref={scrollContainerRef}
              className="flex overflow-x-auto px-4 py-2 sm:py-4 w-full scrollbar-hide space-x-3 sm:space-x-4 snap-x snap-mandatory max-w-4xl mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {displayedMembers.map((member) => {
                const isSelected = selectedMemberId === member.id;
                return (
                  <button
                    key={member.id}
                    data-member-id={member.id}
                    onClick={() => setSelectedMemberId(member.id)}
                    className={cn(
                      "flex-shrink-0 flex flex-col items-center space-y-2 p-1 rounded-2xl transition-all snap-center",
                      "hover:bg-white/10",
                      isSelected && "bg-white/20"
                    )}
                  >
                    <img 
                      src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/100/100`} 
                      alt={member.name[language]}
                      className={cn(
                        "w-12 h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 object-cover object-top rounded-full border-2 transition-all",
                        isSelected ? "border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.5)]" : "border-transparent opacity-40 hover:opacity-100"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content Area with Navigation */}
          <div className="relative w-full flex-1 flex items-center justify-center min-h-0 py-4">
            {/* Left Navigation */}
            <button 
              onClick={handlePrevMember}
              className="absolute left-2 sm:left-4 md:left-8 lg:left-12 z-[110] p-4 sm:p-6 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-all active:scale-90 group"
            >
              <ChevronLeft className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 group-hover:scale-110 transition-transform" />
            </button>

            {/* Lightsticks */}
            <div 
              className="flex justify-center items-center space-x-6 sm:space-x-12 md:space-x-20 lg:space-x-32 xl:space-x-40 w-full h-full max-h-[60vh] sm:max-h-[70vh] md:max-h-[75vh]"
              onClick={(e) => {
                e.stopPropagation();
                setIsOff(!isOff);
              }}
            >
              {/* Lightstick 1 */}
              <motion.div
                animate={{ 
                  rotate: isOff ? 0 : [-3, 3, -3, 3, 0],
                  y: isOff ? 0 : [0, -8, 0, -8, 0]
                }}
                transition={{ 
                  duration: 0.6, 
                  repeat: isOff ? 0 : Infinity, 
                  repeatType: "reverse",
                  ease: "easeInOut"
                }}
                className="relative flex flex-col items-center cursor-pointer h-full"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOff(!isOff);
                }}
              >
                {!isOff && (
                  <div 
                    className="absolute top-0 w-32 sm:w-48 h-full rounded-full blur-[60px] opacity-40"
                    style={{ backgroundColor: color1 }}
                  />
                )}
                <div 
                  className="w-14 sm:w-20 md:w-24 lg:w-24 xl:w-26 h-full max-h-[320px] sm:max-h-[420px] md:max-h-[500px] lg:max-h-[520px] xl:max-h-[550px] rounded-t-full border-4 border-white/30 shadow-[0_0_40px_rgba(255,255,255,0.2)] relative overflow-hidden z-10 flex items-center justify-center"
                  style={{ 
                    backgroundColor: isOff ? '#1a1a1a' : color1,
                    boxShadow: isOff ? 'none' : `0 0 60px ${color1}, inset 0 0 30px rgba(255,255,255,0.4)`
                  }}
                >
                  <div className={cn(
                    "flex flex-col items-center justify-center transition-all duration-500",
                    isOff ? "opacity-10" : "opacity-100"
                  )}>
                    <span className={cn(
                      "font-outfit font-bold [writing-mode:vertical-rl] whitespace-nowrap",
                      "drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]",
                      "tracking-[0.05em] sm:tracking-[0.1em] leading-none",
                      getContrastYIQ(color1),
                      (currentMember?.name[language]?.length || 0) > 12
                        ? "text-sm sm:text-lg md:text-xl"
                        : (currentMember?.name[language]?.length || 0) > 8 
                          ? "text-base sm:text-xl md:text-2xl" 
                          : "text-xl sm:text-3xl md:text-4xl"
                    )}>
                      {currentMember?.name[language]}
                    </span>
                  </div>
                </div>
                <div className="w-10 sm:w-14 md:w-16 lg:w-16 xl:w-18 h-14 sm:h-24 md:h-28 lg:h-30 xl:h-32 bg-gradient-to-b from-gray-700 to-gray-900 rounded-b-2xl border-t-4 border-gray-600 z-10 shrink-0 shadow-2xl" />
              </motion.div>

              {/* Lightstick 2 */}
              <motion.div
                animate={{ 
                  rotate: isOff ? 0 : [3, -3, 3, -3, 0],
                  y: isOff ? 0 : [0, -8, 0, -8, 0]
                }}
                transition={{ 
                  duration: 0.6, 
                  repeat: isOff ? 0 : Infinity, 
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: 0.1
                }}
                className="relative flex flex-col items-center cursor-pointer h-full"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOff(!isOff);
                }}
              >
                {!isOff && (
                  <div 
                    className="absolute top-0 w-32 sm:w-48 h-full rounded-full blur-[60px] opacity-40"
                    style={{ backgroundColor: color2 }}
                  />
                )}
                <div 
                  className="w-14 sm:w-20 md:w-24 lg:w-28 xl:w-32 h-full max-h-[320px] sm:max-h-[420px] md:max-h-[500px] lg:max-h-[520px] xl:max-h-[550px] rounded-t-full border-4 border-white/30 shadow-[0_0_40px_rgba(255,255,255,0.2)] relative overflow-hidden z-10 flex items-center justify-center"
                  style={{ 
                    backgroundColor: isOff ? '#1a1a1a' : color2,
                    boxShadow: isOff ? 'none' : `0 0 60px ${color2}, inset 0 0 30px rgba(255,255,255,0.4)`
                  }}
                >
                  <span className={cn(
                    "font-outfit font-light tracking-[0.2em] rotate-90 whitespace-nowrap text-lg sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl transition-all duration-500",
                    "drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]",
                    isOff ? "text-white/5" : getContrastYIQ(color2) + " opacity-100"
                  )}>HKT48</span>
                </div>
                <div className="w-10 sm:w-14 md:w-16 lg:w-20 xl:w-24 h-14 sm:h-24 md:h-28 lg:h-36 xl:h-40 bg-gradient-to-b from-gray-700 to-gray-900 rounded-b-2xl border-t-4 border-gray-600 z-10 shrink-0 shadow-2xl" />
              </motion.div>
            </div>

            {/* Right Navigation */}
            <button 
              onClick={handleNextMember}
              className="absolute right-2 sm:right-4 md:right-8 lg:right-12 z-[110] p-4 sm:p-6 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-all active:scale-90 group"
            >
              <ChevronRight className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 group-hover:scale-110 transition-transform" />
            </button>
          </div>

          {/* Footer Info & Controls */}
          <div 
            className="w-full max-w-2xl flex flex-col items-center space-y-2 sm:space-y-4 z-[110] shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center space-x-4 text-white/90 font-black text-xs sm:text-base md:text-lg tracking-widest uppercase drop-shadow-md">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: color1 }} />
                <span>{getColorName(color1, language)}</span>
              </div>
              {color1 !== color2 && (
                <>
                  <span className="text-white/30">&</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: color2 }} />
                    <span>{getColorName(color2, language)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <p className="text-white/40 font-bold text-[10px] sm:text-xs">
                {isOff ? (t as any).tap_to_open : (t as any).tap_to_close}
              </p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
