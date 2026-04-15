import { useState, useEffect, useRef, ChangeEvent, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, BarChart2, Plus, X, Info, MessageSquare, ChevronLeft, Calendar, MapPin, Ticket, User, Save, Trash2, PlusCircle, ChevronRight, Music, Theater, MessageCircle, HeartHandshake, MoreVertical, UserCircle, Image as ImageIcon, Send, Share2, ExternalLink, HelpCircle, Camera, Check, ZoomIn, ZoomOut, Type } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { toPng } from 'html-to-image';
import { useAppStore, Review, ReviewCategory, Dialogue, DialogueType } from '../store';
import { translations } from '../data';
import { cn, getProxiedImageUrl } from '../utils';

type ViewState = 'list' | 'category' | 'info_editor' | 'dialogue_editor';

type CategoryInfo = {
  color: string;
  icon: any;
  labelKey: string;
  darkText?: boolean;
};

const CATEGORY_CONFIG: Record<ReviewCategory, CategoryInfo> = {
  concert: { color: '#FF3B5C', icon: Music, labelKey: 'concert_theater' },
  theater: { color: '#7C3AED', icon: Theater, labelKey: 'theater_performance' },
  online: { color: '#D4F4FA', icon: MessageSquare, labelKey: 'online_talk', darkText: true },
  hightouch: { color: '#8E8E93', icon: HeartHandshake, labelKey: 'hightouch_event' },
};

