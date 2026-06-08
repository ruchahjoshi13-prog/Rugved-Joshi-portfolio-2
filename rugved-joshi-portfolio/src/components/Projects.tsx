import { useState, useEffect } from 'react';
import { Image as ImageIcon, ExternalLink, Globe, Palette, Code, AlertCircle, Video, Sparkles, Upload, FileVideo, Maximize2, Minimize2, X, Download, RefreshCw, Trash2, Settings, Edit, Check } from 'lucide-react';
import ZoomableImage from './ZoomableImage';
import AdminPanel from './AdminPanel';
import ThreeDTiltCard from './ThreeDTiltCard';

import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, setDoc, onSnapshot, collection, deleteDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

const getFallbackVideoUrls = () => {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : base + '/';
  return [
    `${cleanBase}Rugved_Cola_bottle_arises_202606061400.mp4`,
    `${cleanBase}Rugved_Cola_bottle_arises_202606061400.mp4`.replace(/^\//, ''),
    'https://assets.mixkit.co/videos/preview/mixkit-animation-of-a-futuristic-urban-city-34354-large.mp4',
    '/Rugved_Cola_bottle_arises_202606061400.mp4'
  ];
};

function parseVideoSource(src: string): { type: 'embed' | 'raw'; url: string } {
  if (!src) {
    return { type: 'raw', url: '' };
  }
  
  const trimmed = src.trim();

  // YouTube / YouTube Shorts / YouTube Embed
  const ytReg = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/ ]{11})/;
  const ytMatch = trimmed.match(ytReg);
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      type: 'embed',
      url: `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1`
    };
  }

  // YouTube shorts specific backup format
  if (trimmed.includes('youtube.com/shorts/')) {
    const parts = trimmed.split('/shorts/');
    const idPart = parts[1] ? parts[1].split(/[?#&]/)[0] : '';
    if (idPart) {
      return {
        type: 'embed',
        url: `https://www.youtube.com/embed/${idPart}?autoplay=1&mute=1&loop=1&playlist=${idPart}&controls=1`
      };
    }
  }

  // Vimeo
  const vimeoReg = /vimeo\.com\/(?:video\/)?([0-9]+)/;
  const vimeoMatch = trimmed.match(vimeoReg);
  if (vimeoMatch && vimeoMatch[1]) {
    const videoId = vimeoMatch[1];
    return {
      type: 'embed',
      url: `https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1`
    };
  }

  // Google Drive (Auto Translate link to preview embed format)
  const driveReg = /\/file\/d\/([a-zA-Z0-9_-]+)/;
  const driveMatch = trimmed.match(driveReg);
  if (driveMatch && driveMatch[1]) {
    const fileId = driveMatch[1];
    return {
      type: 'embed',
      url: `https://drive.google.com/file/d/${fileId}/preview`
    };
  }

  // Otherwise treat as a raw direct stream file
  return {
    type: 'raw',
    url: trimmed
  };
}

const DB_NAME = 'PortfolioDB';
const STORE_NAME = 'assets';

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveAsset(key: string, blob: Blob): Promise<void> {
  return getDB().then(db => {
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(blob, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

function getAsset(key: string): Promise<Blob | null> {
  return getDB().then(db => {
    return new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  });
}

async function saveAssetGracefully(key: string, blob: Blob) {
  try {
    await saveAsset(key, blob);
  } catch (e) {
    console.warn('Failed to save to browser database:', e);
  }
}

// Highly efficient client-side image compression down under Firestore 1MB limits
function compressAndResizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Downscale image dimensions if exceeding 1000px length
        const MAX_DIM = 1000;
        if (width > height) {
          if (width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        
        // Export highly optimized and compressed image
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.72);
        resolve(compressedBase64);
      };
      img.onerror = () => reject(new Error('Image failed to parse'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Unable to read graphic file'));
    reader.readAsDataURL(file);
  });
}

interface ImageSlotData {
  src: string;
  title: string;
  subtitle: string;
}

const getPublicUrl = (filename: string) => {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : base + '/';
  return `${cleanBase}${filename.replace(/^\//, '')}`;
};

const DEFAULT_SLOTS: Record<number, ImageSlotData> = {
  1: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.30.56 PM.jpeg'),
    title: 'Fitzone Summer Sale Ad',
    subtitle: 'Dynamic high-energy fitness club sales promotion banner'
  },
  2: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.31.07 PM.jpeg'),
    title: 'Luxe & Co. Price List',
    subtitle: 'High-end elegant beauty salon service menu and prices list'
  },
  3: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.34.08 PM.jpeg'),
    title: 'Seema Bakers Gourmet Cake',
    subtitle: 'Gourmet handmade golden rose celebration cake ad design'
  },
  4: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.36.57 PM.jpeg'),
    title: 'ashhluxe Candlemakers Banner',
    subtitle: 'Minimalist botanical visual marketing set and scent candles catalog'
  },
  5: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.38.56 PM.jpeg'),
    title: 'MMA Collection Fashion Flyer',
    subtitle: 'Sophisticated floral bordered terracotta red clothing boutique flyer'
  },
  6: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.36.57 PM.jpeg'),
    title: 'ashhluxe Candlemakers Gallery',
    subtitle: 'Premium handcrafted decorative candles styling guide'
  },
  7: {
    src: getPublicUrl('WhatsApp Image 2026-06-07 at 3.31.07 PM.jpeg'),
    title: 'Luxe & Co. Services Display',
    subtitle: 'Salon pricing list and elegant wellness pampering options'
  }
};

