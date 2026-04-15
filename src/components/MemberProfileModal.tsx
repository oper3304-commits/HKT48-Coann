import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Heart, Instagram, Twitter, Video, Camera, Palette, Calendar, Save, Mail, Radio, Languages, Loader2 } from 'lucide-react'; 
import { Member, translations } from '../data';
import { useAppStore } from '../store';
import { cn, getProxiedImageUrl } from '../utils';
import { translateMemberInfo } from '../services/translationService';

interface MemberProfileModalProps {
  member: Member | null;
  onClose: () => void;
}

export default function MemberProfileModal({ member, onClose }: MemberProfileModalProps) {
  const { language, biases, toggleBias, isAdmin, updateMember, setError, setToast } = useAppStore();
  const t = translations[language];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editPic, setEditPic] = useState(member?.profilePicUrl || '');
  const [editColors, setEditColors] = useState(member?.lightstickColors || ['#FFFFFF', '#FFFFFF']);
  const [editGradDate, setEditGradDate] = useState(member?.gradDate || '');
  const [editSns, setEditSns] = useState({
    x: member?.sns?.x || '',
    instagram: member?.sns?.instagram || '',
    tiktok: member?.sns?.tiktok || '',
    showroom: member?.sns?.showroom || '',
    ameblo: member?.sns?.ameblo || '',
    mail: member?.sns?.mail || '',
    radio: member?.sns?.radio || ''
  });
  const [editProfileUrl, setEditProfileUrl] = useState(member?.profileUrl || '');
  const [editName, setEditName] = useState(member?.name || { kr: '', en: '', jp: '' });
  const [editTeam, setEditTeam] = useState(member?.team || 'H');
  const [editBirth, setEditBirth] = useState({
    month: member?.birthMonth || 1,
    day: member?.birthDay || 1,
    year: member?.birthYear || 2000
  });
  const [isTranslating, setIsTranslating] = useState(false);

  if (!member) return null;

  const isBias = biases.includes(member.id);

  const handleSaveAdmin = () => {
    updateMember(member.id, {
      name: editName,
      team: editTeam,
      birthMonth: editBirth.month,
      birthDay: editBirth.day,
      birthYear: editBirth.year,
      profilePicUrl: editPic,
      lightstickColors: editColors,
      gradDate: editGradDate || undefined,
      sns: editSns,
      profileUrl: editProfileUrl
    });
    setToast({ message: language === 'kr' ? '관리자 설정이 저장되었습니다!' : language === 'jp' ? '管理者設定が保存されました！' : 'Admin settings saved locally!', type: 'success' });
  };

  const handleAutoTranslate = async () => {
    const sourceText = editName.kr || editName.en || editName.jp;
    if (!sourceText) return;

    setIsTranslating(true);
    try {
      const sourceLang = editName.kr ? 'kr' : editName.en ? 'en' : 'jp';
      const result = await translateMemberInfo(sourceText, sourceLang);
      setEditName(result);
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

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditPic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Calculate age
  const calculateAge = (birthYear?: number, birthMonth?: number, birthDay?: number) => {
    if (!birthYear || !birthMonth || !birthDay) return null;
    const today = new Date();
    let age = today.getFullYear() - birthYear;
    const m = today.getMonth() + 1 - birthMonth;
    if (m < 0 || (m === 0 && today.getDate() < birthDay)) {
      age--;
    }
    return age;
  };

  const age = calculateAge(member.birthYear, member.birthMonth, member.birthDay);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        key="member-profile-modal"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="bg-white w-[95%] sm:w-full h-auto max-h-[90vh] max-w-none sm:max-w-md md:max-w-lg lg:max-w-xl rounded-[2rem] overflow-hidden shadow-2xl relative flex flex-col"
      >
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-gray-100 shrink-0 bg-white sticky top-0 z-20">
            <div className="w-10" />
            <span className="font-black text-lg">Profile</span>
            <button 
              onClick={onClose} 
              className="p-2.5 bg-gray-100 rounded-full hover:bg-gray-200 active:scale-95 transition-transform"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto p-6 flex flex-col items-center space-y-6">
            {/* Admin Edit UI */}
            {isAdmin && (
              <div className="w-full bg-yellow-50 border-2 border-yellow-200 rounded-3xl p-4 space-y-4">
                <div className="flex items-center justify-between text-yellow-700 font-black text-xs uppercase tracking-widest">
                  <div className="flex items-center space-x-2">
                    <Save className="w-4 h-4" />
                    <span>Admin Controls</span>
                  </div>
                  <button 
                    onClick={handleAutoTranslate}
                    disabled={isTranslating}
                    className="flex items-center space-x-1 px-2 py-1 bg-yellow-200 rounded-lg hover:bg-yellow-300 transition-colors disabled:opacity-50"
                  >
                    {isTranslating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Languages className="w-3 h-3" />}
                    <span>Auto Translate</span>
                  </button>
                </div>

                {/* Name Edit */}
                <div className="space-y-2 pt-2 border-t border-yellow-200">
                  <label className="text-[10px] font-black text-yellow-600 uppercase">Name (KR / EN / JP)</label>
                  <div className="grid grid-cols-1 gap-2">
                    <input 
                      type="text" 
                      value={editName.kr} 
                      onChange={(e) => setEditName({...editName, kr: e.target.value})}
                      placeholder="Name (KR)"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editName.en} 
                      onChange={(e) => setEditName({...editName, en: e.target.value})}
                      placeholder="Name (EN)"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editName.jp} 
                      onChange={(e) => setEditName({...editName, jp: e.target.value})}
                      placeholder="Name (JP)"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                {/* Team & Birth Edit */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-yellow-200">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-yellow-600 uppercase">Team</label>
                    <select 
                      value={editTeam}
                      onChange={(e) => setEditTeam(e.target.value as any)}
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    >
                      <option value="H">Team H</option>
                      <option value="KIV">Team KIV</option>
                      <option value="Trainee">Trainee</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-yellow-600 uppercase">Birth Year</label>
                    <input 
                      type="number" 
                      value={editBirth.year}
                      onChange={(e) => setEditBirth({...editBirth, year: parseInt(e.target.value)})}
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-yellow-600 uppercase">Birth Month</label>
                    <input 
                      type="number" 
                      value={editBirth.month}
                      onChange={(e) => setEditBirth({...editBirth, month: parseInt(e.target.value)})}
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-yellow-600 uppercase">Birth Day</label>
                    <input 
                      type="number" 
                      value={editBirth.day}
                      onChange={(e) => setEditBirth({...editBirth, day: parseInt(e.target.value)})}
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold outline-none"
                    />
                  </div>
                </div>
                
                {/* Profile Pic Edit */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-600 uppercase">Profile Picture</label>
                  <div className="flex items-center space-x-2">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-yellow-400 shrink-0">
                      <img 
                        src={getProxiedImageUrl(editPic || `https://picsum.photos/seed/${member.imageSeed}/200/200`)} 
                        className="w-full h-full object-cover object-top" 
                        referrerPolicy="no-referrer"
                        crossOrigin="anonymous"
                      />
                    </div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-2 bg-white border border-yellow-300 rounded-xl text-xs font-bold flex items-center justify-center space-x-1"
                    >
                      <Camera className="w-3 h-3" />
                      <span>Change Photo</span>
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handlePhotoUpload} accept="image/*" />
                  </div>
                </div>

                {/* SNS & Links Edit */}
                <div className="space-y-3 pt-2 border-t border-yellow-200">
                  <label className="text-[10px] font-black text-yellow-600 uppercase">SNS & Links</label>
                  <div className="grid grid-cols-1 gap-2">
                    <input 
                      type="text" 
                      value={editSns.x} 
                      onChange={(e) => setEditSns({...editSns, x: e.target.value})}
                      placeholder="X (Twitter) URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editSns.instagram} 
                      onChange={(e) => setEditSns({...editSns, instagram: e.target.value})}
                      placeholder="Instagram URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editSns.tiktok} 
                      onChange={(e) => setEditSns({...editSns, tiktok: e.target.value})}
                      placeholder="TikTok URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editSns.showroom} 
                      onChange={(e) => setEditSns({...editSns, showroom: e.target.value})}
                      placeholder="Showroom URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editSns.ameblo} 
                      onChange={(e) => setEditSns({...editSns, ameblo: e.target.value})}
                      placeholder="Ameblo URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editSns.mail} 
                      onChange={(e) => setEditSns({...editSns, mail: e.target.value})}
                      placeholder="Mail URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editSns.radio} 
                      onChange={(e) => setEditSns({...editSns, radio: e.target.value})}
                      placeholder="Radio URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                    <input 
                      type="text" 
                      value={editProfileUrl} 
                      onChange={(e) => setEditProfileUrl(e.target.value)}
                      placeholder="Detailed Profile URL"
                      className="w-full p-2 bg-white border border-yellow-300 rounded-xl text-[10px] font-bold outline-none"
                    />
                  </div>
                </div>

                {/* Lightstick Colors Edit */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-600 uppercase">Lightstick Colors</label>
                  <div className="flex space-x-2">
                    {editColors.map((color, idx) => (
                      <div key={idx} className="flex-1 flex items-center space-x-2 bg-white p-2 rounded-xl border border-yellow-300">
                        <input 
                          type="color" 
                          value={color} 
                          onChange={(e) => {
                            const newColors = [...editColors];
                            newColors[idx] = e.target.value;
                            setEditColors(newColors);
                          }}
                          className="w-6 h-6 rounded-md overflow-hidden border-none"
                        />
                        <span className="text-[10px] font-mono uppercase">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grad Date Edit */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-600 uppercase">Graduation Date</label>
                  <div className="flex items-center space-x-2 bg-white p-3 rounded-xl border border-yellow-300">
                    <Calendar className="w-4 h-4 text-yellow-500" />
                    <input 
                      type="date" 
                      value={editGradDate} 
                      onChange={(e) => setEditGradDate(e.target.value)}
                      className="flex-1 bg-transparent text-sm font-bold outline-none appearance-none"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSaveAdmin}
                  className="w-full py-3 bg-yellow-500 text-white rounded-2xl font-black text-sm shadow-md active:scale-95 transition-transform flex items-center justify-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Apply Admin Changes</span>
                </button>
              </div>
            )}

            {/* External Link Icon */}
            {member.profileUrl && (
              <a 
                href={member.profileUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="absolute top-20 right-6 p-3 bg-gray-100 rounded-full hover:bg-gray-200 active:scale-95 transition-transform flex items-center space-x-2"
                title="상세 프로필 외부 자동으로 넘어가기"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            )}

            {/* Photo */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-black shadow-xl">
                <img 
                  src={getProxiedImageUrl(editPic || member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`)} 
                  alt={member.name[language]} 
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                />
              </div>
              {editColors.length > 0 && (
                <div className="absolute -bottom-2 -right-2 flex space-x-1">
                  {editColors.map((c, i) => (
                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: c }} />
                  ))}
                </div>
              )}
            </div>


            {/* Info */}
            <div className="text-center space-y-2 w-full">
              <div className={cn(
                "inline-block px-3 py-1 rounded-full text-xs font-black text-white mb-2",
                member.team === 'H' ? "bg-[#6CBA4D]" : member.team === 'KIV' ? "bg-[#5791D1]" : "bg-gray-400"
              )}>
                {member.team === 'Trainee' ? t.trainees : `Team ${member.team}`}
              </div>
              <h2 className="text-3xl font-black">{member.name[language]}</h2>
              
              <div className="bg-gray-50 rounded-2xl p-4 mt-4 space-y-3 text-sm font-medium w-full">
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">{t.birthday_today.replace('!', '')}</span>
                  <span>
                    {member.birthYear ? `${member.birthYear}${t.year} ` : ''}
                    {member.birthMonth}{t.month} {member.birthDay}{t.day}
                    {age !== null && ` ${t.age_format.replace('{age}', age.toString())}`}
                  </span>
                </div>
                {member.birthPlace && (
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-500">출신지</span>
                    <span>{member.birthPlace[language]}</span>
                  </div>
                )}
                {member.generation && (
                  <div className="flex justify-between pb-1">
                    <span className="text-gray-500">기수</span>
                    <span>{member.generation[language]}</span>
                  </div>
                )}
                {editGradDate && (
                  <div className="flex justify-between pt-1 text-red-500 font-black">
                    <span>졸업 예정</span>
                    <span>{editGradDate}</span>
                  </div>
                )}
              </div>
            </div>

            {/* SNS Links */}
            {member.sns && (
              <div className="flex space-x-4 pt-2">
                {member.sns.x && (
                  <a href={member.sns.x} target="_blank" rel="noopener noreferrer" className="p-3 bg-black text-white rounded-full hover:bg-gray-800 transition-all shadow-sm hover:scale-110 active:scale-95">
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
                {member.sns.instagram && (
                  <a href={member.sns.instagram} target="_blank" rel="noopener noreferrer" className="p-3 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 text-white rounded-full hover:opacity-90 transition-all shadow-sm hover:scale-110 active:scale-95">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {member.sns.tiktok && (
                  <a href={member.sns.tiktok} target="_blank" rel="noopener noreferrer" className="p-3 bg-black text-white rounded-full hover:bg-gray-800 transition-all shadow-sm hover:scale-110 active:scale-95">
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
                  </a>
                )}
                {member.sns.showroom && (
                  <a href={member.sns.showroom} target="_blank" rel="noopener noreferrer" className="p-3 bg-[#32c850] text-white rounded-full hover:bg-[#2ba843] transition-all shadow-sm hover:scale-110 active:scale-95">
                    <Video className="w-5 h-5" />
                  </a>
                )}
                {member.sns.ameblo && (
                  <a href={member.sns.ameblo} target="_blank" rel="noopener noreferrer" className="p-3 bg-[#2D8C3C] text-white rounded-full hover:bg-[#247030] transition-all shadow-sm hover:scale-110 active:scale-95">
                    <span className="font-black text-[10px] leading-none">Ameba</span>
                  </a>
                )}
                {member.sns.mail && (
                  <a href={member.sns.mail} target="_blank" rel="noopener noreferrer" className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-all shadow-sm hover:scale-110 active:scale-95">
                    <Mail className="w-5 h-5" />
                  </a>
                )}
                {member.sns.radio && (
                  <a href={member.sns.radio} target="_blank" rel="noopener noreferrer" className="p-3 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-all shadow-sm hover:scale-110 active:scale-95">
                    <Radio className="w-5 h-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-gray-100 bg-gray-50 shrink-0">
            <button
              onClick={() => toggleBias(member.id)}
              className={cn(
                "w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center space-x-2 transition-all active:scale-95",
                isBias ? "bg-black text-white" : "bg-white border-2 border-gray-200 text-black hover:border-black"
              )}
            >
              <Heart className={cn("w-6 h-6", isBias ? "fill-white" : "fill-transparent")} />
              <span>{isBias ? (t.remove_bias || '최애 해제') : (t.add_bias || '최애 등록')}</span>
            </button>
          </div>
        </motion.div>
    </motion.div>
  );
}
