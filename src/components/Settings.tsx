import { useState, useRef, ChangeEvent, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogOut, ChevronRight, Camera, X, Heart, Info, ArrowUpDown, Globe, Check, Sparkles, Languages, Loader2, Trash2, RotateCcw, Theater, MessageCircle, Music, Smartphone } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { useAppStore, SortPreference, Language } from '../store';
import { translations, members, Member } from '../data';
import { cn, isGraduated } from '../utils';
import { translateMemberInfo } from '../services/translationService';

export default function Settings() {
  const { language, setLanguage, nickname, setNickname, profileImage, setProfileImage, biases, toggleBias, sortPreference, setSortPreference, dDayFormat, setDDayFormat, resetOnboarding, biasStartDates, setBiasStartDate, setWelcomeModalSeen, setPwaModalSeen, isAdmin, setAdmin, addMember, setError, setToast, reviews, restoreReview, permanentlyDeleteReview, clearAllDeletedReviews } = useAppStore();
  const t = translations[language];
  const [activeView, setActiveView] = useState<'main' | 'profile' | 'graduated' | 'help' | 'admin_members' | 'deleted_reviews' | 'pwa_help'>('main');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'all' | 'single', id?: string } | null>(null);
  const [croppingFor, setCroppingFor] = useState<'profile' | 'newMember'>('profile');
  const [adminClickCount, setAdminClickCount] = useState(0);
  const [lastAdminClick, setLastAdminClick] = useState(0);
  const [newMember, setNewMember] = useState<Partial<Member>>({
    team: 'H',
    name: { kr: '', en: '', jp: '' },
    birthYear: 2000,
    birthMonth: 1,
    birthDay: 1,
    lightstickColors: ['#FFFFFF', '#FFFFFF'],
    profilePicUrl: '',
    sns: {
      x: '',
      instagram: '',
      tiktok: '',
      showroom: '',
      ameblo: '',
      mail: '',
      radio: ''
    },
    profileUrl: ''
  });
  const [isTranslating, setIsTranslating] = useState(false);

  const handleAutoTranslate = async () => {
    const sourceText = newMember.name?.kr || newMember.name?.en || newMember.name?.jp;
    if (!sourceText) return;

    setIsTranslating(true);
    try {
      const sourceLang = newMember.name?.kr ? 'kr' : newMember.name?.en ? 'en' : 'jp';
      const result = await translateMemberInfo(sourceText, sourceLang);
      setNewMember({ ...newMember, name: result });
    } catch (error) {
      console.error(error);
      setError({
        message: language === 'kr' ? '자동 번역에 실패했습니다.' : language === 'jp' ? '自動翻訳に失敗しました。' : 'Auto translation failed.',
        onRetry: handleAutoTranslate
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const adminFileInputRef = useRef<HTMLInputElement>(null);

  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: -20 }); // Default slightly up to show head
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

    const base64Image = canvas.toDataURL('image/png', 1.0);
    if (croppingFor === 'profile') {
      setProfileImage(base64Image);
    } else {
      setNewMember({ ...newMember, profilePicUrl: base64Image });
    }
    setCropImage(null);
  };

  const getBiasLabel = (index: number, total: number) => {
    if (total === 1) return t.bias_single;
    return t.bias_rank.replace('{n}', (index + 1).toString());
  };

  const activeMembers = members.filter(m => !isGraduated(m.gradDate));
  const graduatedMembers = members.filter(m => isGraduated(m.gradDate));
  const currentBiases = biases.map(id => members.find(m => m.id === id)!).filter(Boolean);

  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-12 pb-10 max-w-3xl mx-auto w-full h-full overflow-auto">
      <AnimatePresence>
        {activeView === 'main' && (
          <motion.div
            key="main"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black">{t.settings}</h2>
              <button 
                onClick={() => setShowLogoutConfirm(true)}
                className="p-3 bg-red-50 text-red-500 rounded-full active:scale-95 transition-transform hover:bg-red-100"
                title={t.logout}
              >
                <LogOut className="w-6 h-6" />
              </button>
            </div>
            
            {/* Profile Summary Card */}
            <div 
              onClick={() => setActiveView('profile')}
              className="bg-gray-50 rounded-[2rem] p-6 flex items-center space-x-4 cursor-pointer active:scale-95 transition-transform border-2 border-gray-100 hover:border-black"
            >
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-transparent">
                {profileImage ? (
                   <img src={profileImage} alt="Profile" className="w-full h-full object-cover object-top" />
                ) : (
                  <User className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold">{nickname}</h3>
                <p className="text-sm text-gray-500 font-medium">{t.profile_settings}</p>
              </div>
              <ChevronRight className="w-6 h-6 text-gray-400" />
            </div>

            {/* Language Toggle */}
            <div className="bg-gray-50 rounded-3xl p-5 flex flex-col space-y-4 border-2 border-gray-100">
              <div className="flex items-center space-x-3">
                <Globe className="w-6 h-6 text-black" />
                <span className="font-bold text-lg">{t.select_language}</span>
              </div>
              <div className="flex space-x-2">
                {(['kr', 'en', 'jp'] as Language[]).map(lang => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      "flex-1 py-2 rounded-2xl font-bold text-sm transition-colors border-2",
                      language === lang ? "bg-black text-white border-black" : "bg-white text-gray-500 border-gray-200 hover:border-black"
                    )}
                  >
                    {lang === 'kr' ? '한국어' : lang === 'en' ? 'English' : '日本語'}
                  </button>
                ))}
              </div>
            </div>

            {/* My Biases Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center space-x-3">
                  <Heart className="w-6 h-6 text-black fill-black" />
                  <span className="font-black text-xl">{t.my_biases}</span>
                </div>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-black text-white px-4 py-2 rounded-full font-bold text-sm active:scale-95 hover:bg-gray-800 transition-colors"
                >
                  + {t.add_member}
                </button>
              </div>

              <div className="space-y-4">
                {currentBiases.length === 0 ? (
                  <div className="bg-gray-50 rounded-[2rem] p-8 text-center text-gray-400 font-bold border-2 border-gray-100">
                    {t.empty_bias}
                  </div>
                ) : (
                  currentBiases.map((member, index) => (
                    <div key={member.id} className="flex flex-col bg-gray-50 p-4 rounded-3xl border-2 border-gray-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-black">
                            <img src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`} alt={member.name[language]} className="w-full h-full object-cover object-top" />
                          </div>
                          <div>
                            <div className="text-xs font-black text-pink-500 mb-1">{getBiasLabel(index, currentBiases.length)}</div>
                            <div className="font-bold text-lg">{member.name[language]}</div>
                          </div>
                        </div>
                        <button onClick={() => toggleBias(member.id)} className="p-3 bg-white rounded-full border-2 border-gray-200 active:scale-95 hover:border-black transition-colors">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="bg-white rounded-2xl p-4 space-y-2 border border-gray-100">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-wider">{t.start_date}</label>
                        <input 
                          type="text"
                          placeholder="YYYY-MM-DD"
                          maxLength={10}
                          value={biasStartDates[member.id] || ''}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9-]/g, '');
                            setBiasStartDate(member.id, val);
                          }}
                          className="w-full bg-transparent font-bold outline-none text-base"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Menu List */}
            <div className="space-y-3">
              <button onClick={() => setActiveView('graduated')} className="w-full bg-gray-50 rounded-3xl p-5 flex items-center justify-between active:scale-95 transition-transform border-2 border-gray-100 hover:border-black">
                <div className="flex items-center space-x-3">
                  <User className="w-6 h-6 text-gray-400" />
                  <span className="font-bold text-lg">{t.graduated_members}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>

              <button onClick={() => setWelcomeModalSeen(false)} className="w-full bg-gray-50 rounded-3xl p-5 flex items-center justify-between active:scale-95 transition-transform border-2 border-gray-100 hover:border-black">
                <div className="flex items-center space-x-3">
                  <Info className="w-6 h-6 text-black" />
                  <span className="font-bold text-lg">{t.how_to_use}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>

              <button onClick={() => setActiveView('pwa_help')} className="w-full bg-gray-50 rounded-3xl p-5 flex items-center justify-between active:scale-95 transition-transform border-2 border-gray-100 hover:border-black">
                <div className="flex items-center space-x-3">
                  <Smartphone className="w-6 h-6 text-black" />
                  <span className="font-bold text-lg">{(t as any).pwa_install_title || '앱으로 설치하기'}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>

              <button onClick={() => setActiveView('deleted_reviews')} className="w-full bg-gray-50 rounded-3xl p-5 flex items-center justify-between active:scale-95 transition-transform border-2 border-gray-100 hover:border-black">
                <div className="flex items-center space-x-3">
                  <Trash2 className="w-6 h-6 text-gray-400" />
                  <span className="font-bold text-lg">{t.deleted_reviews}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>

              {isAdmin && (
                <button onClick={() => setActiveView('admin_members')} className="w-full bg-black rounded-3xl p-5 flex items-center justify-between active:scale-95 transition-transform border-2 border-black">
                  <div className="flex items-center space-x-3">
                    <Sparkles className="w-6 h-6 text-white" />
                    <span className="font-bold text-lg text-white">멤버 정보 관리 (Admin)</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              )}
            </div>

            {/* Hidden Admin Trigger */}
            <div className="mt-12 flex flex-col items-center space-y-2 opacity-30">
              <button 
                onClick={() => {
                  const now = Date.now();
                  if (now - lastAdminClick < 500) {
                    const newCount = adminClickCount + 1;
                    if (newCount >= 3) {
                      setAdmin(!isAdmin);
                      setAdminClickCount(0);
                    } else {
                      setAdminClickCount(newCount);
                    }
                  } else {
                    setAdminClickCount(1);
                  }
                  setLastAdminClick(now);
                }}
                className="text-[10px] font-black tracking-widest uppercase select-none active:scale-95 transition-transform"
              >
                HKT48 Fan Connect
              </button>
              {isAdmin && (
                <motion.div 
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="bg-black text-white px-2 py-0.5 rounded text-[8px] font-bold"
                >
                  ADMIN ACTIVE
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {activeView === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-4">
              <button onClick={() => setActiveView('main')} className="p-2 bg-gray-100 rounded-full active:scale-95">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <h2 className="text-2xl font-black">{t.edit_profile}</h2>
            </div>

            <div className="flex flex-col items-center space-y-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gray-100 border-4 border-gray-200 flex items-center justify-center overflow-hidden">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover object-top" />
                  ) : (
                    <User className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <button 
                  onClick={() => {
                    setCroppingFor('profile');
                    fileInputRef.current?.click();
                  }}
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

              <div className="w-full space-y-2">
                <label className="font-bold text-sm text-gray-500">{t.nickname_placeholder}</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full p-4 rounded-3xl border-2 border-gray-200 focus:border-black outline-none text-lg font-bold transition-all"
                />
              </div>

              {/* D-day Format Setting */}
              <div className="w-full space-y-4 pt-6 border-t border-gray-100">
                <div className="flex items-center space-x-3">
                  <ArrowUpDown className="w-5 h-5 text-black" />
                  <label className="font-bold text-sm text-gray-500">{t.dday_format_title}</label>
                </div>
                <div className="flex space-x-2">
                  {(['days', 'date'] as const).map(format => (
                    <button
                      key={format}
                      onClick={() => setDDayFormat(format)}
                      className={cn(
                        "flex-1 py-3 rounded-2xl font-bold text-sm transition-all border-2",
                        dDayFormat === format ? "bg-black text-white border-black" : "bg-white text-gray-500 border-gray-200 hover:border-black"
                      )}
                    >
                      {format === 'days' ? t.dday_format_days : t.dday_format_date}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}



        {activeView === 'graduated' && (
          <motion.div
            key="graduated"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-4">
              <button onClick={() => setActiveView('main')} className="p-2 bg-gray-100 rounded-full active:scale-95">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <h2 className="text-2xl font-black">{t.graduated_members}</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {graduatedMembers.map(member => (
                <div key={member.id} className="bg-gray-50 rounded-3xl p-4 flex flex-col items-center space-y-3 border-2 border-gray-100 grayscale opacity-80">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-gray-300">
                    <img src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`} alt={member.name[language]} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-sm">{member.name[language]}</div>
                    <div className="text-[10px] text-gray-500 mt-1 font-medium">{t.graduated_on.replace('{date}', member.gradDate!)}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeView === 'help' && (
          <motion.div
            key="help"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-4">
              <button onClick={() => setActiveView('main')} className="p-2 bg-gray-100 rounded-full active:scale-95">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <h2 className="text-2xl font-black">{t.how_to_use}</h2>
            </div>
            <div className="bg-gray-50 rounded-[2rem] p-6 space-y-4 border-2 border-gray-100 font-medium leading-relaxed">
              <p dangerouslySetInnerHTML={{ __html: (t as any).help_welcome }} />
              <ul className="list-disc pl-5 space-y-2">
                <li>{(t as any).help_lang}</li>
                <li>{(t as any).help_bias}</li>
                <li>{(t as any).help_home}</li>
                <li>{(t as any).help_grad}</li>
              </ul>
            </div>
            <button
              onClick={() => setActiveView('main')}
              className="w-full py-4 bg-black text-white rounded-2xl font-black active:scale-95 transition-transform"
            >
              {t.complete}
            </button>
          </motion.div>
        )}

        {activeView === 'pwa_help' && (
          <motion.div
            key="pwa_help"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-4">
              <button onClick={() => setActiveView('main')} className="p-2 bg-gray-100 rounded-full active:scale-95">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <h2 className="text-2xl font-black">{(t as any).pwa_install_title}</h2>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-[2rem] p-6 border-2 border-gray-100 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center font-black">iOS</div>
                  <h3 className="text-lg font-black">iPhone / iPad</h3>
                </div>
                <div className="space-y-3 pl-2">
                  {(t as any).pwa_ios_steps.split('\n').map((step: string, i: number) => (
                    <p key={i} className="font-bold text-gray-600 leading-relaxed">{step}</p>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-[2rem] p-6 border-2 border-gray-100 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center font-black text-xs">AND</div>
                  <h3 className="text-lg font-black">Android (Galaxy 등)</h3>
                </div>
                <div className="space-y-3 pl-2">
                  {(t as any).pwa_android_steps.split('\n').map((step: string, i: number) => (
                    <p key={i} className="font-bold text-gray-600 leading-relaxed">{step}</p>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveView('main')}
              className="w-full py-4 bg-black text-white rounded-2xl font-black active:scale-95 transition-transform"
            >
              {t.complete}
            </button>
          </motion.div>
        )}

        {activeView === 'admin_members' && (
          <motion.div
            key="admin_members"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-4">
              <button onClick={() => setActiveView('main')} className="p-2 bg-gray-100 rounded-full active:scale-95">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <h2 className="text-2xl font-black">{(t as any).admin_title}</h2>
            </div>

            <div className="bg-gray-50 rounded-[2rem] p-6 border-2 border-gray-100 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black">{(t as any).admin_add_member}</h3>
                <button 
                  onClick={handleAutoTranslate}
                  disabled={isTranslating}
                  className="flex items-center space-x-2 px-3 py-2 bg-white border-2 border-gray-100 rounded-xl hover:border-black transition-all disabled:opacity-50 font-bold text-xs"
                >
                  {isTranslating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                  <span>Auto Translate</span>
                </button>
              </div>
              
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gray-200 border-4 border-white shadow-sm flex items-center justify-center overflow-hidden">
                    {newMember.profilePicUrl ? (
                      <img src={newMember.profilePicUrl} alt="New Member" className="w-full h-full object-cover object-top" />
                    ) : (
                      <User className="w-10 h-10 text-gray-400" />
                    )}
                  </div>
                  <button 
                    onClick={() => {
                      setCroppingFor('newMember');
                      adminFileInputRef.current?.click();
                    }}
                    className="absolute bottom-0 right-0 bg-black text-white p-2 rounded-full border-2 border-white shadow-lg active:scale-95"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={adminFileInputRef}
                    onChange={handleImageUpload}
                  />
                </div>
                <p className="text-xs font-bold text-gray-400">{(t as any).admin_photo_register}</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">{(t as any).admin_name_kr}</label>
                  <input 
                    type="text" 
                    value={newMember.name?.kr} 
                    onChange={(e) => setNewMember({...newMember, name: {...newMember.name!, kr: e.target.value}})}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                    placeholder="예: 이쿠노 리나"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">{(t as any).admin_name_en}</label>
                  <input 
                    type="text" 
                    value={newMember.name?.en} 
                    onChange={(e) => setNewMember({...newMember, name: {...newMember.name!, en: e.target.value}})}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                    placeholder="예: Ikuno Rina"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">Name (JP)</label>
                  <input 
                    type="text" 
                    value={newMember.name?.jp} 
                    onChange={(e) => setNewMember({...newMember, name: {...newMember.name!, jp: e.target.value}})}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                    placeholder="生野 莉奈"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">{(t as any).admin_team}</label>
                  <select 
                    value={newMember.team} 
                    onChange={(e) => setNewMember({...newMember, team: e.target.value as any})}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                  >
                    <option value="H">Team H</option>
                    <option value="KIV">Team KIV</option>
                    <option value="Trainee">{(t as any).trainees}</option>
                  </select>
                </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400">Birth Year</label>
                      <input 
                        type="number" 
                        value={newMember.birthYear} 
                        onChange={(e) => setNewMember({...newMember, birthYear: parseInt(e.target.value)})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400">{(t as any).admin_birth_month}</label>
                      <input 
                        type="number" 
                        value={newMember.birthMonth} 
                        onChange={(e) => setNewMember({...newMember, birthMonth: parseInt(e.target.value)})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400">{(t as any).admin_birth_day}</label>
                      <input 
                        type="number" 
                        value={newMember.birthDay} 
                        onChange={(e) => setNewMember({...newMember, birthDay: parseInt(e.target.value)})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold"
                      />
                    </div>
                  </div>

                {/* SNS Links */}
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-black text-gray-500 uppercase tracking-widest">SNS & Links</h4>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_x}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.x} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, x: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="https://x.com/username"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_instagram}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.instagram} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, instagram: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="https://instagram.com/username"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_tiktok}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.tiktok} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, tiktok: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="https://tiktok.com/@username"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_showroom}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.showroom} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, showroom: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="https://showroom-live.com/room/id"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_ameblo}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.ameblo} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, ameblo: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="https://ameblo.jp/username"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_mail}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.mail} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, mail: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="Mail URL"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_sns_radio}</label>
                      <input 
                        type="text" 
                        value={newMember.sns?.radio} 
                        onChange={(e) => setNewMember({...newMember, sns: {...newMember.sns!, radio: e.target.value}})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="Radio URL"
                      />
                    </div>
                    <div className="space-y-1 pt-2">
                      <label className="text-[10px] font-black text-gray-400">{(t as any).admin_profile_url}</label>
                      <input 
                        type="text" 
                        value={newMember.profileUrl} 
                        onChange={(e) => setNewMember({...newMember, profileUrl: e.target.value})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-black outline-none font-bold text-sm"
                        placeholder="https://hkt48.jp/profile/id"
                      />
                    </div>
                  </div>
                </div>

                {/* Lightstick Colors */}
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-black text-gray-500 uppercase tracking-widest">{(t as any).admin_lightstick_colors}</h4>
                  <div className="flex space-x-4">
                    {newMember.lightstickColors?.map((color, idx) => (
                      <div key={idx} className="flex-1 space-y-2">
                        <div className="flex items-center space-x-3 bg-white p-3 rounded-2xl border-2 border-gray-100">
                          <input 
                            type="color" 
                            value={color} 
                            onChange={(e) => {
                              const newColors = [...(newMember.lightstickColors || ['#FFFFFF', '#FFFFFF'])];
                              newColors[idx] = e.target.value;
                              setNewMember({ ...newMember, lightstickColors: newColors });
                            }}
                            className="w-10 h-10 rounded-xl overflow-hidden border-none cursor-pointer"
                          />
                          <span className="font-mono font-bold text-sm uppercase">{color}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => {
                    if (newMember.name?.kr && newMember.name?.en) {
                      addMember({
                        ...newMember as Member,
                        id: `m-${Date.now()}`,
                        imageSeed: newMember.name.en,
                      });
                      setNewMember({
                        team: 'H',
                        name: { kr: '', en: '', jp: '' },
                        birthYear: 2000,
                        birthMonth: 1,
                        birthDay: 1,
                        lightstickColors: ['#FFFFFF', '#FFFFFF'],
                        profilePicUrl: '',
                        sns: { x: '', instagram: '', tiktok: '', showroom: '', ameblo: '', mail: '', radio: '' },
                        profileUrl: ''
                      });
                      setToast({ message: language === 'kr' ? '새 멤버가 추가되었습니다!' : language === 'jp' ? '新しいメンバーが追加されました！' : 'New member added!', type: 'success' });
                    }
                  }}
                  className="w-full py-4 bg-black text-white rounded-2xl font-black active:scale-95 transition-transform mt-4"
                >
                  {(t as any).admin_add_button}
                </button>
              </div>
            </div>

            {/* Existing Members List for Editing */}
            <div className="space-y-4">
              <h3 className="text-xl font-black px-2">기존 멤버 수정</h3>
              <div className="grid grid-cols-2 gap-4">
                {members.map(member => (
                  <div 
                    key={member.id} 
                    className="bg-gray-50 rounded-3xl p-4 flex items-center space-x-3 border-2 border-gray-100 hover:border-black cursor-pointer transition-all"
                    onClick={() => {
                      setToast({ 
                        message: language === 'kr' ? `${member.name[language]} 멤버의 프로필은 홈 화면이나 멤버 목록에서 해당 멤버를 클릭하여 수정할 수 있습니다 (관리자 모드 활성화 상태).` : 
                                 language === 'jp' ? `${member.name[language]} さんのプロフィールはホーム画面やメンバーリストから該当メンバーをクリックして修正できます（管理者モード有効状態）。` : 
                                 `You can edit ${member.name[language]}'s profile by clicking on them in the Home or Members screen (Admin mode active).`,
                        type: 'info' 
                      });
                    }}
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-black shrink-0">
                      <img src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`} alt={member.name[language]} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate">{member.name[language]}</div>
                      <div className="text-[10px] text-gray-500">{member.team}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeView === 'deleted_reviews' && (
          <motion.div
            key="deleted_reviews"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-4">
              <button onClick={() => setActiveView('main')} className="p-2 bg-gray-100 rounded-full active:scale-95">
                <ChevronRight className="w-6 h-6 rotate-180" />
              </button>
              <h2 className="text-2xl font-black">{t.deleted_reviews}</h2>
              {reviews.filter(r => r.isDeleted).length > 0 && (
                <button 
                  onClick={() => setDeleteConfirm({ type: 'all' })}
                  className="ml-auto px-4 py-2 bg-red-500 text-white rounded-xl font-black text-sm hover:bg-red-600 transition-colors"
                >
                  {t.clear_all_deleted}
                </button>
              )}
            </div>

            <div className="space-y-4">
              {reviews.filter(r => r.isDeleted).length === 0 ? (
                <div className="bg-gray-50 rounded-[2rem] p-8 text-center text-gray-400 font-bold border-2 border-gray-100">
                  {t.empty_deleted_reviews}
                </div>
              ) : (
                reviews.filter(r => r.isDeleted).map(review => (
                  <div key={review.id} className="bg-gray-50 rounded-3xl p-5 border-2 border-gray-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-white",
                          review.category === 'concert' ? "bg-pink-500" : review.category === 'theater' ? "bg-purple-500" : review.category === 'online' ? "bg-cyan-400" : "bg-gray-400"
                        )}>
                          {review.category === 'concert' ? <Music className="w-5 h-5" /> : review.category === 'theater' ? <Theater className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="font-black text-sm">{review.eventName}</div>
                          <div className="text-[10px] text-gray-400 font-bold">{review.date}</div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => {
                            restoreReview(review.id);
                            setToast({ 
                              message: language === 'kr' ? '후기가 복구되었습니다.' : 
                                       language === 'jp' ? 'レポが復元されました。' : 
                                       'Review restored.', 
                              type: 'success' 
                            });
                          }}
                          className="p-2 bg-white rounded-xl border-2 border-gray-100 hover:border-green-500 hover:text-green-500 transition-all"
                          title={t.restore}
                        >
                          <RotateCcw className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setDeleteConfirm({ type: 'single', id: review.id })}
                          className="p-2 bg-white rounded-xl border-2 border-gray-100 hover:border-red-500 hover:text-red-500 transition-all"
                          title={t.permanent_delete}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-[2.5rem] p-8 shadow-2xl w-full max-w-sm text-center space-y-6"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <p className="font-bold text-lg">{t.delete_confirm_permanent}</p>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-sm hover:bg-gray-200 transition-colors"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={() => {
                    if (deleteConfirm.type === 'all') {
                      clearAllDeletedReviews();
                      setToast({ message: t.permanent_delete, type: 'info' });
                    } else if (deleteConfirm.id) {
                      permanentlyDeleteReview(deleteConfirm.id);
                      setToast({ 
                        message: language === 'kr' ? '후기가 영구적으로 삭제되었습니다.' : 
                                 language === 'jp' ? 'レポが永久に削除されました。' : 
                                 'Review permanently deleted.', 
                        type: 'info' 
                      });
                    }
                    setDeleteConfirm(null);
                  }}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black text-sm hover:bg-red-600 transition-colors"
                >
                  {t.delete}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {cropImage && (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col">
            <div className="flex items-center justify-between p-4 bg-black text-white z-10">
              <button onClick={() => setCropImage(null)} className="p-2">
                <X className="w-6 h-6" />
              </button>
              <h3 className="font-bold">{(t as any).crop_title}</h3>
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
      </AnimatePresence>

      {/* Add Member Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-[2rem] w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white z-10">
                <h3 className="text-xl font-black">{t.add_member}</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 bg-gray-100 rounded-full active:scale-95">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {['H', 'KIV', 'Trainee'].map((team) => {
                  const teamMembers = activeMembers.filter(m => m.team === team);
                  if (teamMembers.length === 0) return null;
                  
                  return (
                    <div key={team} className="space-y-4">
                      <h4 className={cn(
                        "font-black text-lg",
                        team === 'H' ? "text-[#6CBA4D]" : team === 'KIV' ? "text-[#5791D1]" : "text-[#cccccc]"
                      )}>
                        {team === 'Trainee' ? t.trainees : `Team ${team}`}
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                        {teamMembers.map(member => {
                          const isSelected = biases.includes(member.id);
                          return (
                            <button
                              key={member.id}
                              onClick={() => toggleBias(member.id)}
                              className="flex flex-col items-center space-y-2 active:scale-95 transition-transform"
                            >
                              <div className={cn(
                                "relative w-20 h-20 rounded-full border-4 transition-all overflow-hidden",
                                isSelected ? "border-pink-400 scale-110 shadow-[0_0_15px_rgba(244,114,182,0.5)]" : "border-transparent"
                              )}>
                                <img src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`} alt={member.name[language]} className="w-full h-full object-cover object-top" />
                                {isSelected && (
                                  <div className="absolute inset-0 bg-pink-400/20 flex items-center justify-center">
                                    <Heart className="w-8 h-8 text-white fill-pink-500 animate-pop" />
                                  </div>
                                )}
                              </div>
                              <span className="text-xs font-bold text-center leading-tight">
                                {member.name[language]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowLogoutConfirm(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[2.5rem] p-8 shadow-2xl text-center space-y-6"
            >
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                <LogOut className="w-10 h-10 text-red-500" />
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-black">{(t as any).logout_confirm_title}</h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed whitespace-pre-wrap">
                  {(t as any).logout_confirm_desc.replace('{bias}', currentBiases[0]?.name[language] || t.bias_single)}
                </p>
              </div>

              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-sm hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                >
                  <X className="w-4 h-4" />
                  <span>{t.cancel}</span>
                </button>
                <button 
                  onClick={resetOnboarding}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black text-sm hover:bg-red-600 transition-colors shadow-lg shadow-red-200 flex items-center justify-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.logout}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
