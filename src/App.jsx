import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  increment,
  updateDoc,
  addDoc
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL
} from 'firebase/storage';
import {
  Play,
  Pause,
  Upload,
  Heart,
  Share2,
  Trophy,
  History,
  Video,
  Menu,
  X,
  ChevronDown,
  Sparkles
} from 'lucide-react';

/**
 * FIREBASE CONFIGURATION & INITIALIZATION
 * Note: In a real deployment, these keys would be environment variables.
 */
const firebaseConfig = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG || '{}');
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const appId = import.meta.env.VITE_APP_ID || 'bring-messi-back';

/**
 * MAIN COMPONENT
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home'); // home, vote, gallery
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // --- AUTHENTICATION ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        const initialAuthToken = import.meta.env.VITE_INITIAL_AUTH_TOKEN;
        if (initialAuthToken) {
          await signInWithCustomToken(auth, initialAuthToken);
        } else {
          console.log('🔐 Attempting anonymous sign-in...');
          await signInAnonymously(auth);
          console.log('✅ Anonymous sign-in successful');
        }
      } catch (error) {
        console.error("❌ Auth Error:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log('👤 Auth state changed:', currentUser ? `User ID: ${currentUser.uid}` : 'No user');
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // --- RENDER HELPERS ---
  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <HomeTab />;
      case 'vote': return <VoteTab user={user} />;
      case 'gallery': return <GalleryTab user={user} />;
      default: return <HomeTab />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-sky-400 selection:text-black overflow-x-hidden">
      {/* GLOBAL NAVIGATION */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo Area */}
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#43A1D5] to-[#A50044] flex items-center justify-center">
                <span className="font-bold text-white text-xs">MB</span>
              </div>
              <span className="font-bold text-xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-[#43A1D5] via-white to-[#D5B048]">
                BRING<span className="text-[#A50044]">MESSI</span>BACK
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <NavBtn label="Tribute" active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<History size={16} />} />
                <NavBtn label="The Petition" active={activeTab === 'vote'} onClick={() => setActiveTab('vote')} icon={<Heart size={16} />} />
                <NavBtn label="Fan Voices" active={activeTab === 'gallery'} onClick={() => setActiveTab('gallery')} icon={<Video size={16} />} />
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-slate-800 border-b border-white/10 animate-in slide-in-from-top duration-200">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <MobileNavBtn label="Tribute" active={activeTab === 'home'} onClick={() => { setActiveTab('home'); setIsMenuOpen(false); }} />
              <MobileNavBtn label="The Petition" active={activeTab === 'vote'} onClick={() => { setActiveTab('vote'); setIsMenuOpen(false); }} />
              <MobileNavBtn label="Fan Voices" active={activeTab === 'gallery'} onClick={() => { setActiveTab('gallery'); setIsMenuOpen(false); }} />
            </div>
          </div>
        )}
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="pt-16">
        {renderContent()}
      </main>

      {/* FOOTER */}
      <footer className="bg-[#004D98] border-t border-white/10 mt-20 py-12 relative overflow-hidden">
        {/* Abstract Jersey Stripes Background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="w-full h-full bg-[repeating-linear-gradient(90deg,#A50044,#A50044_50px,transparent_50px,transparent_100px)]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-2xl font-bold text-[#D5B048] mb-4">Visca el Barça & Vamos Argentina</h2>
          <p className="text-blue-200 text-sm max-w-md mx-auto">
            This is a fan-made initiative to celebrate the greatest of all time.
            Not officially affiliated with FC Barcelona or Lionel Messi.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <div className="w-3 h-3 rounded-full bg-[#43A1D5]"></div>
            <div className="w-3 h-3 rounded-full bg-white"></div>
            <div className="w-3 h-3 rounded-full bg-[#D5B048]"></div>
            <div className="w-3 h-3 rounded-full bg-[#A50044]"></div>
            <div className="w-3 h-3 rounded-full bg-[#004D98]"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- SUB-COMPONENTS ---

const NavBtn = ({ label, active, onClick, icon }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
      active
        ? 'text-[#D5B048] bg-white/10 shadow-[0_0_15px_rgba(213,176,72,0.3)]'
        : 'text-gray-300 hover:text-white hover:bg-white/5'
    }`}
  >
    {icon}
    {label}
  </button>
);

const MobileNavBtn = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`block w-full text-left px-3 py-4 rounded-md text-base font-bold ${
      active ? 'text-[#D5B048] bg-slate-900' : 'text-gray-300 hover:text-white hover:bg-slate-700'
    }`}
  >
    {label}
  </button>
);

/**
 * TAB 1: HERO & TRIBUTE
 */
const HomeTab = () => {
  const videoRef = useRef(null);

  const handleMouseEnter = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Unmute and play with audio on hover
    videoElement.muted = false;
    videoElement.play().catch(err => {
      console.log('Play with audio failed:', err);
    });
  };

  const handleMouseLeave = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Pause and mute when cursor leaves
    videoElement.pause();
    videoElement.muted = true;
    videoElement.currentTime = 0; // Reset to beginning
  };

  return (
    <div className="animate-in fade-in duration-700">
      {/* HERO SECTION */}
      <div className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Video/Image Placeholder */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#004D98] to-[#1a1a1a]">
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#A50044] via-transparent to-transparent blur-3xl"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-block mb-4 px-4 py-1 rounded-full bg-[#D5B048]/20 border border-[#D5B048]/50 text-[#D5B048] text-sm font-bold tracking-widest uppercase animate-pulse">
            The Last Dance
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 leading-none">
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 drop-shadow-lg">
              BRING HIM
            </span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#A50044] to-[#004D98] drop-shadow-[0_0_25px_rgba(165,0,68,0.6)]">
              HOME
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto font-light">
            672 Goals. 35 Trophies. One unfinished story.
            Join the movement to see the King return to Camp Nou.
          </p>
        </div>

        {/* Animated Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-gray-500">
          <ChevronDown size={32} />
        </div>
      </div>

      {/* STATS GRID */}
      <div className="py-20 bg-[#1a1a1a] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <StatCard value="672" label="Barça Goals" color="text-[#A50044]" delay={0} />
            <StatCard value="35" label="Barça Trophies" color="text-[#D5B048]" delay={100} />
            <StatCard value="778" label="Appearances" color="text-[#004D98]" delay={200} />
            <StatCard value="∞" label="Memories" color="text-white" delay={300} />
          </div>
        </div>
      </div>

      {/* AUTOPLAY VIDEO SECTION */}
      <div className="py-16 bg-slate-900 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4">
          <div className="w-full max-w-4xl mx-auto">
            <div
              className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-white/10 cursor-pointer"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                muted
                loop
                playsInline
                controls
              >
                <source src="/videos/messi-snippet.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </div>

      {/* NOSTALGIA SECTION: ANKARA MESSI */}
      <div className="py-24 bg-gradient-to-br from-slate-900 to-slate-800 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-left">
              <h2 className="text-4xl font-bold mb-6 text-[#D5B048] flex items-center gap-3">
                <Sparkles className="text-yellow-300" />
                April 18, 2007
              </h2>
              <div className="space-y-2 font-mono text-lg md:text-xl leading-relaxed text-gray-300 opacity-90 italic border-l-4 border-[#A50044] pl-6">
                <p>"Encara Messi, encara Messi, encara Messi..."</p>
                <p className="font-bold text-white">"Ankara Messi, Ankara Messi!"</p>
                <p>"Gol, gol, gol, gol, gol, gol!"</p>
                <p className="text-sm text-gray-500 mt-4 not-italic font-sans">
                  — Joaquim Maria Puyal calling the miracle against Getafe.
                </p>
              </div>
              <p className="mt-6 text-gray-400">
                A moment etched in history. The 19-year-old genius replicated Maradona's Goal of the Century. We aren't just asking for a player to return. We are asking for the soul of the club to return.
              </p>
            </div>

            <div className="flex-1 w-full">
              <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-white/10">
                <iframe
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/waETo-ZWCRw?si=mx1PRD5f6_Bw-1K_"
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ value, label, color, delay }) => (
  <div
    className="p-6 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors animate-in zoom-in-50 duration-500 fill-mode-backwards"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`text-5xl md:text-6xl font-black mb-2 ${color}`}>{value}</div>
    <div className="text-gray-400 text-sm uppercase tracking-wider font-medium">{label}</div>
  </div>
);