export default function Projects() {
  const [videoIndex, setVideoIndex] = useState(0);
  const [videoSrc, setVideoSrc] = useState<string>(() => getFallbackVideoUrls()[0]);
  const [videoError, setVideoError] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  // Default design slots representation using fallback constant
  const [designSlots, setDesignSlots] = useState<Record<number, ImageSlotData>>(DEFAULT_SLOTS);

  const [websiteLinks, setWebsiteLinks] = useState<Record<number, { title: string; desc: string; url: string }>>({
    1: {
      title: 'Hospital Management Platform 🏥',
      desc: 'Sleek, fluid, and fully-responsive healthcare administration showcase.',
      url: 'https://hospital-website-3-lemon.vercel.app/'
    },
    2: {
      title: 'Demo Website Link 2',
      desc: 'Space reserved for premium business landing page or portfolio link.',
      url: ''
    }
  });

  const [editingWebsiteSlot, setEditingWebsiteSlot] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const [lightboxImage, setLightboxImage] = useState<ImageSlotData | null>(null);
  const [scrollMode, setScrollMode] = useState<boolean>(false);


  useEffect(() => {
    // 1. Initial local backup cache load for speed
    getAsset('featured_video').then(blob => {
      if (blob) {
        setVideoSrc(URL.createObjectURL(blob));
      }
    }).catch(() => {});

    [1, 2, 3, 4, 5, 6, 7].forEach(async (slotNum) => {
      try {
        const blob = await getAsset(`design_slot_${slotNum}`);
        if (blob) {
          const url = URL.createObjectURL(blob);
          const metaStr = localStorage.getItem(`design_slot_meta_${slotNum}`);
          const meta = metaStr ? JSON.parse(metaStr) : { title: `Upload Slot ${slotNum}`, subtitle: 'Local Cache Backup' };
          setDesignSlots(prev => ({
            ...prev,
            [slotNum]: { src: url, title: meta.title, subtitle: meta.subtitle }
          }));
        }
      } catch (e) {}
    });

    // 2. Real-time active connection to Firestore
    const unsubscribeSnapshot = onSnapshot(collection(db, 'portfolioAssets'), (snapshot) => {
      const cloudMap: Record<string, any> = {};
      snapshot.forEach((doc) => {
        cloudMap[doc.id] = doc.data();
      });

      // Override video with Cloud Firestore copy if present
      if (cloudMap['featured_video'] && cloudMap['featured_video'].src && typeof cloudMap['featured_video'].src === 'string' && cloudMap['featured_video'].src.trim() !== '') {
        setVideoSrc(cloudMap['featured_video'].src);
        setVideoError(false);
      } else {
        setVideoSrc(getFallbackVideoUrls()[0]);
        setVideoError(false);
      }

      // Override design slots with Cloud Firestore copies
      setDesignSlots(prev => {
        const nextSlots = { ...prev };
        for (let i = 1; i <= 7; i++) {
          const key = `design_slot_${i}`;
          if (cloudMap[key]) {
            nextSlots[i] = {
              src: cloudMap[key].src,
              title: cloudMap[key].title || `Custom Slot ${i}`,
              subtitle: cloudMap[key].subtitle || 'Cloud Saved Image'
            };
          } else {
            // Keep local cached Blob, default static slots, or delete empty slots
            if (nextSlots[i] && nextSlots[i].src.startsWith('blob:')) {
              // remains
            } else if (DEFAULT_SLOTS[i]) {
              nextSlots[i] = DEFAULT_SLOTS[i];
            } else {
              delete nextSlots[i];
            }
          }
        }
        return nextSlots;
      });
    }, (error) => {
      console.warn("Real-time portfolio sync bypassed (running on local configuration):", error);
    });

    const unsubscribeWebsites = onSnapshot(collection(db, 'portfolioWebsites'), (snapshot) => {
      const cloudMap: Record<string, any> = {};
      snapshot.forEach((doc) => {
        cloudMap[doc.id] = doc.data();
      });
      setWebsiteLinks(prev => {
        const nextLinks = { ...prev };
        for (let i = 1; i <= 2; i++) {
          const key = `link_slot_${i}`;
          if (cloudMap[key]) {
            nextLinks[i] = {
              title: cloudMap[key].title || prev[i].title,
              desc: cloudMap[key].desc || prev[i].desc,
              url: cloudMap[key].url !== undefined ? cloudMap[key].url : prev[i].url
            };
          }
        }
        return nextLinks;
      });
    }, (error) => {
      console.warn("Real-time website links sync bypassed:", error);
    });

    return () => {
      unsubscribeSnapshot();
      unsubscribeWebsites();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    if (lightboxImage) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setScrollMode(false);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxImage]);

  // Video operations triggers
  const handleVideoFileChange = async (file: File) => {
    if (file.size > 1.2 * 1024 * 1024) {
      alert(`The selected video is ${(file.size / (1024 * 1024)).toFixed(2)}MB, which exceeds the secure 1.2MB real-time cloud database document limit.\n\nRecommended: Upload your video on Google Drive, copy its sharing link, and use the 'Save Link' text field below to display it instantly without slowing down your site!`);
      return;
    }

    try {
      setIsSyncing(true);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        
        // Save to browser cache
        saveAssetGracefully('featured_video', file);
        
        // Save to cloud Firestore
        const assetRef = doc(db, 'portfolioAssets', 'featured_video');
        await setDoc(assetRef, {
          id: 'featured_video',
          type: 'video',
          src: base64,
          title: 'Featured Video',
          subtitle: file.name,
          updatedAt: new Date().toISOString(),
          updatedBy: auth.currentUser?.email || 'admin'
        });
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      handleFirestoreError(err, OperationType.WRITE, 'portfolioAssets/featured_video');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleVideoUrlSave = async (urlStr: string) => {
    try {
      setIsSyncing(true);
      let correctedUrl = urlStr.trim();
      
      // Auto-translate representative Drive direct share URLs
      if (correctedUrl.includes('drive.google.com')) {
        const match = correctedUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || correctedUrl.match(/id=([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
          correctedUrl = `https://drive.google.com/uc?export=download&id=${match[1]}`;
        }
      } else if (correctedUrl.includes('dropbox.com')) {
        correctedUrl = correctedUrl.replace('dl=0', 'raw=1').replace('dl=1', 'raw=1');
      }

      const assetRef = doc(db, 'portfolioAssets', 'featured_video');
      await setDoc(assetRef, {
        id: 'featured_video',
        type: 'video',
        src: correctedUrl,
        title: 'Featured Video',
        subtitle: 'Cloud Hosted URL Stream',
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (e) {
      console.error(e);
      handleFirestoreError(e, OperationType.WRITE, 'portfolioAssets/featured_video');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleImageUpload = async (slotNum: number, file: File) => {
    try {
      setIsSyncing(true);
      
      // Convert and compress to JPEG format safely under Firestore boundaries
      const base64 = await compressAndResizeImage(file);
      
      // Keep browser cache as redundant local store to load fast
      saveAssetGracefully(`design_slot_${slotNum}`, file);
      try {
        localStorage.setItem(`design_slot_meta_${slotNum}`, JSON.stringify({
          title: `Custom Upload Slot ${slotNum}`,
          subtitle: file.name
        }));
      } catch (e) {}

      // Write straight to cloud Firestore
      const assetRef = doc(db, 'portfolioAssets', `design_slot_${slotNum}`);
      await setDoc(assetRef, {
        id: `design_slot_${slotNum}`,
        type: 'image',
        src: base64,
        title: `Custom Slot ${slotNum}`,
        subtitle: file.name,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
    } catch (error) {
      console.error(error);
      handleFirestoreError(error, OperationType.WRITE, `portfolioAssets/design_slot_${slotNum}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleImageReset = async (slotNum: number) => {
    if (!confirm(`Are you sure you want to reset SlotId ${slotNum}?`)) return;

    try {
      setIsSyncing(true);
      
      // Remove from Firestore
      await deleteDoc(doc(db, 'portfolioAssets', `design_slot_${slotNum}`));
      
      // Clean local backups
      try {
        localStorage.removeItem(`design_slot_meta_${slotNum}`);
        const dbInstance = await getDB();
        const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(`design_slot_${slotNum}`);
      } catch (e) {}
    } catch (error) {
      console.error("Error resetting field in Firestore:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleVideoError = () => {
    const fallbacks = getFallbackVideoUrls();
    const nextIndex = videoIndex + 1;
    if (nextIndex < fallbacks.length) {
      setVideoIndex(nextIndex);
      setVideoSrc(fallbacks[nextIndex]);
    } else {
      setVideoError(true);
    }
  };

  const handleWebsiteSave = async (slotNum: number, title: string, desc: string, url: string) => {
    try {
      setIsSyncing(true);
      const docRef = doc(db, 'portfolioWebsites', `link_slot_${slotNum}`);
      await setDoc(docRef, {
        id: `link_slot_${slotNum}`,
        title,
        desc,
        url,
        updatedAt: new Date().toISOString()
      });
      setEditingWebsiteSlot(null);
    } catch (error) {
      console.error("Error saving website link configuration:", error);
      handleFirestoreError(error, OperationType.WRITE, `portfolioWebsites/link_slot_${slotNum}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <section id="projects" className="py-24 bg-[#070a13] relative overflow-hidden">
      {/* Admin Panel manager integration */}
      <AdminPanel onAdminChange={setIsAdminUser} isSyncing={isSyncing} />

      {/* Decorative blurry node */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="flex flex-col items-center text-center gap-2 mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-[#818cf8]">02 / Portfolio & Services</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-white">
            My Creative & Development Work
          </h2>
          <div className="h-1 w-20 bg-indigo-500 rounded mt-2" />
        </div>

        {/* 2 Main Sections */}
        <div className="space-y-24">
          
          {/* SECTION 1: Graphic Designing */}
          <div className="space-y-8">
            <div className="border-l-4 border-emerald-500 pl-4 space-y-2">
              <h3 className="text-2xl font-bold font-display text-white flex items-center gap-2">
                <Palette className="w-6 h-6 text-emerald-400" />
                Graphic Designing Services
              </h3>
              <p className="text-slate-400 text-sm sm:text-base max-w-3xl leading-relaxed">
                Transforming brand ideas into visually striking digital graphics. Specializing in high-engagement Thumbnails, product advertising, social media banners, customized restaurant menus, and pristine marketing creatives tailored to help small businesses stand out and thrive online.
              </p>
            </div>

            {/* Sub-grid of images & videos */}
            <div className="space-y-12">
              {/* Highlighted Motion Video Section */}
              <div className="space-y-4">
                <h4 className="text-xs font-mono uppercase tracking-widest text-slate-500 flex items-center gap-2">
                  <Video className="w-4 h-4 text-emerald-400" /> Featured Promotional & Marketing Video
                </h4>
                
                <div 
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    if (!isAdminUser) return;
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleVideoFileChange(file);
                  }}
                  className="group relative aspect-video w-full max-w-3xl mx-auto rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-emerald-500/30 transition-all duration-300 overflow-hidden shadow-2xl flex flex-col justify-between"
                >
                  {/* Subtle decorative glow */}
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  
                  {(() => {
                    const parsed = parseVideoSource(videoSrc);
                    if (parsed.type === 'embed') {
                      return (
                        <iframe
                          key={parsed.url}
                          src={parsed.url}
                          title="Featured Promotional Video"
                          className="w-full h-full object-contain relative z-10 mx-auto"
                          style={{ minHeight: '320px', width: '100%', aspectRatio: '16/9' }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                          allowFullScreen
                        />
                      );
                    }
                    
                    if (!parsed.url || videoError) {
                      return (
                        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4 bg-[#0a0f1d] relative z-20">
                          <div className="p-3.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-inner animate-pulse">
                            <FileVideo className="w-8 h-8" />
                          </div>
                          <div className="space-y-1 max-w-md">
                            <h5 className="font-bold text-white text-sm">Video Source Unloaded</h5>
                            <p className="text-[11px] text-slate-450 leading-relaxed font-sans">
                              {isAdminUser 
                                ? "Please use the admin handles below to select a local MP4 file or paste a working direct video stream link on the cloud!"
                                : "Click on the floating Lock icon at the bottom-right of your screen to log in and configure your own video showcase seamlessly."
                              }
                            </p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <video
                        key={parsed.url}
                        src={parsed.url}
                        controls
                        autoPlay
                        muted
                        loop
                        playsInline
                        onError={handleVideoError}
                        className="w-full h-full object-contain relative z-10"
                        style={{ minHeight: '320px', aspectRatio: '16/9' }}
                      >
                        Your browser does not support the video tag.
                      </video>
                    );
                  })()}

                  {/* Creative overlay bar */}
                  <div className="absolute bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur-sm px-4 py-3 border-t border-slate-900/80 flex flex-wrap items-center justify-between gap-3 z-20">
                    <div className="flex flex-col gap-0.5 text-left">
                      <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs font-mono text-emerald-300 font-bold tracking-wide">Rugved Cola Bottle Teaser</span>
                      </div>
                      <span className="text-[10px] text-slate-400">Custom 3D Product Simulation 🚀</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {isAdminUser && (
                        <label className="text-[9px] bg-indigo-600 hover:bg-indigo-500 hover:border-indigo-400 text-slate-100 px-2 py-1 rounded border border-indigo-500 font-mono cursor-pointer transition-all flex items-center gap-1.5 font-bold shadow-md shadow-indigo-600/10">
                          <Upload className="w-2.5 h-2.5 text-slate-100" />
                          <span>Swap File</span>
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleVideoFileChange(file);
                            }}
                          />
                        </label>
                      )}
                      
                      <span className="text-[9px] bg-[#064e3b]/40 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20 font-mono font-bold flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Commercial Ad
                      </span>
                    </div>
                  </div>
                </div>

                {/* Inline admin configurations dashboard panel */}
                {isAdminUser && (
                  <div className="max-w-3xl mx-auto bg-[#0a0e1a]/90 backdrop-blur-md rounded-2xl border border-indigo-550/30 p-4 space-y-3.5 shadow-2xl relative z-30 font-sans">
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                      <span className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-emerald-400" /> Video Settings Panel (Active Owner)
                      </span>
                      
                      <button
                        type="button"
                        onClick={async () => {
                          if(confirm("Reset Cloud Video back to the default files?")) {
                            try {
                              setIsSyncing(true);
                              await deleteDoc(doc(db, 'portfolioAssets', 'featured_video'));
                              try {
                                const dbInstance = await getDB();
                                const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
                                tx.objectStore(STORE_NAME).delete('featured_video');
                              } catch(e) {}
                            } catch(e) {
                              console.error(e);
                            } finally {
                              setIsSyncing(false);
                            }
                          }
                        }}
                        className="text-[10px] text-red-400 hover:text-red-300 font-mono bg-red-500/10 hover:bg-red-500/20 px-2 py-0.5 rounded border border-red-500/20 flex items-center gap-1 transition-all"
                      >
                        <Trash2 className="w-3" />
                        Reset Defaults
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">Option A: Paste Stream Link (Auto-Translates Google Drive)</label>
                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const url = formData.get('vidUrl') as string;
                            if (url) {
                              handleVideoUrlSave(url);
                              e.currentTarget.reset();
                            }
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            name="vidUrl"
                            placeholder="https://drive.google.com/file/d/... or raw mp4 stream link"
                            className="flex-grow bg-[#050811] border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 outline-none font-mono"
                          />
                          <button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-550 text-white font-bold text-xs px-3 py-2 rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center"
                          >
                            Save
                          </button>
                        </form>
                      </div>

                      <div className="space-y-1.5 flex flex-col justify-end">
                        <label className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">Option B: Drag-and-Drop or Upload Video File (&lt;1.2MB)</label>
                        <label className="flex items-center justify-center gap-2 border border-dashed border-slate-700 hover:border-emerald-500/50 bg-[#050811] hover:bg-[#070d1a] rounded-xl py-2 px-3 cursor-pointer select-none text-slate-400 hover:text-emerald-300 transition-all text-xs font-semibold h-[38px]">
                          <Upload className="w-4 h-4 text-emerald-400" />
                          <span>Upload Local Video Clip</span>
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleVideoFileChange(file);
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-2 text-center max-w-2xl mx-auto">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    - Marketing video and commercial ad
                  </p>
                  <p className="text-[11px] text-amber-500/90 font-medium tracking-wide">
                    * If video is not playing then any issue is occurring then please refresh the page
                  </p>
                  <p className="text-sm text-red-500 font-extrabold tracking-wide">
                    I can give such ads and marketing videos as per your requirements - also withsound
                  </p>
                </div>
              </div>

              {/* 8 Image Slots */}
              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-400" /> Design Portfolio Assets (7 Slots)
                </h4>
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {[1, 2, 3, 4, 5, 6, 7].map((slotNum) => {
                    const asset = designSlots[slotNum];
                    if (asset) {
                      return (
                        <ThreeDTiltCard
                          key={`img-slot-${slotNum}`}
                          className="rounded-xl overflow-hidden"
                          scale={1.03}
                          maxRotate={8}
                        >
                          <div
                            onClick={() => setLightboxImage(asset)}
                            className="group relative aspect-[9/16] w-full h-full rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/50 transition-all duration-300 overflow-hidden shadow-lg flex flex-col justify-end cursor-pointer"
                          >
                            <img
                              src={asset.src}
                              alt={asset.title}
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
                            />
                            
                            {/* Bottom info banner */}
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent p-3.5 z-10 select-none">
                              <div className="flex items-center justify-between gap-1.5 mb-1.5 pb-0.5">
                                <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                                  Slot {slotNum}
                                </span>
                                <span
                                  className="text-[9px] bg-emerald-650 hover:bg-emerald-550 text-white font-mono px-2 py-1 rounded border border-emerald-600 shadow-md flex items-center gap-1 transition-all font-bold active:scale-95"
                                >
                                  <Maximize2 className="w-2.5 h-2.5" /> Full View
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-white tracking-wide">{asset.title}</h5>
                              <p className="text-[9px] text-slate-400 font-sans truncate">{asset.subtitle}</p>
                            </div>
                            
                            {/* Admin-only Reset Button */}
                            {isAdminUser && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleImageReset(slotNum);
                                }}
                                className="absolute top-2 right-2 z-20 p-1.5 rounded-lg bg-[#b91c1c]/90 hover:bg-red-650 text-white shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 border border-red-500/20"
                                title="Reset Slot"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}

                            {/* Swap overlay - Gated for Admin only */}
                            {isAdminUser && (
                              <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                                <label 
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-[9px] bg-emerald-700 hover:bg-emerald-600 text-white font-mono px-2 py-1 rounded border border-emerald-600 cursor-pointer flex items-center gap-1 backdrop-blur-sm shadow-md transition-all font-bold"
                                >
                                  <Upload className="w-2.5 h-2.5 text-white" /> Swap
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      const file = e.target.files?.[0];
                                      if (file) handleImageUpload(slotNum, file);
                                    }}
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </ThreeDTiltCard>
                      );
                    }

                    return (
                      <ThreeDTiltCard
                        key={`img-slot-${slotNum}`}
                        className="rounded-xl overflow-hidden"
                        scale={1.02}
                        maxRotate={6}
                      >
                        <div
                          className={`group relative aspect-[9/16] w-full h-full rounded-xl bg-slate-950/40 border border-dashed hover:bg-slate-900/10 transition-all duration-300 flex flex-col items-center justify-center p-4 text-center ${
                            isAdminUser 
                              ? 'border-indigo-500/50 cursor-pointer hover:border-emerald-500/50' 
                              : 'border-slate-850 cursor-default'
                          }`}
                          onDragOver={(e) => {
                            if (isAdminUser) e.preventDefault();
                          }}
                          onDrop={(e) => {
                            if (!isAdminUser) return;
                            e.preventDefault();
                            const file = e.dataTransfer.files?.[0];
                            if (file) handleImageUpload(slotNum, file);
                          }}
                        >
                          <label className={`absolute inset-0 flex flex-col items-center justify-center p-4 ${isAdminUser ? 'cursor-pointer' : 'cursor-default'}`}>
                            <div className={`p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-500 transition-all duration-300 ${
                              isAdminUser ? 'group-hover:text-emerald-450 group-hover:scale-110' : ''
                            }`}>
                              <ImageIcon className="w-5 h-5" />
                            </div>
                            
                            <span className="mt-2 text-xs font-mono text-slate-400 font-semibold">Image Slot {slotNum}</span>
                            
                            <p className="mt-1 text-[9px] text-slate-500 leading-normal max-w-[120px] mx-auto">
                              {isAdminUser 
                                ? "Drag & drop or Click to load zoomable photo" 
                                : "Empty Design Portfolio Slot"
                              }
                            </p>

                            {isAdminUser && (
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleImageUpload(slotNum, file);
                                }}
                              />
                            )}
                          </label>
                        </div>
                      </ThreeDTiltCard>
                    );
                  })}

                  {/* 8th Slot Guidance Card */}
                  <ThreeDTiltCard
                    key="img-slot-8-guidance"
                    className="rounded-xl overflow-hidden"
                    scale={1.02}
                    maxRotate={6}
                  >
                    <div className="relative aspect-[9/16] w-full h-full rounded-xl bg-slate-900/30 border border-dashed border-slate-800/80 hover:bg-slate-900/50 hover:border-indigo-500/30 transition-all duration-300 flex flex-col items-center justify-center p-4 text-center">
                      <div className="p-3 rounded-full bg-slate-950/80 border border-slate-800 text-indigo-450 mb-3.5 shadow-inner">
                        <Sparkles className="w-5 h-5 animate-pulse" />
                      </div>
                      
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider mb-2.5">
                        Viewer Guide
                      </span>
                      
                      <p className="text-xs text-slate-300 leading-relaxed font-sans max-w-[170px] mx-auto">
                        If image is not fully seen in full view then please scroll up or down website as per portion of image you want to see.
                      </p>
                    </div>
                  </ThreeDTiltCard>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Website Development */}
          <div className="space-y-8">
            <div className="border-l-4 border-indigo-500 pl-4 space-y-2">
              <h3 className="text-2xl font-bold font-display text-white flex items-center gap-2">
                <Code className="w-6 h-6 text-indigo-400" />
                Website Development Services
              </h3>
              <p className="text-slate-400 text-sm sm:text-base max-w-3xl leading-relaxed">
                Building modern, elegant, fully responsive web presences customized for small business needs. Creating landing pages, digital portfolios, menu showcases, and fully operational promotional web platforms using clean code architectures and AI-assisted speed paths.
              </p>
            </div>

            {/* List of Dedicated Website Services */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl">
              {[
                { title: "Basic Business Websites 🏪", desc: "Full tailored platforms perfect for brick-and-mortar stores, cafes, and local small businesses." },
                { title: "Portfolio Websites 💼", desc: "Interactive digital showcases optimized for creators, freelancers, and independent professionals." },
                { title: "Landing Pages 📄", desc: "High-impact, conversion-focused single page designs designed to market specific products & services." },
                { title: "Mobile-Friendly Design 📱", desc: "Fluid and fully responsive layouts that perform flawlessly across all layouts, smartphones and tablets." },
                { title: "Clean & Professional Layouts ✨", desc: "Elegant interfaces emphasizing negative space, premium typography pairings, and structured readability." },
                { title: "Customization & Simple Edits 🛠️", desc: "Easy setup modification support, swift feature integrations, banner tweaks, and ongoing section updates." },
                { title: "Contact Forms & Setup 📩", desc: "Configured lead capture, dynamic spam-resistant emails, automated forms, and location map settings." },
                { title: "Menu & Service Display Pages 🍽️", desc: "Visually stunning media list layouts specifically tailored to food, dining, and service lists." },
                { title: "Product Showcase Websites 🛍️", desc: "Sleek catalogs showcasing individual products, detailed parameters, and descriptive photo reviews." },
                { title: "Fast & Affordable Creation 🚀", desc: "Turnkey delivery schedules tailored around tight launches, maximizing value with fast turnarounds." },
                { title: "AI-Assisted Website Building 🤖", desc: "Pristine and rapid coding pipelines powered by generative architectures for faster production times." },
                { title: "Beginner-Friendly Support 🤝", desc: "Comprehensive hand-off assistance and direct management guides to keep control completely in your hands." }
              ].map((service, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/85 hover:border-indigo-500/30 hover:bg-slate-900/90 transition-all duration-300 flex flex-col justify-between gap-1 group"
                >
                  <h4 className="text-[13px] font-semibold text-white tracking-wide group-hover:text-indigo-300 transition-colors">
                    {service.title}
                  </h4>
                  <p className="text-[11px] text-slate-450 leading-relaxed font-sans mt-0.5">
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Website Slot Space */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl items-center">
              {[1].map((linkNum) => {
                const linkData = websiteLinks[linkNum] || { title: `Demo Website Link ${linkNum}`, desc: 'Configure link parameters here.', url: '' };
                const isEditing = editingWebsiteSlot === linkNum;

                return (
                  <ThreeDTiltCard
                    key={`link-slot-${linkNum}`}
                    className="rounded-xl overflow-hidden min-h-[175px]"
                    scale={1.03}
                    maxRotate={6}
                  >
                    {isEditing ? (
                      <div className="p-6 h-full w-full rounded-xl bg-slate-900 border border-indigo-500/50 space-y-3 font-sans text-left">
                        <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">
                            Configure Website Link {linkNum}
                          </h4>
                        </div>
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            placeholder="Website Title"
                            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                          <textarea
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            placeholder="Brief description of the service..."
                            rows={2}
                            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                          />
                          <input
                            type="url"
                            value={editUrl}
                            onChange={(e) => setEditUrl(e.target.value)}
                            placeholder="https://hospital-website-3-lemon.vercel.app/"
                            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div className="flex gap-2 justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingWebsiteSlot(null)}
                            className="px-3 py-1 bg-slate-850 hover:bg-slate-800 text-slate-400 text-[10px] uppercase font-mono font-bold tracking-wider rounded transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWebsiteSave(linkNum, editTitle, editDesc, editUrl)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] uppercase font-mono font-bold tracking-wider rounded transition-all shadow-md shadow-indigo-950/20 cursor-pointer"
                          >
                            Save Link
                          </button>
                        </div>
                      </div>
                    ) : (
                      <a
                        href={linkData.url || undefined}
                        target={linkData.url ? "_blank" : undefined}
                        rel={linkData.url ? "noopener noreferrer" : undefined}
                        className={`group block p-6 h-full w-full rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all duration-300 relative overflow-hidden text-left ${linkData.url ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-bl-full pointer-events-none group-hover:bg-indigo-500/10 transition-colors" />
                        
                        {isAdminUser && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              setEditingWebsiteSlot(linkNum);
                              setEditTitle(linkData.title);
                              setEditDesc(linkData.desc);
                              setEditUrl(linkData.url);
                            }}
                            className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-850 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded-lg transition-colors cursor-pointer z-20"
                            title="Configure Website Link"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <div className="flex items-start gap-4 pr-6">
                          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-indigo-400 group-hover:scale-105 transition-transform duration-300">
                            <Globe className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                              {linkData.title}
                            </h4>
                            <p className="text-xs text-slate-500 select-all leading-relaxed font-sans">
                              {linkData.desc}
                            </p>
                            
                            <div className="pt-3 flex items-center gap-1.5 text-xs text-indigo-400 font-mono font-semibold">
                              <span>{linkData.url ? linkData.url.replace(/^https?:\/\/(www\.)?/, '') : 'Configure Live Website'}</span>
                              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                            </div>
                          </div>
                        </div>
                      </a>
                    )}
                  </ThreeDTiltCard>
                );
              })}

              <div className="p-6 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-left font-sans text-xs text-slate-300 relative overflow-hidden backdrop-blur-sm shadow-xl shadow-slate-950/20 min-h-[175px] flex items-center">
                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/10 rounded-bl-full pointer-events-none" />
                <div className="space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Important Client Note
                  </span>
                  <p className="font-bold leading-relaxed text-indigo-200/90 text-[13px]">
                    This is only demo website I add a admin panel for client and database to website and domain is on you if you want domain then extra charges are applicable for custom domain not big charges
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Note below: "Note: All are demo websites." */}
        <div className="mt-20 pt-8 border-t border-slate-900 max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-500 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <span>Note: All are demo websites.</span>
          </div>
        </div>

      </div>

      {/* Lightbox Modal for Full View in All Photos */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/98 backdrop-blur-xl p-4 md:p-8 animate-in fade-in duration-300 flex flex-col items-center">
          <div className="min-h-full w-full max-w-5xl flex flex-col justify-between items-center gap-4">
            
            {/* Top Control Bar */}
            <div className="w-full flex items-center justify-between pb-4 border-b border-slate-900 font-sans shrink-0">
              <div className="text-left">
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                  Full-View Mode
                </span>
                <h4 className="text-sm font-bold text-white tracking-wide mt-1">{lightboxImage.title}</h4>
                <p className="text-xs text-slate-400 truncate">{lightboxImage.subtitle}</p>
              </div>

              <div className="flex items-center gap-2">
                {/* Scroll vs Fit Mode Toggle */}
                <button
                  type="button"
                  onClick={() => setScrollMode(!scrollMode)}
                  className={`p-2 rounded-lg border transition-all flex items-center justify-center gap-1.5 text-xs font-mono font-semibold cursor-pointer ${
                    scrollMode 
                      ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-450 hover:text-indigo-400 hover:bg-indigo-500/20" 
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                  title={scrollMode ? "Switch to Fit Screen" : "Switch to Scroll Mode"}
                >
                  {scrollMode ? (
                    <>
                      <Minimize2 className="w-4 h-4 text-indigo-450" />
                      <span className="hidden sm:inline">Fit Screen</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4 text-emerald-400" />
                      <span className="hidden sm:inline">Scroll Mode</span>
                    </>
                  )}
                </button>

                <a
                  href={lightboxImage.src}
                  download={lightboxImage.title}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-slate-850 transition-all flex items-center gap-1.5 text-xs font-mono"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Save Image</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="p-2 rounded-lg bg-[#b91c1c]/10 text-red-400 hover:text-red-300 hover:bg-[#b91c1c]/20 border border-red-500/20 transition-all cursor-pointer flex items-center justify-center font-bold"
                  title="Close Full View (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Active Canvas Frame */}
            <div className={`w-full flex items-center justify-center relative ${scrollMode ? 'my-4 shrink-0' : 'flex-1 min-h-[50vh]'}`}>
              <ZoomableImage src={lightboxImage.src} alt={lightboxImage.title} isScrollMode={scrollMode} />
            </div>

            {/* Footer Interactive Advice */}
            <p className="text-[11px] text-slate-500 font-sans text-center shrink-0">
              Tip: You can {scrollMode ? "scroll the page up/down to check all details naturally or tap " : "click or tap anywhere "} on the image to zoom in, and <strong className="text-emerald-400">drag</strong> to check high-fidelity details. Press <strong className="text-slate-300 font-mono">ESC</strong> to exit.
            </p>
          </div>
        </div>
      )}

    </section>
  );
}
