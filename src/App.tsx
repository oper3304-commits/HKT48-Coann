import { useEffect } from 'react';
import { useAppStore } from './store';
import { members as initialMembers, translations as initialTranslations } from './data';
import Onboarding from './components/Onboarding';
import MainLayout from './components/MainLayout';

export default function App() {
  const { isOnboarded, members, setMembers, translations, setTranslations } = useAppStore();

  useEffect(() => {
    if (members.length === 0) {
      setMembers(initialMembers);
    }
    if (!translations) {
      setTranslations(initialTranslations);
    }
  }, []);

  if (!isOnboarded) {
    return <Onboarding />;
  }

  if (!translations || members.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse text-gray-400 font-black text-2xl">HKT48</div>
      </div>
    );
  }

  return <MainLayout />;
}