/**
 * TAB 2: VOTE / PETITION
 */
const VoteTab = ({ user }) => {
  const [voteCount, setVoteCount] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isVoting, setIsVoting] = useState(false);

  // Fetch global stats and user status
  useEffect(() => {
    if (!user) {
      console.log('⏳ Waiting for user authentication...');
      return;
    }

    console.log('🗳️ VoteTab: User authenticated, fetching vote data...');

    const fetchVoteData = async () => {
      // 1. Realtime Listener for Total Counts
      const statsRef = doc(collection(db, 'artifacts', appId, 'public', 'data', 'vote_stats'), 'total');
      console.log('📊 Listening to vote stats at:', `artifacts/${appId}/public/data/vote_stats/total`);

      const unsubscribe = onSnapshot(statsRef, (docSnap) => {
        if (docSnap.exists()) {
          console.log('✅ Vote count retrieved:', docSnap.data().count);
          setVoteCount(docSnap.data().count || 0);
        } else {
          console.log('📝 No vote stats found, initializing to 0...');
          setDoc(statsRef, { count: 0 }); // Start fresh from 0
        }
      }, (error) => {
        console.error('❌ Firestore error:', error);
      });

      // 2. Check if current user has voted
      const userVoteRef = doc(collection(db, 'artifacts', appId, 'public', 'data', 'votes'), user.uid);
      const userVoteSnap = await getDoc(userVoteRef);

      if (userVoteSnap.exists()) {
        console.log('🗳️ User has already voted');
        setHasVoted(true);
      } else {
        console.log('🆕 User has not voted yet');
      }
      setIsLoading(false);

      return () => unsubscribe();
    };

    fetchVoteData();
  }, [user]);

  const handleVote = async () => {
    if (!user || hasVoted || isVoting) return;
    setIsVoting(true);

    try {
      // Optimistic Update
      setHasVoted(true);

      // Update User Record
      await setDoc(doc(collection(db, 'artifacts', appId, 'public', 'data', 'votes'), user.uid), {
        timestamp: serverTimestamp(),
        method: 'tap',
        uid: user.uid
      });

      // Update Total Counter
      // Note: In a high traffic app, use distributed counters. For this demo, simple increment.
      const statsRef = doc(collection(db, 'artifacts', appId, 'public', 'data', 'vote_stats'), 'total');
      await updateDoc(statsRef, {
        count: increment(1)
      }).catch(async (err) => {
          // Fallback if doc doesn't exist yet
          await setDoc(statsRef, { count: 1 });
      });

    } catch (error) {
      console.error("Voting failed", error);
      setHasVoted(false); // Revert on failure
    } finally {
      setIsVoting(false);
    }
  };

  const shareMessage = "I just signed the petition to Bring Messi Back to Barcelona! 🔵🔴⚽ #MessiToBarca #BringMessiBack";
  const shareUrl = window.location.href;

  const handleShare = async () => {
    // Try native share first (works on mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Bring Messi Back',
          text: shareMessage,
          url: shareUrl,
        });
        return;
      } catch (err) {
        console.log('Share cancelled or failed');
      }
    }

    // Fallback to clipboard
    try {
      await navigator.clipboard.writeText(`${shareMessage} ${shareUrl}`);
      alert("Link copied! Share it with the world. 🔵🔴");
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const shareToTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank');
  };

  const goalTarget = 100000; // 100K signatures goal
  const progressPercent = Math.min((voteCount / goalTarget) * 100, 100);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background Ambient Light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#004D98] opacity-20 blur-[100px] rounded-full pointer-events-none"></div>

      {/* Confetti effect when voted */}
      {hasVoted && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
              }}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: ['#A50044', '#004D98', '#D5B048', '#43A1D5', '#fff'][Math.floor(Math.random() * 5)],
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 text-center max-w-2xl mx-auto animate-in slide-in-from-bottom-10 duration-700">
        <h2 className="text-3xl md:text-5xl font-bold mb-2">The Cules Have Spoken</h2>
        <p className="text-gray-400 mb-8">Tap the button to add your signature to the digital petition.</p>

        {/* Goal Progress Bar */}
        <div className="mb-8 px-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Progress to 100K signatures</span>
            <span className="text-[#D5B048] font-bold">{progressPercent.toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#A50044] to-[#D5B048] rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs mt-1 text-gray-500">
            <span>0</span>
            <span>50K</span>
            <span>100K 🏆</span>
          </div>
        </div>

        <div className="mb-12">
          <div className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#D5B048] to-[#8a6e18] drop-shadow-sm font-mono">
            {voteCount.toLocaleString()}
          </div>
          <div className="text-[#43A1D5] uppercase tracking-widest font-bold mt-2">Signatures Collected</div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleVote}
            disabled={hasVoted || isLoading}
            className={`group relative w-64 h-64 rounded-full flex items-center justify-center transition-all duration-500 ${
              hasVoted
                ? 'bg-green-500/20 cursor-default scale-95'
                : 'bg-gradient-to-br from-[#A50044] to-[#004D98] hover:scale-105 hover:shadow-[0_0_50px_rgba(165,0,68,0.5)] cursor-pointer active:scale-95'
            }`}
          >
             <div className="absolute inset-0 rounded-full border-4 border-white/10 group-hover:border-white/30 transition-colors"></div>

             <div className="flex flex-col items-center">
               {hasVoted ? (
                 <>
                   <Heart className="w-20 h-20 text-green-400 fill-green-400 mb-2 animate-bounce" />
                   <span className="text-green-400 font-bold text-xl">SIGNED</span>
                 </>
               ) : (
                 <>
                    <div className="w-20 h-20 mb-2">
                         {/* Custom Icon SVG for Shirt */}
                         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white w-full h-full">
                           <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z" />
                         </svg>
                    </div>
                    <span className="text-white font-bold text-xl">TAP TO SIGN</span>
                    <span className="text-xs text-blue-200 mt-1">One vote per fan</span>
                 </>
               )}
             </div>
          </button>
        </div>

        {hasVoted && (
          <div className="mt-12 animate-in fade-in duration-500">
            <p className="text-gray-400 mb-4">Don't stop here. Tell the world.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-full font-bold hover:bg-blue-50 transition-colors"
              >
                <Share2 size={20} />
                Share
              </button>
              <button
                onClick={shareToTwitter}
                className="flex items-center justify-center gap-2 bg-[#1DA1F2] text-white px-6 py-3 rounded-full font-bold hover:bg-[#1a8cd8] transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                Tweet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * TAB 3: GALLERY & UPLOAD
 */
const GalleryTab = ({ user }) => {
  const [uploading, setUploading] = useState(false);
  const [videos, setVideos] = useState([]);
  const fileInputRef = useRef(null);

  // Fetch Videos
  useEffect(() => {
    if (!user) return;

    const q = query(
        collection(db, 'artifacts', appId, 'public', 'data', 'fan_videos'),
        orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const vids = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVideos(vids);
    });

    return () => unsubscribe();
  }, [user]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validation
    if (!file.type.startsWith('video/')) {
      alert('Please select a video file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) { // 15MB limit approx for 30s
      alert('Video too large. Please keep it under 15MB (approx 30 seconds).');
      return;
    }

    setUploading(true);

    try {
      // 1. Upload File
      const storageRef = ref(storage, `artifacts/${appId}/public/data/videos/${user.uid}_${Date.now()}_${file.name}`);
      const uploadTask = await uploadBytesResumable(storageRef, file);
      const downloadURL = await getDownloadURL(uploadTask.ref);

      // 2. Save Metadata
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'fan_videos'), {
        url: downloadURL,
        timestamp: serverTimestamp(),
        userId: user.uid,
        likes: 0
      });

      alert("Message uploaded! Visca el Barça!");
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-20">
      {/* Header */}
      <div className="py-12 text-center">
        <h2 className="text-4xl font-bold mb-4">Messages to the King</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Upload a 30-second video message telling Messi why he needs to come home.
          Show your jersey, show your passion.
        </p>
      </div>

      {/* Upload Area */}
      <div className="mb-16 max-w-md mx-auto">
        <div
          onClick={() => fileInputRef.current.click()}
          className={`border-2 border-dashed border-[#43A1D5]/50 bg-[#43A1D5]/5 hover:bg-[#43A1D5]/10 rounded-2xl p-8 text-center cursor-pointer transition-all ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleUpload}
            accept="video/*"
            className="hidden"
          />
          <div className="w-16 h-16 bg-[#43A1D5]/20 rounded-full flex items-center justify-center mx-auto mb-4">
            {uploading ? (
               <div className="w-8 h-8 border-2 border-[#43A1D5] border-t-transparent rounded-full animate-spin"></div>
            ) : (
               <Upload className="text-[#43A1D5]" />
            )}
          </div>
          <h3 className="font-bold text-white text-lg mb-1">
            {uploading ? "Uploading Tribute..." : "Upload Video Message"}
          </h3>
          <p className="text-sm text-gray-400">Max 30 seconds • MP4, WebM</p>
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {videos.map((video) => (
          <div key={video.id} className="group relative aspect-[9/16] bg-black rounded-xl overflow-hidden border border-white/10 shadow-lg">
            <video
              src={video.url}
              className="w-full h-full object-cover"
              controls
              preload="metadata"
            />
            <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span className="text-xs font-bold text-[#D5B048] uppercase tracking-wider">Fan Tribute</span>
            </div>
          </div>
        ))}

        {/* Placeholder items if empty */}
        {videos.length === 0 && !uploading && (
           <div className="col-span-full text-center py-20 opacity-50">
             <Video className="mx-auto w-16 h-16 mb-4 text-gray-600" />
             <p>No tributes yet. Be the first.</p>
           </div>
        )}
      </div>
    </div>
  );
};
