import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getBirthdayInfo(month: number, day: number) {
  const today = new Date();
  const currentYear = today.getFullYear();
  let bday = new Date(currentYear, month - 1, day);
  
  // If birthday has passed this year, look at next year
  if (bday.getTime() < today.getTime() && today.getDate() !== day) {
    bday = new Date(currentYear + 1, month - 1, day);
  }
  
  const diffTime = bday.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return { isUpcoming: true, text: 'D-Day', isToday: true };
  if (diffDays <= 7 && diffDays > 0) return { isUpcoming: true, text: `D-${diffDays}`, isToday: false };
  return { isUpcoming: false, text: '', isToday: false };
}

export function isGraduated(gradDate?: string) {
  if (!gradDate) return false;
  const today = new Date();
  const grad = new Date(gradDate);
  return grad.getTime() < today.getTime();
}

export function getProxiedImageUrl(url: string | undefined): string {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  // Use images.weserv.nl as a CORS proxy for external images
  return `https://images.weserv.nl/?url=${encodeURIComponent(url)}&default=${encodeURIComponent(url)}`;
}
