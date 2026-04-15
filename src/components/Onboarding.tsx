import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Globe, X, Camera, User, Check } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { useAppStore, Language } from '../store';
import { translations, members } from '../data';
import { cn, isGraduated } from '../utils';

export default function Onboarding() {
  const { language, setLanguage, nickname, setNickname, profileImage, setProfileImage, biases, toggleBias, completeOnboarding, biasStartDates, setBiasStartDate } = useAppStore();
  const t = translations[language];
  const [step, setStep] = useState(1);
  const [ddayModalMemberId, setDdayModalMemberId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCropImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const createCroppedImage = async () => {
    if (!cropImage || !croppedAreaPixels) return;
    
    const image = new Image();
    image.src = cropImage;
    await new Promise(resolve => image.onload = resolve);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      image,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    const base64Image = canvas.toDataURL('image/jpeg');
    setProfileImage(base64Image);
    setCropImage(null);
  };

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2 && nickname.trim()) setStep(3);
    else if (step === 3) completeOnboarding();
  };

  const handleMemberClick = (memberId: string) => {
    if (!biases.includes(memberId)) {
      toggleBias(memberId);
      setDdayModalMemberId(memberId);
    } else {
      toggleBias(memberId);
    }
  };

  const activeMembers = members.filter(m => !isGraduated(m.gradDate));

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    if (language === 'kr') return `${y}년 ${m}월 ${d}일`;
    if (language === 'jp') return `${y}年 ${m}月 ${d}日`;
    return `${m}/${d}/${y}`;
  };

  return (
    <div className="min-h-full h-full bg-white text-black flex flex-col p-6 safe-top safe-bottom overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-auto flex flex-col h-full space-y-4"
      >
        <div className="text-center space-y-2 pt-4 shrink-0">
          <motion.h1 
            className="text-4xl font-black tracking-tighter"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            {t.onboarding_title}
          </motion.h1>
          <p className="text-gray-500 font-medium">HKT48 Fan Connect</p>
        </div>

        <div className="flex-1 min-h-0 flex flex-col justify-center overflow-y-auto py-4">
          {step === 1 && (
            <motion.div className="w-full space-y-4 my-auto" animate={{ opacity: 1 }} initial={{ opacity: 0 }}>
              <h2 className="text-xl font-bold text-center mb-6">{t.select_language}</h2>
              <div className="flex flex-col space-y-3">
                {(['kr', 'en', 'jp'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      "p-4 rounded-3xl border-2 font-bold text-lg transition-all active:scale-95",
                      language === lang ? "border-black bg-black text-white" : "border-gray-200 hover:border-black"
                    )}
                  >
                    {lang === 'kr' ? '한국어' : lang === 'en' ? 'English' : '日本語'}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div className="w-full space-y-6 flex flex-col items-center my-auto" animate={{ opacity: 1 }} initial={{ opacity: 0 }}>
              <h2 className="text-xl font-bold text-center">{t.enter_nickname}</h2>
              
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gray-100 border-4 border-gray-200 flex items-center justify-center overflow-hidden">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-black text-white p-3 rounded-full active:scale-95 border-4 border-white"
                >
                  <Camera className="w-5 h-5" />
                </button>
                <input 
                  type="file" 
                  accept="image/jpeg, image/png" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                />
              </div>
              <p className="text-xs font-bold text-gray-400">사용자 사진 등록</p>

              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t.nickname_placeholder}
                className="w-full p-4 rounded-3xl border-2 border-gray-200 focus:border-black outline-none text-center text-lg font-bold transition-all"
                autoFocus
              />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div className="w-full space-y-4 flex flex-col h-full" animate={{ opacity: 1 }} initial={{ opacity: 0 }}>
              <div className="shrink-0 text-center">
                <h2 className="text-xl font-bold mb-1">{t.select_bias}</h2>
                <p className="text-xs text-gray-500 font-medium">
                  {language === 'kr' ? '여러 명을 선택할 수 있어요. 선택 후 디데이를 설정해보세요!' : 
                   language === 'jp' ? '複数選択できます。選択後、記念日を設定してみましょう！' : 
                   'You can select multiple biases. Set a D-Day after selecting!'}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 pb-4">
                {['H', 'KIV', 'Trainee'].map((team) => {
                  const teamMembers = activeMembers.filter(m => m.team === team);
                  if (teamMembers.length === 0) return null;
                  
                  return (
                    <div key={team} className="space-y-3">
                      <h3 className={cn(
                        "font-black text-lg",
                        team === 'H' ? "text-[#6CBA4D]" : team === 'KIV' ? "text-[#5791D1]" : "text-[#cccccc]"
                      )}>
                        {team === 'Trainee' ? t.trainees : `Team ${team}`}
                      </h3>
                      <div className="grid grid-cols-3 gap-4">
                        {teamMembers.map((member) => {
                          const isSelected = biases.includes(member.id);
                          return (
                            <button
                              key={member.id}
                              onClick={() => handleMemberClick(member.id)}
                              className="flex flex-col items-center space-y-2 active:scale-95 transition-transform"
                            >
                              <div className={cn(
                                "relative w-20 h-20 rounded-full border-4 transition-all overflow-hidden",
                                isSelected ? "border-black scale-110" : "border-transparent"
                              )}>
                                <img 
                                  src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`} 
                                  alt={member.name[language]}
                                  className="w-full h-full object-cover object-top"
                                />
                                {isSelected && (
                                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                    <Heart className="w-8 h-8 text-white fill-black animate-pop" />
                                  </div>
                                )}
                              </div>
                              <span className="text-xs font-bold text-center leading-tight">
                                {member.name[language]}
                              </span>
                              {isSelected && biasStartDates[member.id] && (
                                <div 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDdayModalMemberId(member.id);
                                  }}
                                  className="text-[10px] font-black text-pink-500 bg-pink-50 px-2 py-1 rounded-full"
                                >
                                  {formatDate(biasStartDates[member.id])}
                                </div>
                              )}
                              {isSelected && !biasStartDates[member.id] && (
                                <div 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDdayModalMemberId(member.id);
                                  }}
                                  className="text-[10px] font-black text-gray-400 bg-gray-100 px-2 py-1 rounded-full"
                                >
                                  {t.start_date || '디데이 설정'}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        <div className="shrink-0 pt-2 pb-4">
          <button
            onClick={handleNext}
            disabled={step === 2 && !nickname.trim()}
            className="w-full py-4 rounded-full bg-black text-white font-bold text-lg active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
          >
            {step === 3 ? t.complete : t.next}
          </button>
        </div>
      </motion.div>

      {/* D-Day Setting Modal */}
      <AnimatePresence>
        {cropImage && (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col">
            <div className="flex items-center justify-between p-4 bg-black text-white z-10">
              <button onClick={() => setCropImage(null)} className="p-2">
                <X className="w-6 h-6" />
              </button>
              <h3 className="font-bold">{(t as any).crop_title || '사진 크기 조정'}</h3>
              <button onClick={createCroppedImage} className="p-2 text-pink-500">
                <Check className="w-6 h-6" />
              </button>
            </div>
            <div className="relative flex-1 w-full min-h-[300px]">
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>
            <div className="p-6 bg-black z-10">
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-labelledby="Zoom"
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-pink-500"
              />
            </div>
          </div>
        )}

        {ddayModalMemberId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDdayModalMemberId(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-[2rem] w-full max-w-xs flex flex-col shadow-2xl overflow-hidden p-6 space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black">{t.start_date || '디데이 설정'}</h3>
                <button onClick={() => setDdayModalMemberId(null)} className="p-2 bg-gray-100 rounded-full active:scale-95 hover:bg-gray-200 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex flex-col items-center space-y-4">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-black shadow-lg">
                  <img 
                    src={members.find(m => m.id === ddayModalMemberId)?.profilePicUrl} 
                    alt="Member" 
                    className="w-full h-full object-cover object-top" 
                  />
                </div>
                <p className="font-bold text-lg">{members.find(m => m.id === ddayModalMemberId)?.name[language]}</p>
                
                <div className="w-full space-y-2 relative">
                  <div className="relative group">
                    <input 
                      type="text"
                      placeholder="YYYY-MM-DD"
                      maxLength={10}
                      value={biasStartDates[ddayModalMemberId] || ''}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9-]/g, '');
                        setBiasStartDate(ddayModalMemberId, val);
                      }}
                      className="w-full p-5 rounded-2xl border-2 border-gray-200 focus:border-black outline-none font-bold text-center text-lg transition-all bg-white"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 text-center font-medium">
                    {language === 'kr' ? '입덕일을 직접 입력해주세요 (예: 2024-01-01)' : 
                     language === 'jp' ? 'ファンになった日を直接入力してください (例: 2024-01-01)' : 
                     'Enter your bias start date directly (e.g., 2024-01-01)'}
                  </p>
                </div>
                
                <button 
                  onClick={() => setDdayModalMemberId(null)}
                  className="w-full py-3 bg-black text-white rounded-xl font-bold active:scale-95 transition-transform"
                >
                  {t.complete || '확인'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
