import { motion, AnimatePresence } from 'motion/react';
import { X, Cake } from 'lucide-react';
import { Member } from '../data';
import { getBirthdayInfo } from '../utils';

interface UpcomingBirthdaysModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: Member[];
  language: 'kr' | 'en' | 'jp';
  onSelectMember: (member: Member) => void;
}

export default function UpcomingBirthdaysModal({ isOpen, onClose, members, language, onSelectMember }: UpcomingBirthdaysModalProps) {
  const upcoming = members
    .map(m => ({ member: m, bday: getBirthdayInfo(m.birthMonth, m.birthDay) }))
    .filter(item => item.bday.isUpcoming)
    .sort((a, b) => {
      const aDays = parseInt(a.bday.text.replace(/[^0-9]/g, '')) || 0;
      const bDays = parseInt(b.bday.text.replace(/[^0-9]/g, '')) || 0;
      return aDays - bDays;
    });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white rounded-[2rem] w-[90%] sm:w-full h-auto max-h-[80vh] max-w-md flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10 shrink-0">
              <h3 className="text-xl font-black flex items-center space-x-2">
                <span>{language === 'kr' ? '다가오는 생일' : language === 'jp' ? '近日中の誕生日' : 'Upcoming Birthdays'}</span>
                <Cake className="w-5 h-5 text-pink-500" />
              </h3>
              <button 
                onClick={onClose} 
                className="p-2 bg-gray-100 rounded-full active:scale-95 hover:bg-gray-200 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
              {upcoming.length === 0 ? (
                <div className="text-center text-gray-500 py-8 font-bold">
                  {language === 'kr' ? '다가오는 생일이 없습니다.' : language === 'jp' ? '近日中の誕生日はありません。' : 'No upcoming birthdays.'}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {upcoming.map(({ member, bday }) => (
                    <motion.div 
                      key={member.id}
                      whileHover={{ y: -2 }}
                      onClick={() => {
                        onSelectMember(member);
                        onClose();
                      }}
                      className="bg-gray-50 rounded-3xl p-4 border-2 border-gray-100 flex flex-col items-center space-y-3 cursor-pointer hover:border-pink-200 transition-colors"
                    >
                      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-sm">
                        <img 
                          src={member.profilePicUrl || `https://picsum.photos/seed/${member.imageSeed}/200/200`} 
                          alt={member.name[language]}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-black text-pink-500">{bday.text}</p>
                        <p className="text-sm font-bold truncate w-24">{member.name[language]}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
