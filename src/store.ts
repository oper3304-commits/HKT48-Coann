import { create } from 'zustand';
import { persist, StateStorage, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import { Member } from './data';

const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      return (await get(name)) || null;
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage', error);
      return localStorage.getItem(name);
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await set(name, value);
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage', error);
      localStorage.setItem(name, value);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await del(name);
    } catch (error) {
      console.warn('IndexedDB failed, falling back to localStorage', error);
      localStorage.removeItem(name);
    }
  },
};

export type Language = 'kr' | 'en' | 'jp';
export type SortPreference = 'default' | 'name' | 'birthday' | 'generation';
export type DDayFormat = 'days' | 'date';

export type ReviewCategory = 'concert' | 'theater' | 'online' | 'hightouch';

export type DialogueType = 'self' | 'member' | 'staff' | 'inner';

export interface Dialogue {
  id: string;
  type: DialogueType;
  content: string;
  timestamp?: number;
  photo?: string;
}

export interface Review {
  id: string;
  category: ReviewCategory;
  date: string;
  title?: string;
  eventName: string;
  venue: string;
  ticketInfo: string;
  boothInfo?: string;
  platform?: string;
  memberId?: string;
  memberIds?: string[];
  memberNickname?: string;
  memberPhotoOverride?: string;
  memberColor?: string;
  content: string;
  fontSize?: number;
  photos?: string[];
  isDeleted?: boolean;
  deletedAt?: number;
  dialogues: Dialogue[];
  createdAt: number;
}

interface AppState {
  isOnboarded: boolean;
  nickname: string;
  profileImage: string | null;
  language: Language;
  biases: string[];
  biasStartDates: Record<string, string>;
  sortPreference: SortPreference;
  reviewTutorialSeen: boolean;
  welcomeModalSeen: boolean;
  pwaModalSeen: boolean;
  dDayFormat: DDayFormat;
  reviews: Review[];
  editingReview: Partial<Review> | null;
  currentView: string;
  isAdmin: boolean;
  error: { message: string; onRetry?: () => void } | null;
  toast: { message: string; type?: 'success' | 'info' } | null;
  members: Member[];
  translations: any;
  setLanguage: (lang: Language) => void;
  setDDayFormat: (format: DDayFormat) => void;
  setNickname: (name: string) => void;
  setProfileImage: (image: string | null) => void;
  setSortPreference: (sort: SortPreference) => void;
  toggleBias: (memberId: string) => void;
  removeBias: (memberId: string) => void;
  setBiases: (biases: string[]) => void;
  setBiasStartDate: (memberId: string, date: string) => void;
  setReviewTutorialSeen: (seen: boolean) => void;
  setWelcomeModalSeen: (seen: boolean) => void;
  setPwaModalSeen: (seen: boolean) => void;
  setEditingReview: (review: Partial<Review> | null) => void;
  setCurrentView: (view: string) => void;
  setAdmin: (isAdmin: boolean) => void;
  setError: (error: { message: string; onRetry?: () => void } | null) => void;
  setToast: (toast: { message: string; type?: 'success' | 'info' } | null) => void;
  addReview: (review: Review) => void;
  updateReview: (review: Review) => void;
  deleteReview: (id: string) => void;
  restoreReview: (id: string) => void;
  permanentlyDeleteReview: (id: string) => void;
  clearAllDeletedReviews: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  setMembers: (members: Member[]) => void;
  setTranslations: (translations: any) => void;
  updateMember: (memberId: string, updates: Partial<Member>) => void;
  addMember: (member: Member) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isOnboarded: false,
      nickname: '',
      profileImage: null,
      language: 'kr',
      biases: [],
      biasStartDates: {},
      sortPreference: 'default',
      reviewTutorialSeen: false,
      welcomeModalSeen: false,
      pwaModalSeen: false,
      dDayFormat: 'days',
      reviews: [],
      editingReview: null,
      currentView: 'list',
      isAdmin: false,
      error: null,
      toast: null,
      members: [],
      translations: null,
      setLanguage: (lang) => set({ language: lang }),
      setDDayFormat: (format) => set({ dDayFormat: format }),
      setNickname: (name) => set({ nickname: name }),
      setProfileImage: (image) => set({ profileImage: image }),
      setSortPreference: (sort) => set({ sortPreference: sort }),
      toggleBias: (memberId) =>
        set((state) => {
          const isBias = state.biases.includes(memberId);
          const newBiases = isBias
            ? state.biases.filter((id) => id !== memberId)
            : [...state.biases, memberId];
          
          const newDates = { ...state.biasStartDates };
          if (!isBias && !newDates[memberId]) {
            newDates[memberId] = new Date().toISOString().split('T')[0];
          } else if (isBias) {
            delete newDates[memberId];
          }

          return { biases: newBiases, biasStartDates: newDates };
        }),
      removeBias: (memberId) =>
        set((state) => {
          const newDates = { ...state.biasStartDates };
          delete newDates[memberId];
          return {
            biases: state.biases.filter((id) => id !== memberId),
            biasStartDates: newDates
          };
        }),
      setBiases: (biases) => set({ biases }),
      setBiasStartDate: (memberId, date) =>
        set((state) => ({
          biasStartDates: { ...state.biasStartDates, [memberId]: date }
        })),
      setReviewTutorialSeen: (seen) => set({ reviewTutorialSeen: seen }),
      setWelcomeModalSeen: (seen) => set({ welcomeModalSeen: seen }),
      setPwaModalSeen: (seen) => set({ pwaModalSeen: seen }),
      setEditingReview: (review) => set({ editingReview: review }),
      setCurrentView: (view) => set({ currentView: view }),
      setAdmin: (isAdmin) => set({ isAdmin }),
      setError: (error) => set({ error }),
      setToast: (toast) => {
        set({ toast });
        if (toast) {
          setTimeout(() => set({ toast: null }), 3000);
        }
      },
      addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),
      updateReview: (review) => set((state) => ({
        reviews: state.reviews.map(r => r.id === review.id ? review : r)
      })),
      deleteReview: (id) => set((state) => ({
        reviews: state.reviews.map(r => r.id === id ? { ...r, isDeleted: true, deletedAt: Date.now() } : r)
      })),
      restoreReview: (id) => set((state) => ({
        reviews: state.reviews.map(r => r.id === id ? { ...r, isDeleted: false, deletedAt: undefined } : r)
      })),
      permanentlyDeleteReview: (id) => set((state) => ({
        reviews: state.reviews.filter(r => r.id !== id)
      })),
      clearAllDeletedReviews: () => set((state) => ({
        reviews: state.reviews.filter(r => !r.isDeleted)
      })),
      completeOnboarding: () => set({ isOnboarded: true }),
      resetOnboarding: () => set({ isOnboarded: false, nickname: '', profileImage: null, biases: [], biasStartDates: {}, reviewTutorialSeen: false, welcomeModalSeen: false, pwaModalSeen: false, reviews: [], editingReview: null, currentView: 'list', isAdmin: false }),
      setMembers: (members) => set({ members }),
      setTranslations: (translations) => set({ translations }),
      updateMember: (memberId, updates) => set((state) => ({
        members: state.members.map(m => m.id === memberId ? { ...m, ...updates } : m)
      })),
      addMember: (member) => set((state) => ({
        members: [...state.members, member]
      })),
    }),
    {
      name: 'hkt48-app-storage',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);