export default function Reviews() {
  const { language, reviewTutorialSeen, setReviewTutorialSeen, reviews, addReview, updateReview, deleteReview, profileImage, editingReview, setEditingReview, currentView, setCurrentView, setError, setToast, members } = useAppStore();
  const t = translations[language];

  const view = currentView as ViewState;
  const setView = (v: ViewState) => setCurrentView(v);

  const SPEAKER_COLORS = {
    self: 'bg-black text-white',
    member: 'bg-pink-500 text-white',
    staff: 'bg-blue-500 text-white',
    inner: 'bg-gray-400 text-white'
  };
  
  const [showTutorial, setShowTutorial] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ReviewCategory[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  const [selectedReportFilter, setSelectedReportFilter] = useState<{ type: 'member' | 'category', id: string } | null>(null);
  
  const [isDialogueInputVisible, setIsDialogueInputVisible] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  
  // Editor State
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [dialogueInput, setDialogueInput] = useState('');
  const [dialoguePhoto, setDialoguePhoto] = useState<string | null>(null);
  const [selectedDialogueType, setSelectedDialogueType] = useState<DialogueType>('self');
  const [showMemberSelector, setShowMemberSelector] = useState(false);
  const [showFontSizeControls, setShowFontSizeControls] = useState(false);
  const [zoomedPhoto, setZoomedPhoto] = useState<string | null>(null);
  
  // Dialogue Edit State
  const [editingDialogue, setEditingDialogue] = useState<Dialogue | null>(null);
  const [editDialogueInput, setEditDialogueInput] = useState('');
  const [editDialoguePhoto, setEditDialoguePhoto] = useState<string | null>(null);
  const [editDialogueType, setEditDialogueType] = useState<DialogueType>('self');
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);

  const dialogueInputRef = useRef<HTMLTextAreaElement>(null);
  const reviewContentRef = useRef<HTMLTextAreaElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view === 'dialogue_editor' && (editingReview?.category === 'concert' || editingReview?.category === 'theater')) {
      setTimeout(() => {
        reviewContentRef.current?.focus();
      }, 100);
    }
  }, [view, editingReview?.category]);
  const containerRef = useRef<HTMLDivElement>(null);
  const memberPhotoInputRef = useRef<HTMLInputElement>(null);
  const reviewPhotoInputRef = useRef<HTMLInputElement>(null);
  const dialoguePhotoInputRef = useRef<HTMLInputElement>(null);
  const editDialoguePhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!reviewTutorialSeen) {
      setShowTutorial(true);
    }
  }, [reviewTutorialSeen]);

  useEffect(() => {
    if (view === 'dialogue_editor') {
      setIsDialogueInputVisible(true);
      // Small delay to ensure the view transition is complete
      const timer = setTimeout(() => {
        dialogueInputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [view]);

  useEffect(() => {
    if (dialogueInputRef.current) {
      dialogueInputRef.current.style.height = 'auto';
      const scrollHeight = dialogueInputRef.current.scrollHeight;
      const maxHeight = 120;
      
      if (scrollHeight > maxHeight) {
        dialogueInputRef.current.style.height = `${maxHeight}px`;
        dialogueInputRef.current.style.overflowY = 'auto';
      } else {
        dialogueInputRef.current.style.height = `${scrollHeight}px`;
        dialogueInputRef.current.style.overflowY = 'hidden';
      }
    }
  }, [dialogueInput]);

  const handleCloseTutorial = () => {
    setShowTutorial(false);
    setReviewTutorialSeen(true);
  };

  const handleStartNewReview = () => {
    setView('category');
  };

  const handleSelectCategory = (category: ReviewCategory) => {
    setEditingReview({
      id: Math.random().toString(36).substr(2, 9),
      category,
      date: new Date().toISOString().split('T')[0],
      eventName: '',
      venue: category === 'online' ? t.online_talk : '',
      ticketInfo: '',
      content: '',
      photos: [],
      dialogues: [],
      createdAt: Date.now(),
    });
    setView('info_editor');
  };

  const handleSaveInfo = () => {
    setView('dialogue_editor');
  };

  const handleAddDialogue = () => {
    if (!dialogueInput.trim() && !dialoguePhoto) return;
    
    const newDialogue: Dialogue = {
      id: Math.random().toString(36).substr(2, 9),
      type: selectedDialogueType,
      content: dialogueInput.trim(),
      timestamp: Date.now(),
      photo: dialoguePhoto || undefined
    };

    setEditingReview({
      ...editingReview!,
      dialogues: [...(editingReview?.dialogues || []), newDialogue]
    });
    setDialogueInput('');
    setDialoguePhoto(null);
  };

  const handleOpenEditDialogue = (dialogue: Dialogue) => {
    setEditingDialogue(dialogue);
    setEditDialogueInput(dialogue.content);
    setEditDialogueType(dialogue.type);
    setEditDialoguePhoto(dialogue.photo || null);
    setIsEditDrawerOpen(true);
  };

  const handleUpdateDialogue = () => {
    if (!editingDialogue || !editingReview) return;
    
    const updatedDialogues = (editingReview.dialogues || []).map(d => 
      d.id === editingDialogue.id ? { ...d, content: editDialogueInput, type: editDialogueType, photo: editDialoguePhoto || undefined } : d
    );

    setEditingReview({
      ...editingReview,
      dialogues: updatedDialogues
    });
    setIsEditDrawerOpen(false);
    setEditingDialogue(null);
  };

  const handleDeleteDialogue = () => {
    if (!editingDialogue || !editingReview) return;
    
    const filteredDialogues = (editingReview.dialogues || []).filter(d => d.id !== editingDialogue.id);

    setEditingReview({
      ...editingReview,
      dialogues: filteredDialogues
    });
    setIsEditDrawerOpen(false);
    setEditingDialogue(null);
  };

  const [showSaveToast, setShowSaveToast] = useState(false);
  
  const handleSaveReview = () => {
    if (editingReview && editingReview.id) {
      const fullReview = { ...editingReview } as Review;
      
      // Data cleaning for Concert/Theater
      if (fullReview.category === 'concert' || fullReview.category === 'theater') {
        delete fullReview.memberId;
        delete fullReview.memberNickname;
      }

      const exists = reviews.find(r => r.id === fullReview.id);
      if (exists) {
        updateReview(fullReview);
      } else {
        addReview(fullReview);
      }
      
      // Show toast instead of alert
      setShowSaveToast(true);
      setTimeout(() => {
        setShowSaveToast(false);
      }, 2000);

      setView('list');
      setEditingReview(null);
    }
  };

  const handleBack = () => {
    if (view === 'category') setView('list');
    else if (view === 'info_editor') setView('category');
    else if (view === 'dialogue_editor') setView('info_editor');
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && editingReview) {
      const filesArray = Array.from(files);
      const newPhotos: string[] = [];
      let processedCount = 0;

      filesArray.forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPhotos.push(reader.result as string);
          processedCount++;
          if (processedCount === filesArray.length) {
            setEditingReview({
              ...editingReview!,
              photos: [...(editingReview?.photos || []), ...newPhotos]
            });
            // Reset input value
            e.target.value = '';
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleMemberPhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingReview) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingReview({
          ...editingReview!,
          memberPhotoOverride: reader.result as string
        });
        // Reset input value
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDialoguePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDialoguePhoto(reader.result as string);
        // Reset input value to allow selecting the same file again
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditDialoguePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditDialoguePhoto(reader.result as string);
        // Reset input value
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (index: number) => {
    if (editingReview) {
      const newPhotos = [...(editingReview.photos || [])];
      newPhotos.splice(index, 1);
      setEditingReview({ ...editingReview, photos: newPhotos });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterStartDate('');
    setFilterEndDate('');
    setSelectedCategories([]);
    setSelectedMembers([]);
    setSelectedReportFilter(null);
  };

  const toggleCategoryFilter = (category: ReviewCategory) => {
    setSelectedCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const toggleMemberFilter = (memberId: string) => {
    setSelectedMembers(prev => 
      prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
    );
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter(r => !r.isDeleted).filter(r => {
      // Report filter takes precedence if set
      if (selectedReportFilter) {
        if (selectedReportFilter.type === 'member') {
          if (!r.memberIds?.includes(selectedReportFilter.id) && r.memberId !== selectedReportFilter.id) return false;
        } else if (selectedReportFilter.type === 'category') {
          if (r.category !== selectedReportFilter.id) return false;
        }
      }

      const matchesSearch = searchQuery === '' || 
        r.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.memberNickname && r.memberNickname.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (r.title && r.title.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesDate = (!filterStartDate || r.date >= filterStartDate) && 
                          (!filterEndDate || r.date <= filterEndDate);
      
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(r.category as ReviewCategory);
      
      const matchesMember = selectedMembers.length === 0 || 
                           (r.memberId && selectedMembers.includes(r.memberId)) ||
                           (r.memberIds && r.memberIds.some(id => selectedMembers.includes(id)));

      return matchesSearch && matchesDate && matchesCategory && matchesMember;
    });
  }, [reviews, selectedReportFilter, searchQuery, filterStartDate, filterEndDate, selectedCategories, selectedMembers]);

  const handleShareSNS = async (review: Review) => {
    const shareText = `[HKT48 Fan Connect] ${review.eventName} (${review.date})\n${review.content.substring(0, 50)}...`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: review.eventName,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setToast({ message: language === 'kr' ? '클립보드에 복사되었습니다!' : language === 'jp' ? 'クリップボードにコピーしました！' : 'Copied to clipboard!', type: 'success' });
    }
  };

  const [isCapturing, setIsCapturing] = useState(false);

  const handleCaptureAndShare = async () => {
    if (!captureRef.current) return;
    
    setIsCapturing(true);
    try {
      // Pre-load all images in the capture area
      const images = captureRef.current.getElementsByTagName('img');
      const loadPromises = Array.from(images).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      });
      
      await Promise.all(loadPromises);
      // Wait a bit more for layout to settle
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Use html-to-image instead of html2canvas for better modern CSS support
      const dataUrl = await toPng(captureRef.current, {
        cacheBust: true,
        backgroundColor: '#ffffff',
        pixelRatio: 3, // Higher quality
        style: {
          overflow: 'visible',
          height: 'auto'
        }
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();
      if (!blob) return;

      const file = new File([blob], `review_${editingReview?.id || 'capture'}.png`, { type: 'image/png' });

      const downloadFallback = () => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `review_${editingReview?.id || 'capture'}.png`;
        link.click();
        URL.revokeObjectURL(url);
        setToast({ message: language === 'kr' ? '이미지가 다운로드되었습니다.' : language === 'jp' ? '画像がダウンロードされました。' : 'Image downloaded.', type: 'info' });
      };

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: editingReview?.eventName || 'HKT48 Review',
            text: t.share_success,
          });
        } catch (shareErr: any) {
          if (shareErr.name !== 'AbortError') {
            console.warn('Share failed, falling back to download:', shareErr);
            downloadFallback();
          }
        }
      } else {
        // Fallback: Download image
        downloadFallback();
      }
    } catch (err: any) {
      console.error('Capture failed:', err);
      if (err.name !== 'AbortError' && !err.message?.includes('AbortError')) {
        setError({
          message: language === 'kr' ? '이미지 캡처 및 공유에 실패했습니다.' : language === 'jp' ? '画像のキャプチャと共有に失敗しました。' : 'Failed to capture and share image.',
          onRetry: handleCaptureAndShare
        });
      }
    } finally {
      setIsCapturing(false);
    }
  };

  const reportData = useMemo(() => {
    const memberCounts: Record<string, number> = {};
    const categoryCounts: Record<string, number> = { concert: 0, theater: 0, other: 0 };

    reviews.forEach(r => {
      // Member counts
      if (r.memberIds && r.memberIds.length > 0) {
        r.memberIds.forEach(id => {
          memberCounts[id] = (memberCounts[id] || 0) + 1;
        });
      } else if (r.memberId) {
        memberCounts[r.memberId] = (memberCounts[r.memberId] || 0) + 1;
      }

      // Category counts
      if (r.category === 'concert') categoryCounts.concert++;
      else if (r.category === 'theater') categoryCounts.theater++;
      else categoryCounts.other++;
    });

    const memberChartData = Object.entries(memberCounts).map(([id, count]) => ({
      id,
      name: members.find(m => m.id === id)?.name[language] || id,
      value: count
    })).sort((a, b) => b.value - a.value);

    const categoryChartData = [
      { id: 'concert', name: t.concert_theater, value: categoryCounts.concert, color: CATEGORY_CONFIG.concert.color },
      { id: 'theater', name: t.theater_performance, value: categoryCounts.theater, color: CATEGORY_CONFIG.theater.color },
      { id: 'other', name: t.other_reviews, value: categoryCounts.other, color: '#8E8E93' }
    ].filter(d => d.value > 0);

    return { memberChartData, categoryChartData, total: reviews.length };
  }, [reviews, language, t]);

  return (
    <div className="flex flex-col h-full bg-white relative overflow-auto">
      <AnimatePresence>
        {/* Toast Notification */}
        <AnimatePresence>
          {showSaveToast && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm"
            >
              <div className="bg-black/90 backdrop-blur-xl text-white px-6 py-4 rounded-2xl shadow-2xl border border-white/10 flex items-center justify-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20">
                  <Check className="w-5 h-5 text-white" />
                </div>
                <p className="font-black text-sm tracking-tight">{t.save_success}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {view === 'list' && (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col h-full"
          >
            {/* Header */}
            <div className="border-b border-gray-50 bg-white sticky top-0 z-30">
              <div className="px-4 py-3 flex items-center justify-between">
                {/* Category Switcher */}
                <div ref={containerRef} className="flex overflow-x-auto scrollbar-hide space-x-2 flex-1 scroll-smooth">
                  {(Object.entries(CATEGORY_CONFIG) as [ReviewCategory, CategoryInfo][]).map(([key, config]) => {
                    const Icon = config.icon;
                    const isActive = selectedCategories.includes(key);
                    return (
                      <motion.button
                        key={key}
                        onClick={(e) => {
                          toggleCategoryFilter(key);
                          const element = e.currentTarget;
                          const container = containerRef.current;
                          if (container && element) {
                            const containerWidth = container.offsetWidth;
                            const elementWidth = element.offsetWidth;
                            const elementLeft = element.offsetLeft;
                            container.scrollTo({
                              left: elementLeft - containerWidth / 2 + elementWidth / 2,
                              behavior: 'smooth'
                            });
                          }
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                          "flex items-center space-x-1.5 px-4 py-2 rounded-full transition-all whitespace-nowrap border-2",
                          isActive ? "text-white shadow-lg shadow-gray-200" : "bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100"
                        )}
                        style={isActive ? { backgroundColor: config.color, borderColor: config.color } : {}}
                      >
                        <Icon className={cn("w-3.5 h-3.5", isActive ? "text-white" : "text-gray-500")} />
                        <span className="text-xs font-black uppercase tracking-wider">{(t as any)[config.labelKey]}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-2 ml-4">
                  <motion.button 
                    onClick={() => {
                      setShowFilters(!showFilters);
                      setShowReport(false);
                    }}
                    whileTap={{ scale: 0.9 }}
                    className={cn(
                      "p-1.5 rounded-lg transition-all",
                      showFilters ? "text-black bg-gray-100" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Search className="w-4 h-4" />
                  </motion.button>
                  <motion.button 
                    onClick={() => {
                      setShowReport(!showReport);
                      setShowFilters(false);
                    }}
                    whileTap={{ scale: 0.9 }}
                    className={cn(
                      "p-1.5 rounded-lg transition-all",
                      showReport ? "text-black bg-gray-100" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <BarChart2 className="w-4 h-4" />
                  </motion.button>
                  <motion.button 
                    onClick={handleStartNewReview}
                    whileTap={{ scale: 0.9 }}
                    className="px-3 py-1.5 bg-black text-white rounded-xl font-black text-[10px] hover:bg-black/80 transition-all whitespace-nowrap"
                  >
                    {(t as any).new_review}
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Report Dashboard */}
            <AnimatePresence>
              {showReport && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6"
                  onClick={() => setShowReport(false)}
                >
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="p-6 space-y-8 max-h-[80vh] overflow-y-auto">
                      <div className="bg-gray-50 rounded-[32px] p-6 shadow-inner">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-sm font-black text-gray-900">{t.review_report}</h3>
                          <div className="flex items-center space-x-2">
                            <div className="px-3 py-1 bg-white rounded-full shadow-sm border border-gray-100">
                              <span className="text-[10px] font-black text-gray-400 uppercase mr-1">{t.total_reviews}</span>
                              <span className="text-xs font-black text-black">{reportData.total}</span>
                            </div>
                            <button 
                              onClick={() => setShowReport(false)}
                              className="p-1.5 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="h-64 relative">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              {/* Outer Ring: Members */}
                              <Pie
                                data={reportData.memberChartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={75}
                                outerRadius={100}
                                paddingAngle={2}
                                dataKey="value"
                                onClick={(data: any) => {
                                  setSelectedReportFilter({ type: 'member', id: data.id });
                                  setShowReport(false);
                                }}
                              >
                                {reportData.memberChartData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={`hsl(${index * 45}, 70%, 60%)`} className="cursor-pointer hover:opacity-80 transition-opacity" />
                                ))}
                              </Pie>
                              {/* Inner Ring: Categories */}
                              <Pie
                                data={reportData.categoryChartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={70}
                                paddingAngle={5}
                                dataKey="value"
                                onClick={(data: any) => {
                                  setSelectedReportFilter({ type: 'category', id: data.id });
                                  setShowReport(false);
                                }}
                              >
                                {reportData.categoryChartData.map((entry, index) => (
                                  <Cell key={`cell-cat-${index}`} fill={entry.color} className="cursor-pointer hover:opacity-80 transition-opacity" />
                                ))}
                              </Pie>
                              <RechartsTooltip 
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    return (
                                      <div className="bg-white p-3 rounded-2xl shadow-xl border border-gray-100">
                                        <p className="text-xs font-black text-gray-900">{payload[0].name}</p>
                                        <p className="text-[10px] font-bold text-gray-400">{t.review_count_format.replace('{n}', payload[0].value.toString())}</p>
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                          {/* Center Circle */}
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full shadow-lg flex flex-col items-center justify-center border-4 border-gray-50">
                            <span className="text-[8px] font-black text-gray-400 leading-none">TOTAL</span>
                            <span className="text-lg font-black text-black leading-none">{reportData.total}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          {reportData.categoryChartData.map(cat => (
                            <button 
                              key={cat.id}
                              onClick={() => {
                                setSelectedReportFilter({ type: 'category', id: cat.id });
                                setShowReport(false);
                              }}
                              className="p-4 bg-gray-50 rounded-2xl text-left hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200"
                            >
                              <div className="flex items-center space-x-2 mb-1">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                                <span className="text-[10px] font-black text-gray-400 uppercase">{cat.name}</span>
                              </div>
                              <p className="text-sm font-black text-gray-900">{t.review_count_format.replace('{n}', cat.value.toString())}</p>
                            </button>
                          ))}
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.member_distribution}</h4>
                          <div className="grid grid-cols-1 gap-2">
                            {reportData.memberChartData.slice(0, 5).map((member, idx) => (
                              <button 
                                key={member.id}
                                onClick={() => {
                                  setSelectedReportFilter({ type: 'member', id: member.id });
                                  setShowReport(false);
                                }}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                              >
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                    <img 
                                      src={getProxiedImageUrl(members.find(m => m.id === member.id)?.profilePicUrl)} 
                                      className="w-full h-full object-cover object-top" 
                                      referrerPolicy="no-referrer"
                                      crossOrigin="anonymous"
                                    />
                                  </div>
                                  <span className="text-xs font-black text-gray-900">{member.name}</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-[10px] font-bold text-gray-400">{t.review_count_format.replace('{n}', member.value.toString())}</span>
                                  <ChevronRight className="w-3 h-3 text-gray-300 group-hover:text-gray-500 transition-colors" />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Filter Bar */}
            <AnimatePresence>
              {showFilters && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-gray-50 bg-gray-50/50"
                >
                  <div className="p-6 space-y-6">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder={t.search_placeholder}
                        className="w-full bg-white border border-gray-100 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-black/5 transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>

                    {/* Date Range */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.filter_start_date}</label>
                        <div className="flex items-center bg-white border border-gray-100 rounded-xl px-3 py-3">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 mr-2" />
                          <input 
                            type="date" 
                            className="bg-transparent border-none outline-none text-sm w-full font-bold appearance-none"
                            value={filterStartDate}
                            onChange={(e) => setFilterStartDate(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.filter_end_date}</label>
                        <div className="flex items-center bg-white border border-gray-100 rounded-xl px-3 py-3">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 mr-2" />
                          <input 
                            type="date" 
                            className="bg-transparent border-none outline-none text-sm w-full font-bold appearance-none"
                            value={filterEndDate}
                            onChange={(e) => setFilterEndDate(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Categories */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.select_category}</label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedCategories([])}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-[10px] font-black transition-all border",
                            selectedCategories.length === 0 
                              ? "bg-black text-white border-black shadow-sm scale-105" 
                              : "bg-white text-gray-400 border-gray-100 hover:border-gray-200"
                          )}
                        >
                          {t.filter_all_categories}
                        </button>
                        {(Object.entries(CATEGORY_CONFIG) as [ReviewCategory, CategoryInfo][]).map(([key, config]) => (
                          <button
                            key={key}
                            onClick={() => toggleCategoryFilter(key)}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-[10px] font-black transition-all border",
                              selectedCategories.includes(key) 
                                ? "text-white shadow-sm scale-105" 
                                : "bg-white text-gray-400 border-gray-100 hover:border-gray-200"
                            )}
                            style={selectedCategories.includes(key) ? { backgroundColor: config.color, borderColor: config.color } : {}}
                          >
                            {(t as any)[config.labelKey]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Members Multi-select */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.select_member}</label>
                      <div className="max-h-48 overflow-y-auto pr-2 scrollbar-hide border border-gray-100 rounded-2xl bg-white p-3">
                        <div className="grid grid-cols-4 gap-4">
                          <button
                            onClick={() => setSelectedMembers([])}
                            className={cn(
                              "flex flex-col items-center space-y-1.5 transition-all",
                              selectedMembers.length === 0 ? "scale-105" : "opacity-40 grayscale hover:opacity-100 hover:grayscale-0"
                            )}
                          >
                            <div className={cn(
                              "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all",
                              selectedMembers.length === 0 ? "border-black bg-black text-white shadow-md" : "border-gray-100 bg-gray-50 text-gray-300"
                            )}>
                              <Plus className="w-6 h-6 rotate-45" />
                            </div>
                            <span className={cn(
                              "text-[8px] font-black truncate w-full text-center",
                              selectedMembers.length === 0 ? "text-black" : "text-gray-400"
                            )}>
                              {t.filter_all_members}
                            </span>
                          </button>
                          {members.map(member => (
                            <button
                              key={member.id}
                              onClick={() => toggleMemberFilter(member.id)}
                              className={cn(
                                "flex flex-col items-center space-y-1.5 transition-all",
                                selectedMembers.includes(member.id) ? "scale-105" : "opacity-40 grayscale hover:opacity-100 hover:grayscale-0"
                              )}
                            >
                              <div className={cn(
                                "w-12 h-12 rounded-full overflow-hidden border-2 transition-all",
                                selectedMembers.includes(member.id) ? "border-black shadow-md" : "border-transparent"
                              )}>
                                <img 
                                  src={getProxiedImageUrl(member.profilePicUrl)} 
                                  className="w-full h-full object-cover object-top"
                                  referrerPolicy="no-referrer"
                                  crossOrigin="anonymous"
                                />
                              </div>
                              <span className={cn(
                                "text-[8px] font-black truncate w-full text-center",
                                selectedMembers.includes(member.id) ? "text-black" : "text-gray-400"
                              )}>
                                {member.name[language]}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Reset Button */}
                    <button 
                      onClick={handleResetFilters}
                      className="w-full py-2.5 bg-gray-100 text-gray-500 rounded-xl text-xs font-black hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{t.filter_reset}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {selectedReportFilter && (
                <div className="flex items-center justify-between bg-black text-white px-4 py-2 rounded-xl mb-2">
                  <span className="text-[10px] font-black uppercase">
                    {selectedReportFilter.type === 'member' 
                      ? members.find(m => m.id === selectedReportFilter.id)?.name[language]
                      : (t as any)[CATEGORY_CONFIG[selectedReportFilter.id as ReviewCategory]?.labelKey]} Filter Active
                  </span>
                  <button onClick={() => setSelectedReportFilter(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              
              {filteredReviews.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6 py-20">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center">
                      <MessageSquare className="w-12 h-12 text-gray-200" />
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={handleStartNewReview}
                      className="absolute -bottom-2 -right-2 w-10 h-10 bg-black text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white"
                    >
                      <Plus className="w-6 h-6" />
                    </motion.button>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-gray-400">
                      <MessageCircle className="w-4 h-4" />
                      <p className="font-black text-sm uppercase tracking-widest">{t.quick_reviews}</p>
                    </div>
                    <p className="text-gray-400 text-sm font-medium leading-relaxed px-10">
                      {t.no_reviews_yet}
                    </p>
                  </div>
                </div>
              ) : (
                filteredReviews.map(review => (
                  <motion.div 
                    key={review.id}
                    layoutId={review.id}
                    className="p-5 bg-white border border-gray-100 rounded-[24px] space-y-4 cursor-pointer hover:border-black/20 hover:shadow-lg transition-all relative group"
                  >
                    {Date.now() - review.createdAt < 24 * 60 * 60 * 1000 && (
                      <div className="absolute top-5 right-5 w-2 h-2 bg-red-500 rounded-full" />
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span className="text-[10px] text-gray-400 font-black">{review.date}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareSNS(review);
                          }}
                          className="p-2 text-gray-300 hover:text-black transition-colors"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmId(review.id);
                          }}
                          className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-start justify-between space-x-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-black text-gray-900 truncate mb-1">
                          {review.title || review.eventName}
                        </h4>
                        <p className="text-xs font-bold text-gray-400 truncate">
                          {review.eventName}
                        </p>
                      </div>
                      
                      {/* Overlapping Member Photos */}
                      <div className="flex -space-x-3">
                        {(review.memberIds || (review.memberId ? [review.memberId] : [])).slice(0, 3).map((mid, idx) => (
                          <div key={mid} className="w-10 h-10 rounded-full border-2 border-white overflow-hidden shadow-sm" style={{ zIndex: 3 - idx }}>
                            <img 
                              src={getProxiedImageUrl(members.find(m => m.id === mid)?.profilePicUrl)} 
                              className="w-full h-full object-cover object-top"
                              referrerPolicy="no-referrer"
                              crossOrigin="anonymous"
                            />
                          </div>
                        ))}
                        {(review.memberIds?.length || (review.memberId ? 1 : 0)) > 3 && (
                          <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center shadow-sm z-10">
                            <span className="text-[10px] font-black text-gray-400">
                              +{(review.memberIds?.length || 1) - 3}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                      <div 
                        className="flex items-center space-x-1.5 px-3 py-1 rounded-full"
                        style={{ backgroundColor: CATEGORY_CONFIG[review.category as ReviewCategory]?.color + '15' }}
                      >
                        {(() => {
                          const Icon = CATEGORY_CONFIG[review.category as ReviewCategory]?.icon;
                          return Icon ? <Icon className="w-3 h-3" style={{ color: CATEGORY_CONFIG[review.category as ReviewCategory]?.color }} /> : null;
                        })()}
                        <span 
                          className="text-[9px] font-black uppercase"
                          style={{ color: CATEGORY_CONFIG[review.category as ReviewCategory]?.color }}
                        >
                          {(t as any)[CATEGORY_CONFIG[review.category as ReviewCategory]?.labelKey]}
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => {
                          setEditingReview(review);
                          setView('dialogue_editor');
                        }}
                        className="flex items-center space-x-1 text-black hover:translate-x-1 transition-transform"
                      >
                        <span className="text-[10px] font-black uppercase">{t.view_details}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {view === 'category' && (
          <motion.div 
            key="category"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center h-full p-6 bg-gray-50/50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="w-full max-w-sm bg-white rounded-[32px] shadow-2xl border border-gray-100 overflow-hidden"
            >
              <div className="px-6 py-5 flex items-center justify-between border-b border-gray-50">
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-black tracking-tight">{t.select_category}</h2>
                  <button onClick={() => setShowTutorial(true)} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">
                    <HelpCircle className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-3">
                {(Object.entries(CATEGORY_CONFIG) as [ReviewCategory, CategoryInfo][]).map(([key, config]) => (
                  <button 
                    key={key}
                    onClick={() => handleSelectCategory(key)}
                    className="w-full p-4 rounded-2xl text-left flex items-center space-x-4 hover:scale-[1.02] active:scale-[0.98] transition-all group relative overflow-hidden"
                    style={{ backgroundColor: config.color + '10' }}
                  >
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-110"
                      style={{ backgroundColor: config.color, color: config.darkText ? '#000' : '#fff' }}
                    >
                      <config.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black" style={{ color: config.darkText ? '#000' : config.color }}>
                        {(t as any)[config.labelKey]}
                      </h3>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {view === 'info_editor' && editingReview && (
          <motion.div 
            key="info_editor"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col h-full"
          >
            <div className="px-6 py-4 flex items-center justify-between border-b border-gray-50">
              <div className="flex items-center">
                <button onClick={handleBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="ml-2 text-xl font-black tracking-tight">{t.write_review}</h2>
              </div>
              <button 
                onClick={handleSaveInfo}
                className="px-4 py-2 bg-black text-white rounded-xl font-black text-sm hover:bg-black/80 transition-colors flex items-center"
              >
                {t.next}
                <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              <div className="space-y-4">
                {(editingReview.category === 'concert' || editingReview.category === 'theater') && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.title_label} 📝</label>
                    <div className="flex items-center bg-gray-50 rounded-xl px-3 py-2.5">
                      <input 
                        type="text" 
                        placeholder={t.title_placeholder}
                        className="bg-transparent border-none outline-none text-sm w-full font-medium"
                        value={editingReview.title || ''}
                        onChange={(e) => setEditingReview({ ...editingReview, title: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">등록 날짜 📅</label>
                    <div className="flex items-center bg-gray-50 rounded-2xl px-4 py-4 transition-all hover:bg-gray-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-black">
                      <Calendar className="w-4 h-4 text-gray-400 mr-3" />
                      <input 
                        type="date" 
                        className="bg-transparent border-none outline-none text-base w-full font-bold appearance-none"
                        value={editingReview.date}
                        onChange={(e) => setEditingReview({ ...editingReview, date: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Event Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">이벤트명 ✨</label>
                    <div className="space-y-2">
                      <div className="flex items-center bg-gray-50 rounded-2xl px-4 py-3 transition-all hover:bg-gray-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-black">
                        <input 
                          type="text" 
                          placeholder={t.event_name}
                          className="bg-transparent border-none outline-none text-sm w-full font-bold"
                          value={editingReview.eventName}
                          onChange={(e) => setEditingReview({ ...editingReview, eventName: e.target.value })}
                        />
                      </div>
                      {(editingReview.category === 'concert' || editingReview.category === 'theater') && (
                        <div className="flex flex-wrap gap-2">
                          {t.common_shows?.map((show: string) => (
                            <button
                              key={show}
                              onClick={() => setEditingReview({ ...editingReview, eventName: show })}
                              className={cn(
                                "text-[10px] font-black px-3 py-1.5 rounded-full transition-all",
                                editingReview.eventName === show ? "bg-black text-white shadow-md" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                              )}
                            >
                              {show}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Venue */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">장소 📍</label>
                    <div className={cn(
                      "flex items-center rounded-2xl px-4 py-3 transition-all",
                      editingReview.category === 'online' 
                        ? "bg-gray-100/50 cursor-not-allowed" 
                        : "bg-gray-50 hover:bg-gray-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-black"
                    )}>
                      <MapPin className="w-4 h-4 text-gray-400 mr-3" />
                      <input 
                        type="text" 
                        placeholder={t.venue_placeholder}
                        className={cn(
                          "bg-transparent border-none outline-none text-sm w-full font-bold",
                          editingReview.category === 'online' && "text-gray-500"
                        )}
                        value={editingReview.venue}
                        onChange={(e) => setEditingReview({ ...editingReview, venue: e.target.value })}
                        readOnly={editingReview.category === 'online'}
                      />
                    </div>
                  </div>

                  {/* Ticket Info */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                      {(editingReview.category === 'online' || editingReview.category === 'hightouch') ? t.ticket_info_online : t.ticket_info} 🎫
                    </label>
                    <div className="flex items-center bg-gray-50 rounded-2xl px-4 py-3 transition-all hover:bg-gray-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-black">
                      <Ticket className="w-4 h-4 text-gray-400 mr-3" />
                      <input 
                        type="text" 
                        placeholder={(editingReview.category === 'online' || editingReview.category === 'hightouch') ? t.ticket_placeholder_online : t.ticket_placeholder}
                        className="bg-transparent border-none outline-none text-sm w-full font-bold"
                        value={editingReview.ticketInfo}
                        onChange={(e) => setEditingReview({ ...editingReview, ticketInfo: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {(editingReview.category !== 'concert' && editingReview.category !== 'theater') && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.member_nickname}</label>
                      <div className="flex items-center bg-gray-50 rounded-xl px-3 py-2.5">
                        <input 
                          type="text" 
                          placeholder={t.member_nickname}
                          className="bg-transparent border-none outline-none text-sm w-full font-medium"
                          value={editingReview.memberNickname || ''}
                          onChange={(e) => setEditingReview({ ...editingReview, memberNickname: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.select_member}</label>
                      <div className="space-y-2 max-h-60 overflow-y-auto p-1 scrollbar-hide">
                        {members.map(member => {
                          const isSelected = editingReview.memberIds?.includes(member.id) || editingReview.memberId === member.id;
                          return (
                            <button
                              key={member.id}
                              onClick={() => {
                                const currentIds = editingReview.memberIds || (editingReview.memberId ? [editingReview.memberId] : []);
                                const newIds = currentIds.includes(member.id)
                                  ? currentIds.filter(id => id !== member.id)
                                  : [...currentIds, member.id];
                                setEditingReview({ ...editingReview, memberIds: newIds, memberId: newIds[0] });
                              }}
                              className={cn(
                                "w-full flex items-center space-x-3 p-2 rounded-2xl transition-all",
                                isSelected ? "bg-black text-white scale-[1.02] shadow-md" : "bg-gray-50 hover:bg-gray-100"
                              )}
                            >
                              <img 
                                src={getProxiedImageUrl(member.profilePicUrl)} 
                                alt={member.name[language]} 
                                className="w-12 h-12 rounded-full object-cover object-top border-2 border-white shadow-sm"
                                referrerPolicy="no-referrer"
                                crossOrigin="anonymous"
                              />
                              <span className="text-sm font-black truncate">{member.name[language]}</span>
                              {isSelected && <Plus className="w-4 h-4 ml-auto rotate-45" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {!(editingReview.category === 'online' || editingReview.category === 'hightouch') && (
                <div className="h-4" />
              )}
            </div>
          </motion.div>
        )}

        {view === 'dialogue_editor' && editingReview && (
          <motion.div 
            key="dialogue_editor"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col h-full bg-white"
          >
            {/* Dialogue Header */}
            <div className="px-6 py-4 flex flex-col border-b border-gray-50 bg-white sticky top-0 z-20">
              <div className="flex items-center justify-between w-full">
                <button onClick={handleBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                
                <div className="flex-1" />

                <div className="flex items-center space-x-1">
                  <AnimatePresence>
                    {showFontSizeControls && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9, x: 10 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9, x: 10 }}
                        className="flex items-center bg-gray-100 rounded-xl px-1 mr-1"
                      >
                        <button 
                          onClick={() => {
                            const currentSize = editingReview.fontSize || 14;
                            if (currentSize > 10) {
                              setEditingReview({ ...editingReview, fontSize: currentSize - 1 });
                            }
                          }}
                          className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-600"
                          title="글씨 축소"
                        >
                          <ZoomOut className="w-4 h-4" />
                        </button>
                        <span className="text-[10px] font-bold w-6 text-center text-gray-500">
                          {editingReview.fontSize || 14}
                        </span>
                        <button 
                          onClick={() => {
                            const currentSize = editingReview.fontSize || 14;
                            if (currentSize < 30) {
                              setEditingReview({ ...editingReview, fontSize: currentSize + 1 });
                            }
                          }}
                          className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-600"
                          title="글씨 확대"
                        >
                          <ZoomIn className="w-4 h-4" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button 
                    onClick={() => setShowFontSizeControls(!showFontSizeControls)}
                    className={cn(
                      "p-2 rounded-full transition-all",
                      showFontSizeControls ? "bg-black text-white shadow-lg" : "hover:bg-gray-100 text-gray-600"
                    )}
                    title="글씨 크기 조절"
                  >
                    <Type className="w-5 h-5" />
                  </button>

                  <div className="relative">
                    <button 
                      onClick={() => setShowEditMenu(!showEditMenu)}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    <AnimatePresence>
                      {showEditMenu && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setShowEditMenu(false)} />
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-20"
                          >
                            <button 
                              onClick={() => {
                                setShowMemberSelector(true);
                                setShowEditMenu(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-sm font-bold hover:bg-gray-50 flex items-center"
                            >
                              <UserCircle className="w-4 h-4 mr-2 text-gray-400" />
                              {t.register_photo}
                            </button>
                            <button 
                              onClick={() => {
                                memberPhotoInputRef.current?.click();
                                setShowEditMenu(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-sm font-bold hover:bg-gray-50 flex items-center"
                            >
                              <ImageIcon className="w-4 h-4 mr-2 text-gray-400" />
                              {t.register_partner_photo}
                            </button>
                            <button 
                              onClick={() => {
                                reviewPhotoInputRef.current?.click();
                                setShowEditMenu(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-sm font-bold hover:bg-gray-50 flex items-center"
                            >
                              <ImageIcon className="w-4 h-4 mr-2 text-gray-400" />
                              {t.add_review_photo}
                            </button>
                            <button 
                              onClick={() => {
                                setShowTutorial(true);
                                setShowEditMenu(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-sm font-bold hover:bg-gray-50 flex items-center"
                            >
                              <Info className="w-4 h-4 mr-2 text-gray-400" />
                              {t.how_to_use}
                            </button>
                            <input 
                              type="file" 
                              accept="image/*" 
                              multiple
                              className="hidden" 
                              ref={reviewPhotoInputRef}
                              onChange={handlePhotoUpload}
                            />
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              ref={memberPhotoInputRef}
                              onChange={handleMemberPhotoUpload}
                            />
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                  <button 
                    onClick={handleSaveReview}
                    className="px-4 py-2 bg-black text-white rounded-xl font-black text-sm hover:bg-black/80 transition-colors"
                  >
                    {t.save}
                  </button>
                </div>
              </div>
              
              {/* Sub-info bar */}
              <div className="mt-2 flex items-center space-x-3 overflow-x-auto scrollbar-hide py-1">
                <div className="flex items-center space-x-1 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-lg">
                  <Calendar className="w-3 h-3 text-gray-400" />
                  <span className="text-[10px] font-black text-gray-500">{editingReview.date}</span>
                </div>
                {editingReview.eventName && (
                  <div className="flex items-center space-x-1 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-lg">
                    <Music className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] font-black text-gray-500 truncate max-w-[80px]">{editingReview.eventName}</span>
                  </div>
                )}
                {editingReview.venue && (
                  <div className="flex items-center space-x-1 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-lg">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] font-black text-gray-500 truncate max-w-[80px]">{editingReview.venue}</span>
                  </div>
                )}
                {editingReview.ticketInfo && (
                  <div className="flex items-center space-x-1 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-lg">
                    <Ticket className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] font-black text-gray-500 truncate max-w-[80px]">{editingReview.ticketInfo}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Dialogue Content */}
            <div 
              ref={captureRef}
              id="review-capture-area"
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-white pb-10"
            >
              {/* Capture Header - Shows member info at the top of the screenshot */}
              {(editingReview.category === 'online' || editingReview.category === 'hightouch') && (
                <div className="flex flex-col items-center justify-center space-y-1.5 mb-6 pb-4 border-b border-gray-100">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-black/5 flex-shrink-0 bg-gray-50 shadow-sm">
                    <img 
                      src={getProxiedImageUrl(editingReview.memberPhotoOverride || members.find(m => m.id === editingReview.memberId)?.profilePicUrl || `https://picsum.photos/seed/member/200/200`)} 
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <h3 className="text-sm font-black leading-tight">{members.find(m => m.id === editingReview.memberId)?.name[language] || editingReview.memberNickname || t.write_review}</h3>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                      {editingReview.category === 'online' ? t.online_talk : t.hightouch_event} • {editingReview.date}
                    </p>
                  </div>
                </div>
              )}
              {editingReview.photos && editingReview.photos.length > 0 && (
                <div className="relative group/carousel">
                  <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-hide px-2">
                    {editingReview.photos.map((photo, idx) => (
                      <motion.div 
                        key={idx} 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative flex-shrink-0 snap-center"
                      >
                        <img 
                          src={getProxiedImageUrl(photo)} 
                          alt={`Attached ${idx + 1}`} 
                          className="w-full h-auto max-h-[300px] object-cover rounded-[32px] shadow-xl border-4 border-white cursor-zoom-in active:scale-95 transition-transform"
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                          onClick={() => setZoomedPhoto(photo)}
                        />
                        <button 
                          onClick={() => handleRemovePhoto(idx)}
                          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg border border-gray-100 hover:bg-red-50 hover:text-red-500 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-white text-[10px] font-black">
                          {idx + 1} / {editingReview.photos.length}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {editingReview.photos.length > 1 && (
                    <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-4 pointer-events-none opacity-0 group-hover/carousel:opacity-100 transition-opacity">
                      <div className="w-8 h-8 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-md border border-gray-100">
                        <ChevronLeft className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="w-8 h-8 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-md border border-gray-100">
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(editingReview.category === 'concert' || editingReview.category === 'theater') && (
                <div className="mb-6 space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">{t.detailed_review}</label>
                  <div className="relative">
                    <textarea 
                      ref={reviewContentRef}
                      className="w-full h-48 bg-white border border-gray-100 rounded-2xl p-4 pb-12 font-medium outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none"
                      style={{ fontSize: `${editingReview.fontSize || 14}px` }}
                      placeholder={t.concert_review_placeholder}
                      value={editingReview.content}
                      onChange={(e) => setEditingReview({ ...editingReview, content: e.target.value })}
                    />
                    <div className="absolute bottom-3 left-3">
                      <label className="p-2 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-gray-400" />
                        <input 
                          type="file" 
                          accept="image/*" 
                          multiple
                          className="hidden" 
                          onChange={handlePhotoUpload}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {editingReview.dialogues?.map((dialogue, index) => (
                <div 
                  key={dialogue.id} 
                  className="w-full cursor-pointer"
                  onClick={() => handleOpenEditDialogue(dialogue)}
                >
                  {dialogue.type === 'staff' ? (
                    <div className="flex flex-col items-center justify-center py-2 space-y-1">
                      <div className="flex items-center space-x-1 text-[#121212] font-black" style={{ fontSize: `${editingReview.fontSize || 14}px` }}>
                        <UserCircle className="w-3 h-3" />
                        <span className="whitespace-pre-wrap break-keep text-center">{dialogue.content}</span>
                      </div>
                    </div>
                  ) : dialogue.type === 'inner' ? (
                    <div className="flex justify-center py-2">
                      <p className="text-[#cccccc] font-medium italic text-center max-w-[80%] whitespace-pre-wrap break-keep" style={{ fontSize: `${(editingReview.fontSize || 14) * 0.7}px` }}>
                        {dialogue.content}
                      </p>
                    </div>
                  ) : (
                    <div className={cn(
                      "flex items-end space-x-2",
                      dialogue.type === 'self' ? "justify-end" : "justify-start"
                    )}>
                      {dialogue.type === 'member' && (
                        <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-gray-100 bg-gray-100 shadow-sm">
                          <img 
                            src={getProxiedImageUrl(editingReview.memberPhotoOverride || members.find(m => m.id === editingReview.memberId)?.profilePicUrl || `https://picsum.photos/seed/member/100/100`)} 
                            className="w-full h-full object-cover object-top"
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                          />
                        </div>
                      )}
                      <div className={cn("flex flex-col space-y-1", dialogue.type === 'self' ? "items-end" : "items-start")}>
                        <div 
                          className={cn(
                            "max-w-[11em] sm:max-w-[12em] px-4 py-2.5 font-medium transition-all active:scale-[0.98] relative group flex flex-col space-y-1 text-left shadow-sm",
                            dialogue.type === 'self' ? "bg-[#007AFF] text-white rounded-[20px] rounded-br-[4px]" : 
                            dialogue.type === 'member' ? "bg-white rounded-[20px] rounded-bl-[4px] border border-[#E9E9EB]" :
                            dialogue.type === 'staff' ? "bg-blue-50 text-blue-900 rounded-[20px] rounded-bl-[4px] border border-blue-100" :
                            "bg-gray-100 text-gray-500 italic rounded-[20px] rounded-bl-[4px]"
                          )}
                          style={{ 
                            fontSize: `${editingReview.fontSize || 14}px`,
                            ...(dialogue.type === 'member' && editingReview.memberColor ? { color: editingReview.memberColor } : {})
                          }}
                        >
                          {dialogue.photo && (
                            <img 
                            src={getProxiedImageUrl(dialogue.photo)} 
                            className="w-full max-w-[200px] rounded-xl object-cover cursor-zoom-in active:scale-95 transition-transform" 
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                            onClick={(e) => {
                              e.stopPropagation();
                              setZoomedPhoto(dialogue.photo!);
                            }}
                          />
                          )}
                          <span className="whitespace-pre-wrap break-words break-keep">{dialogue.content}</span>
                        </div>
                      </div>
                      {dialogue.type === 'self' && (
                        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border border-gray-100 bg-gray-100">
                          {profileImage ? (
                            <img 
                              src={getProxiedImageUrl(profileImage)} 
                              className="w-full h-full object-cover" 
                              referrerPolicy="no-referrer"
                              crossOrigin="anonymous"
                            />
                          ) : (
                            <User className="w-5 h-5 m-1.5 text-gray-400" />
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Dialogue Input */}
            {!(editingReview.category === 'concert' || editingReview.category === 'theater') && (
              <div className="relative">
                <AnimatePresence>
                  {!isDialogueInputVisible && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={() => setIsDialogueInputVisible(true)}
                      className="fixed bottom-24 right-6 w-14 h-14 bg-black text-white rounded-full shadow-2xl flex items-center justify-center z-30 hover:scale-110 transition-transform"
                    >
                      <PlusCircle className="w-7 h-7" />
                    </motion.button>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isDialogueInputVisible && (
                    <motion.div 
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ type: "spring", damping: 25, stiffness: 200 }}
                      className="fixed bottom-20 left-0 right-0 p-4 border-t border-gray-100 bg-white/95 backdrop-blur-md space-y-3 z-30 flex flex-col items-center"
                    >
                      <div className="w-full max-w-md space-y-3">
                        <div className="flex items-center justify-center relative w-full">
                          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-hide py-1 px-8">
                            {[
                              { type: 'self', label: t.dialogue_self, color: 'bg-black' },
                              { type: 'member', label: t.dialogue_member, color: 'bg-pink-500' },
                              { type: 'staff', label: t.dialogue_staff, color: 'bg-blue-500' },
                              { type: 'inner', label: t.dialogue_inner, color: 'bg-gray-400' }
                            ].map(item => (
                              <button
                                key={item.type}
                                onClick={() => setSelectedDialogueType(item.type as DialogueType)}
                                className={cn(
                                  "px-3 py-1.5 rounded-lg text-[10px] font-black whitespace-nowrap transition-all flex items-center space-x-1.5",
                                  selectedDialogueType === item.type 
                                    ? `${item.color} text-white shadow-md scale-105` 
                                    : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                )}
                              >
                                <div className={cn("w-1.5 h-1.5 rounded-full", selectedDialogueType === item.type ? "bg-white" : item.color)} />
                                <span>{item.label}</span>
                              </button>
                            ))}
                          </div>
                          <button 
                            onClick={() => setIsDialogueInputVisible(false)}
                            className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 bg-gray-100 text-gray-400 rounded-lg hover:bg-gray-200 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-col space-y-3">
                          {selectedDialogueType === 'member' && (
                            <div className="flex items-center space-x-2 overflow-x-auto scrollbar-hide py-1 border-b border-gray-100 w-full">
                              <div className="relative w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border-2 border-gray-200 shadow-sm flex items-center justify-center bg-gradient-to-tr from-pink-500 via-purple-500 to-blue-500">
                                <input
                                  type="color"
                                  value={editingReview.memberColor || '#FF3B5C'}
                                  onChange={(e) => setEditingReview({ ...editingReview, memberColor: e.target.value })}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                              </div>
                              <div className="w-px h-4 bg-gray-200 flex-shrink-0 mx-1" />
                              {['#FF3B5C', '#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#06B6D4', '#000000'].map(color => (
                                <button
                                  key={color}
                                  onClick={() => setEditingReview({ ...editingReview, memberColor: color })}
                                  className={cn(
                                    "w-6 h-6 rounded-full border-2 transition-all flex-shrink-0",
                                    editingReview.memberColor === color ? "border-black scale-110" : "border-transparent"
                                  )}
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                          )}
                          <div className="flex items-end space-x-2">
                            <div className="flex-1 relative flex flex-col space-y-2">
                              {dialoguePhoto && (
                                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200">
                                  <img src={dialoguePhoto} className="w-full h-full object-cover" />
                                  <button 
                                    onClick={() => setDialoguePhoto(null)}
                                    className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                              <div className="relative flex items-center">
                                <button
                                  onClick={() => dialoguePhotoInputRef.current?.click()}
                                  className="absolute left-2 p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                  <ImageIcon className="w-5 h-5" />
                                </button>
                                <input 
                                  type="file" 
                                  ref={dialoguePhotoInputRef} 
                                  className="hidden" 
                                  accept="image/*" 
                                  onChange={handleDialoguePhotoUpload} 
                                />
                                <textarea 
                                  ref={dialogueInputRef}
                                  autoFocus
                                  placeholder={language === 'kr' ? '대화를 입력하세요...' : language === 'jp' ? '会話を入力してください...' : 'Enter conversation...'}
                                  className="w-full bg-gray-100 rounded-2xl pl-10 pr-12 py-3.5 text-sm font-medium outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none overflow-y-auto max-h-[120px]"
                                  rows={1}
                                  value={dialogueInput}
                                  onChange={(e) => {
                                    setDialogueInput(e.target.value);
                                    e.target.style.height = 'auto';
                                    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault();
                                      handleAddDialogue();
                                    }
                                  }}
                                />
                                <button 
                                  onClick={handleAddDialogue}
                                  className="absolute right-2 bottom-2 p-2.5 bg-black text-white rounded-xl hover:bg-black/80 transition-all shadow-lg active:scale-95 flex items-center justify-center"
                                >
                                  <Send className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Member Selector for Photos */}
            <AnimatePresence>
              {showMemberSelector && (
                <div className="fixed inset-0 z-[100] flex items-end justify-center">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    onClick={() => setShowMemberSelector(false)}
                  />
                  <motion.div 
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    className="relative w-full max-w-md bg-white rounded-t-[2.5rem] p-8 space-y-6 max-h-[70vh] flex flex-col"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-black">{t.register_photo}</h3>
                      <button onClick={() => setShowMemberSelector(false)} className="p-2 bg-gray-100 rounded-full">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-4 pb-4">
                      {members.map(member => (
                        <button
                          key={member.id}
                          onClick={() => {
                            setEditingReview({ ...editingReview, memberId: member.id });
                            setShowMemberSelector(false);
                          }}
                          className={cn(
                            "flex flex-col items-center space-y-2 p-3 rounded-2xl transition-all",
                            editingReview.memberId === member.id ? "bg-black text-white scale-105" : "bg-gray-50"
                          )}
                        >
                          <img 
                            src={getProxiedImageUrl(member.profilePicUrl)} 
                            className="w-12 h-12 rounded-full object-cover object-top border-2 border-white"
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                          />
                          <span className="text-[10px] font-black truncate w-full text-center">{member.name[language]}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue Edit Drawer */}
      <AnimatePresence>
        {isEditDrawerOpen && editingDialogue && (
          <div className="fixed inset-0 z-[110] flex items-end justify-center">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setIsEditDrawerOpen(false)}
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white rounded-t-[2.5rem] p-8 space-y-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black">대화 수정</h3>
                <button 
                  onClick={handleDeleteDialogue}
                  className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-center space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                {[
                  { type: 'self', label: t.dialogue_self },
                  { type: 'member', label: t.dialogue_member },
                  { type: 'staff', label: t.dialogue_staff },
                  { type: 'inner', label: t.dialogue_inner }
                ].map(item => (
                  <button
                    key={item.type}
                    onClick={() => setEditDialogueType(item.type as DialogueType)}
                    className={cn(
                      "px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap transition-all",
                      editDialogueType === item.type ? "bg-black text-white scale-105" : "bg-gray-100 text-gray-400"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <div className="relative">
                  {editDialoguePhoto && (
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 mb-2">
                      <img src={editDialoguePhoto} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setEditDialoguePhoto(null)}
                        className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <textarea 
                    className="w-full h-32 bg-gray-50 rounded-2xl p-4 text-sm font-medium outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none"
                    value={editDialogueInput}
                    onChange={(e) => setEditDialogueInput(e.target.value)}
                    autoFocus
                  />
                  <div className="absolute bottom-3 left-3">
                    <button
                      onClick={() => editDialoguePhotoInputRef.current?.click()}
                      className="p-2 bg-white text-gray-500 rounded-lg shadow-sm border border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                    <input 
                      type="file" 
                      ref={editDialoguePhotoInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleEditDialoguePhotoUpload} 
                    />
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => setIsEditDrawerOpen(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-sm hover:bg-gray-200 transition-colors"
                  >
                    {t.cancel}
                  </button>
                  <button 
                    onClick={handleUpdateDialogue}
                    className="flex-1 py-4 bg-black text-white rounded-2xl font-black text-sm hover:bg-black/80 transition-colors"
                  >
                    {t.save}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Delete Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setDeleteConfirmId(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xs bg-white rounded-3xl shadow-2xl overflow-hidden p-8 text-center space-y-6"
            >
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black">{t.confirm_delete}</h3>
                <p className="text-sm text-gray-400 font-medium">{(t as any).delete_confirm_desc}</p>
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-xl font-black text-sm hover:bg-gray-200 transition-colors"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={() => {
                    deleteReview(deleteConfirmId);
                    setDeleteConfirmId(null);
                    if (view !== 'list') setView('list');
                    setToast({ 
                      message: language === 'kr' ? '후기가 휴지통으로 이동되었습니다.' : 
                               language === 'jp' ? 'レポがゴミ箱に移動されました。' : 
                               'Review moved to recycle bin.', 
                      type: 'info' 
                    });
                  }}
                  className="flex-1 py-3 bg-red-500 text-white rounded-xl font-black text-sm hover:bg-red-600 transition-colors"
                >
                  {t.delete}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Modal */}

      {/* Photo Zoom Modal */}
      <AnimatePresence>
        {zoomedPhoto && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
              onClick={() => setZoomedPhoto(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col items-center justify-center"
            >
              <button 
                onClick={() => setZoomedPhoto(null)}
                className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
              >
                <X className="w-8 h-8" />
              </button>
              <img 
                src={getProxiedImageUrl(zoomedPhoto)} 
                className="w-full h-full object-contain rounded-lg shadow-2xl"
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutorial Modal */}
      <AnimatePresence>
        {showTutorial && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={handleCloseTutorial}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh] mb-20"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-center bg-gray-50/50 relative">
                <h3 className="text-lg font-black tracking-tight">{t.review_tutorial_title}</h3>
                <button 
                  onClick={handleCloseTutorial}
                  className="absolute right-4 p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-8 text-sm">
                <div className="space-y-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0 font-black">1</div>
                    <div className="space-y-1">
                      <p className="font-black text-base">{(t as any).tutorial_step1_title}</p>
                      <p className="text-gray-500 font-medium leading-relaxed">{(t as any).tutorial_step1_desc}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0 font-black">2</div>
                    <div className="space-y-1">
                      <p className="font-black text-base">{(t as any).tutorial_step2_title}</p>
                      <p className="text-gray-500 font-medium leading-relaxed">{(t as any).tutorial_step2_desc}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0 font-black">3</div>
                    <div className="space-y-1">
                      <p className="font-black text-base">{(t as any).tutorial_step3_title}</p>
                      <p className="text-gray-500 font-medium leading-relaxed">{(t as any).tutorial_step3_desc}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0 font-black">4</div>
                    <div className="space-y-1">
                      <p className="font-black text-base">{(t as any).tutorial_step4_title}</p>
                      <p className="text-gray-500 font-medium leading-relaxed">{(t as any).tutorial_step4_desc}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0 font-black">5</div>
                    <div className="space-y-1">
                      <p className="font-black text-base">{(t as any).tutorial_step5_title}</p>
                      <p className="text-gray-500 font-medium leading-relaxed">{(t as any).tutorial_step5_desc}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Pro Tip</p>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    {(t as any).tutorial_pro_tip}
                  </p>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100">
                <button 
                  onClick={handleCloseTutorial}
                  className="w-full py-4 bg-black text-white rounded-2xl font-black hover:bg-black/80 transition-colors"
                >
                  {(t as any).tutorial_confirm}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
