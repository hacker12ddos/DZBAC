import { useState, useEffect, memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { Analytics } from '@vercel/analytics/react';

// Set up PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
import { 
  Menu, X, Lock, PlayCircle, BookOpen, Globe2, Languages, 
  Scroll, BookMarked, BrainCircuit, FileText, ChevronLeft, ChevronRight,
  GraduationCap, Sparkles, Clock, Target, CheckCircle2
} from 'lucide-react';
import { contentData } from './contentData';

const PASSWORDS = ["BAC2026", "BAC2026-LANG-001", "BAC2026-LANG-002", "BAC2026-LANG-003"];

const SUBJECTS = [
  { id: 'home', title: 'الرئيسية', icon: BookOpen, color: 'blue' },
  { id: 'vault', title: 'الخزنة (PDFs)', icon: Lock, color: 'slate' },
  { id: 'exams', title: 'نماذج وحلول', icon: FileText, color: 'indigo' },
  { id: 'arabic', title: 'اللغة العربية', icon: Scroll, color: 'emerald' },
  { id: 'french', title: 'اللغة الفرنسية', icon: Globe2, color: 'cyan' },
  { id: 'english', title: 'اللغة الإنجليزية', icon: Languages, color: 'violet' },
  { id: 'islamic', title: 'الشريعة الإسلامية', icon: BookMarked, color: 'amber' },
  { id: 'history', title: 'التاريخ والجغرافيا', icon: Globe2, color: 'orange' },
  { id: 'philosophy', title: 'الفلسفة', icon: BrainCircuit, color: 'rose' },
];

// Memoized Markdown Component for Peak Performance
const MemoizedMarkdown = memo(({ content, activeSubject, isLoading }: { content: string, activeSubject: string, isLoading: boolean }) => {
  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 bg-slate-100 rounded-2xl w-3/4 mb-12" />
        <div className="space-y-4">
          <div className="h-4 bg-slate-100 rounded-full w-full" />
          <div className="h-4 bg-slate-100 rounded-full w-5/6" />
          <div className="h-4 bg-slate-100 rounded-full w-4/5" />
        </div>
        <div className="h-48 bg-slate-50 rounded-[32px] w-full mt-12" />
        <div className="space-y-4 pt-8">
          <div className="h-4 bg-slate-100 rounded-full w-full" />
          <div className="h-4 bg-slate-100 rounded-full w-3/4" />
        </div>
      </div>
    );
  }

  return (
    <ReactMarkdown
      components={{
        h1: ({...props}) => (
          <div className="mb-12 relative select-none">
            <h1 className="text-4xl lg:text-5xl font-[900] text-slate-900 leading-tight tracking-tight mb-4" {...props} />
            <div className="w-24 h-2 bg-blue-600 rounded-full" />
          </div>
        ),
        h2: ({...props}) => (
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-16 mb-8 flex items-center gap-4 bg-slate-50/50 p-6 rounded-[24px] border border-slate-100 shadow-sm border-r-4 border-r-blue-600" {...props} />
        ),
        h3: ({...props}) => (
          <h3 className="text-xl lg:text-2xl font-black text-slate-800 mt-12 mb-6 flex items-center gap-2 border-b-2 border-slate-200 pb-2" {...props} />
        ),
        p: ({...props}) => <p className="text-slate-700 leading-[1.8] mb-8 text-lg lg:text-xl font-medium text-justify" style={{ textJustify: 'inter-word' }} {...props} />,
        ul: ({...props}) => <ul className="flex flex-col gap-4 mb-12 list-none p-0" {...props} />,
        ol: ({...props}) => <ol className="flex flex-col gap-6 mb-12 list-decimal pr-8" {...props} />,
        li: ({children, ...props}) => {
          const isOrdered = ((props as any).node?.parent as any)?.tagName === 'ol';
          if (isOrdered) return (
            <li className="text-slate-800 font-bold text-xl marker:text-slate-900 marker:font-black pr-2 pb-2 border-b border-slate-50 leading-relaxed" {...props}>
              {children}
            </li>
          );
          
          return (
            <li className="bg-white p-6 rounded-2xl border border-slate-100 text-slate-800 flex items-start gap-4 shadow-sm hover:shadow-md hover:border-blue-400 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-1 h-full bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="mt-1.5 p-1.5 bg-slate-50 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                <CheckCircle2 size={18} className="shrink-0" />
              </div>
              <div className="flex-1 font-bold text-lg lg:text-xl leading-relaxed">{children}</div>
            </li>
          );
        },
        strong: ({...props}) => <strong className="font-black text-slate-900 border-b-2 border-blue-200 px-0.5 mx-0.5" {...props} />,
        blockquote: ({...props}) => (
          <div className="my-12 p-8 bg-slate-50 rounded-[2rem] text-slate-900 shadow-sm relative overflow-hidden group border-r-8 border-slate-900">
            <Sparkles className="absolute top-6 left-6 rotate-12 opacity-10 group-hover:scale-125 transition-all duration-700" size={56} />
            <blockquote className="relative z-10 italic font-bold text-xl lg:text-2xl leading-relaxed text-slate-800 text-center" {...props} />
          </div>
        ),
        table: ({...props}) => (
          <div className="my-12 overflow-x-auto rounded-[2rem] border-2 border-slate-100 shadow-2xl bg-white p-1">
            <table className="w-full text-base lg:text-lg text-right border-collapse overflow-hidden rounded-[1.8rem]" {...props} />
          </div>
        ),
        thead: ({...props}) => <thead className="bg-slate-900 text-white" {...props} />,
        th: ({...props}) => <th className="px-8 py-6 font-black text-xl border-x border-white/5" {...props} />,
        td: ({...props}) => <td className="px-8 py-6 border border-slate-50 text-slate-800 font-bold hover:bg-slate-50 transition-colors" {...props} />,
        hr: () => (
          <div className="my-24 flex items-center justify-center gap-4">
            <div className="h-px flex-1 bg-slate-100" />
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <div className="w-2 h-2 rounded-full bg-blue-300" />
            <div className="w-2 h-2 rounded-full bg-blue-100" />
            <div className="h-px flex-1 bg-slate-100" />
          </div>
        ),
        code: ({...props}) => <code className="bg-slate-100 px-2 py-1 rounded-md text-blue-600 font-mono text-sm font-black" {...props} />
      }}
    >
      {content || "لا يوجد محتوى حاليا."}
    </ReactMarkdown>
  );
}, (prev, next) => prev.content === next.content && prev.isLoading === next.isLoading);

export default function App() {
  const [isLocked, setIsLocked] = useState(true);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [activeSubject, setActiveSubject] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [isBlurred, setIsBlurred] = useState(false);
  const [sessionId] = useState(() => Math.random().toString(36).substring(7));
  const [userMetadata] = useState(() => ({
    id: "DZ-2026-" + Math.floor(Math.random() * 9000 + 1000),
    email: "gamerdzbba7@gmail.com",
    ip: "105.101.X.X (ALGERIA)"
  }));

  const [isLoading, setIsLoading] = useState(false);
  const [viewingPdf, setViewingPdf] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 800);

  useEffect(() => {
    if (viewingPdf) {
      setPageNumber(1);
      setNumPages(null);
    }
  }, [viewingPdf]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
  };

  const jumpToPage = (n: number) => {
    const page = Math.max(1, Math.min(n, numPages || 1));
    setPageNumber(page);
  };

  useEffect(() => {
    const handleKeyNav = (e: KeyboardEvent) => {
      if (!viewingPdf) return;
      if (e.key === 'ArrowRight') {
        setPageNumber(prev => Math.min(prev + 1, numPages || 1));
      } else if (e.key === 'ArrowLeft') {
        setPageNumber(prev => Math.max(prev - 1, 1));
      } else if (e.key === 'Escape') {
        setViewingPdf(null);
      }
    };
    window.addEventListener('keydown', handleKeyNav);
    return () => window.removeEventListener('keydown', handleKeyNav);
  }, [viewingPdf, numPages]);

  const VAULT_PDFS = [
    { 
      name: "ملخص الشريعة الإسلامية - الدليل البصري.pdf", 
      subject: "islamic",
      title: "الهندسة البنائية للتشريع",
      desc: "الدليل البصري الشامل لبرنامج العلوم الإسلامية"
    },
    { 
      name: "الأدب العربي - الهندسة العكسية.pdf", 
      subject: "arabic",
      title: "الهندسة العكسية في الأدب",
      desc: "ملخص استراتيجي مبني على إحصائيات البكالوريا"
    },
    { 
      name: "التاريخ والجغرافيا - ملف القيادة.pdf", 
      subject: "history",
      title: "ملف القيادة الاستراتيجية",
      desc: "منهجية الأستاذ بورنان للتحكم الكامل في الذاكرة"
    },
    { 
      name: "التاريخ والجغرافيا - البوصلة.pdf", 
      subject: "history",
      title: "البوصلة الاستراتيجية",
      desc: "تفكيك منهج بكالوريا 2026 عبر الخرائط الذهنية"
    },
    { 
      name: "Français - Le Carnet de Bord.pdf", 
      subject: "french",
      title: "Le Carnet de Bord Stratégique",
      desc: "Cartographie complète du programme de Français"
    },
  ];

  useEffect(() => {
    // TIER 4: Balanced Debugger Shield
    let trapCount = 0;
    const trap = setInterval(() => {
      // Balanced check: don't freeze the main thread, but disrupt inspectors
      if (typeof window.screenY === 'undefined' || window.outerHeight - window.innerHeight > 160) {
        (function () {}.constructor("debugger")());
        trapCount++;
      }
      
      // Secondary trap
      if (trapCount % 5 === 0) {
        try {
          (function a(i: any) {
            if (i % 20 === 0) {
              (function () {}.constructor("debugger")());
            }
            if (i < 10) a(++i);
          })(0);
        } catch (e) {}
      }
    }, 1000);

    console.log("%cSTOP! 🛡️", "color: red; font-size: 50px; font-weight: bold;");
    console.log("%cThis is a secure environment (ScholarStudio DZ). Unauthorized inspection detected.", "font-size: 18px; color: #333;");

    // TIER 3: Session Monitor
    localStorage.setItem('active_session', sessionId);
    const sessionCheck = setInterval(() => {
      if (localStorage.getItem('active_session') !== sessionId) {
        setIsLocked(true);
      }
    }, 3000);

    // TIER 2: Visibility Blur
    const handleVisibility = () => {
      setIsBlurred(document.hidden);
    };

    // TIER 1: Reinforced Keyboard Shield
    const handleKeydown = (e: KeyboardEvent) => {
      // Block common scrapers
      const isCmd = e.ctrlKey || e.metaKey;
      if (e.key === 'PrintScreen') {
        navigator.clipboard.writeText("Nice try! Content is protected.");
        e.preventDefault();
      }
      if (isCmd && ['c', 'v', 'p', 's', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
      if (e.key === 'F12' || (isCmd && e.shiftKey && e.key === 'I') || (isCmd && e.shiftKey && e.key === 'J')) {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('visibilitychange', handleVisibility);
    
    // Optimized Timer
    const calculateTimeLeft = () => {
      // BAC 2026 starts June 7th at 08:00 AM Algeria Time (UTC+1)
      const bacDate = new Date('2026-06-07T07:00:00Z').getTime();
      const diff = bacDate - Date.now();
      
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / 86400000),
          hours: Math.floor((diff % 86400000) / 3600000),
          mins: Math.floor((diff % 3600000) / 60000),
          secs: Math.floor((diff % 60000) / 1000)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
      }
    };

    calculateTimeLeft(); // Initial call
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => {
      clearInterval(timer);
      clearInterval(trap);
      clearInterval(sessionCheck);
      window.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [sessionId]);

  const filteredSubjects = useMemo(() => 
    SUBJECTS.filter(s => 
      s.title.includes(searchQuery) || 
      s.id.includes(searchQuery)
    ), [searchQuery]
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      
      const element = document.getElementById('content-area');
      if (element) {
        const totalHeight = element.scrollHeight - element.clientHeight;
        const windowScrollTop = element.scrollTop;
        if (totalHeight > 0) {
          setScrollProgress((windowScrollTop / totalHeight) * 100);
        }
      }
    };
    
    // Using capturing to handle the overflow container scroll
    const contentArea = document.getElementById('content-area');
    contentArea?.addEventListener('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll);
    return () => {
      contentArea?.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeSubject]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (PASSWORDS.includes(passwordInput.trim())) {
      setIsLocked(false);
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const selectSubject = (id: string) => {
    if (id === activeSubject) return;
    
    setIsLoading(true);
    setActiveSubject(id);
    setSidebarOpen(false);
    
    // Simulate loading for stability feel
    setTimeout(() => {
      setIsLoading(false);
    }, 400);

    // Smooth scroll to top of content area on subject change
    const contentArea = document.getElementById('content-area');
    if (contentArea) {
      contentArea.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4 selection:bg-blue-100" dir="rtl">
        <div className="absolute inset-0 overflow-hidden -z-10">
          <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-3xl opacity-60 animate-pulse" />
          <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-3xl opacity-60 animate-pulse delay-700" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 max-w-md w-full text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <GraduationCap size={120} />
          </div>

          <div className="w-20 h-20 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-blue-200 rotate-3 transform transition-transform hover:rotate-0">
            <Lock size={36} />
          </div>
          
          <h1 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">منصة باك 2026</h1>
          <p className="text-slate-500 mb-10 text-lg">أدخل كود الوصول للمتابعة</p>
          
          <form onSubmit={handleLogin} className="space-y-6 relative">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1 justify-end">
                <span>كود المرور الخاص بك</span>
                <Sparkles size={14} className="text-blue-500" />
              </label>
              <input
                type="text"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setLoginError(false);
                }}
                placeholder="BAC2026-XXXX-XXX"
                className={`
                  w-full px-5 py-4 rounded-2xl border-2 transition-all outline-none text-left font-mono text-lg
                  ${loginError ? 'border-red-100 bg-red-50 text-red-600 placeholder:text-red-300' : 'border-slate-100 focus:border-blue-500 focus:bg-white bg-slate-50'}
                `}
                dir="ltr"
              />
            </div>
            
            <AnimatePresence>
              {loginError && (
                <motion.p 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-red-500 text-sm font-semibold flex items-center gap-2 justify-center"
                >
                  <X size={16} /> كود المرور غير صحيح
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-black text-white font-bold py-5 px-6 rounded-2xl transition-all active:scale-95 shadow-lg shadow-slate-200 flex items-center justify-center gap-3 text-lg group"
            >
              <span>دخول للمنصة</span>
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </button>
          </form>
          
          <div className="mt-10 pt-8 border-t border-slate-50 flex items-center justify-center gap-6 text-slate-400">
            <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider">
              <CheckCircle2 size={14} /> أصلي 100%
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider">
              <Clock size={14} /> تحديث يومي
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex font-sans transition-all duration-700 select-none ${isBlurred ? 'blur-2xl grayscale' : 'bg-[#fafafa]'}`} dir="rtl">
      {/* TIER 2: Forensic Watermarking */}
      <div className="watermark-container">
        {Array.from({ length: 40 }).map((_, i) => (
          <div 
            key={i} 
            className="watermark-text"
            style={{ 
              top: `${Math.random() * 100}%`, 
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`
            }}
          >
            {userMetadata.email} • {userMetadata.id} • {userMetadata.ip}
          </div>
        ))}
      </div>

      {isBlurred && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/10 backdrop-blur-3xl">
          <div className="text-center p-12 bg-white rounded-[40px] shadow-2xl border border-slate-100 max-w-lg mx-4">
            <div className="w-24 h-24 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
              <Lock size={48} />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-4">كشف محاولة تسجيل الشاشة</h2>
            <p className="text-slate-500 font-bold leading-relaxed">تم تعتيم المحتوى لحمايته. المعلومات الخاصة بك (الإيميل وIP) مدمجة في المحتوى وقد يؤدي تسريب اللقطات إلى غلق الحساب نهائياً.</p>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 right-0 z-50 w-80 bg-white border-l border-slate-200 
        transform transition-all duration-500 ease-out flex flex-col shadow-2xl lg:shadow-none
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
        ${focusMode ? 'lg:w-0 lg:opacity-0 lg:pointer-events-none' : ''}
      `}>
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
              <GraduationCap size={22} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 leading-none mb-1">باك 2026</h2>
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">لغات أجنبية</span>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
          <div className="space-y-4">
            <div className="px-2">
              <div className="relative">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث عن مادة..." 
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-right"
                  dir="rtl"
                />
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 px-4 mb-3 uppercase tracking-[0.2em]">الأقسام</p>
              <nav className="space-y-1.5">
                {filteredSubjects.map((subject) => {
                const Icon = subject.icon;
                const isActive = activeSubject === subject.id;
                return (
                  <motion.button
                    key={subject.id}
                    onClick={() => selectSubject(subject.id)}
                    whileHover={{ x: -4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative
                      ${isActive 
                        ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                    `}
                  >
                    <div className={`
                      p-2 rounded-xl transition-all duration-300
                      ${isActive ? 'bg-white/20' : 'bg-transparent group-hover:bg-white'}
                    `}>
                      <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'} />
                    </div>
                    <span className={`text-sm font-bold tracking-tight ${isActive ? '' : 'font-medium'}`}>
                      {subject.title}
                    </span>
                    {isActive && (
                      <motion.div 
                        layoutId="activeGlow"
                        className="absolute inset-0 bg-gradient-to-l from-white/10 to-transparent rounded-2xl pointer-events-none"
                      />
                    )}
                  </motion.button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      <div className="p-6 mt-auto">
          <p className="text-[10px] text-slate-400 text-center font-bold">ScholarStudio DZ © جميع الحقوق محفوظة</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className={`
          h-20 border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center px-6 lg:px-12 transition-all
          ${scrolled ? 'shadow-sm h-16' : ''}
          ${focusMode ? 'lg:h-12 lg:border-transparent lg:bg-transparent' : ''}
        `}>
          <button
            onClick={() => setSidebarOpen(true)}
            className={`p-2 -mr-2 text-slate-500 hover:bg-slate-50 rounded-xl lg:hidden ${focusMode ? 'hidden' : ''}`}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex-1 px-4 flex items-center gap-4">
            <h1 className="text-slate-900 font-extrabold truncate text-lg">
              {SUBJECTS.find(s => s.id === activeSubject)?.title}
            </h1>
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-red-50 border border-red-100 rounded-lg">
              <Clock size={14} className="text-red-500 animate-pulse" />
              <span className="text-xs font-black text-red-600">
                Remaining: {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.mins).padStart(2, '0')}m {String(timeLeft.secs).padStart(2, '0')}s
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeSubject !== 'home' && (
              <button 
                onClick={() => setFocusMode(!focusMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${focusMode ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                <Sparkles size={16} />
                <span className="hidden sm:inline">{focusMode ? 'الوضع العادي' : 'وضع التركيز'}</span>
              </button>
            )}
            {!focusMode && (
              <span className="hidden sm:flex p-2 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-tighter items-center gap-1">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> متصل الآن
              </span>
            )}
          </div>
          
          {focusMode && activeSubject !== 'home' && (
            <div className="absolute bottom-0 left-0 h-1 bg-blue-100 w-full overflow-hidden">
              <motion.div 
                className="h-full bg-blue-600"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>
          )}
        </header>

        {/* Content Area */}
        <div 
          id="content-area"
          className={`flex-1 overflow-y-auto transition-all duration-500 ${focusMode ? 'bg-white' : 'bg-[#fafafa]'}`}
        >
          <div className={`p-4 lg:p-12 space-y-12 transition-all duration-500 ${focusMode ? 'max-w-3xl mx-auto' : 'max-w-4xl mx-auto'}`}>
            {activeSubject === 'home' ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12 lg:py-24"
              >
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-red-50 text-red-700 font-black mb-8 text-[11px] uppercase tracking-widest shadow-sm"
                >
                  <Sparkles size={14} /> مراجعة نهائية - لغات أجنبية
                </motion.div>
                
                <h1 className="text-4xl lg:text-7xl font-[900] text-slate-900 mb-8 leading-[1.1] tracking-tighter">
                  BAC 2026 Countdown: <br className="hidden lg:block"/>
                  <span className="text-blue-600">
                    {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.mins).padStart(2, '0')}m {String(timeLeft.secs).padStart(2, '0')}s
                  </span>
                </h1>
                
                <p className="text-lg lg:text-2xl text-slate-500 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
                  منصة المراجعة النهائية لدفعة 2026 - جميع الدروس والملخصات المقترحة في مكان واحد.
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => selectSubject('arabic')}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-black py-5 px-10 rounded-3xl shadow-2xl shadow-blue-200 transition-all flex items-center justify-center gap-3 text-lg"
                  >
                    <PlayCircle size={24} />
                    <span>ابدأ المراجعة الآن</span>
                  </motion.button>
                </div>

                <div className="mt-20 text-right">
                  <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3 justify-end">
                    <span>مواد المراجعة المقترحة</span>
                    <Sparkles className="text-blue-600" />
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SUBJECTS.filter(s => s.id !== 'home' && s.id !== 'exams' && s.id !== 'vault').map((item, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => selectSubject(item.id)}
                        className="bg-white border border-slate-100 p-8 rounded-[2rem] hover:bg-slate-50 transition-all group cursor-pointer hover:border-blue-600 shadow-sm"
                      >
                        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                          <item.icon size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed mb-6">دروس وملخصات شاملة ومقترحات حصرية لـ 2026.</p>
                        <div className="h-1 w-12 bg-blue-600 rounded-full group-hover:w-full transition-all duration-500"></div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-20 text-right">
                  <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3 justify-end">
                    <span>نصائح للتركيز أثناء الدراسة</span>
                    <Sparkles className="text-blue-600" />
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { title: "قاعدة 50/10", desc: "ادرس لمدة 50 دقيقة ثم خذ استراحة لمدة 10 دقائق." },
                      { title: "تنظيم البيئة", desc: "خصص مكاناً هادئاً ومرتباً للدراسة." },
                      { title: "كتابة الأهداف", desc: "حدد ما تريد إنجازه قبل البدء." },
                      { title: "المراجعة النشطة", desc: "حاول شرح ما درسته لنفسك." }
                    ].map((tip, i) => (
                      <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 flex flex-col items-end gap-2 shadow-sm">
                        <span className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">
                          {i + 1}
                        </span>
                        <h4 className="font-bold text-lg text-slate-900">{tip.title}</h4>
                        <p className="text-slate-500 text-sm leading-relaxed">{tip.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : activeSubject === 'vault' ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                <div className="bg-slate-900 rounded-[2.5rem] p-10 relative overflow-hidden text-white shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] -z-1" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-16 h-16 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                        <Lock size={32} />
                      </div>
                      <div>
                        <h1 className="text-4xl font-black italic mb-2 font-arabic">الخزنة <span className="text-blue-400">PDFs</span></h1>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">Exclusivité ScholarStudio DZ 2026</p>
                      </div>
                    </div>
                    
                    <p className="text-slate-300 text-lg max-w-2xl leading-relaxed mb-12 text-right font-arabic">
                      مجموعة حصرية من الملفات والملخصات الشاملة (PDF) مصممة بمنهجية احترافية لضمان العلامة الكاملة. جميع الملفات محمية ومؤمنة تماماً.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {VAULT_PDFS.map((pdf, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          onClick={() => setViewingPdf(pdf.name)}
                          className="group bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/50 p-6 rounded-[2.5rem] transition-all cursor-pointer flex flex-col gap-6 relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all" />
                          <div className="flex justify-between items-start">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                              <FileText size={24} />
                            </div>
                            <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] uppercase font-black tracking-widest text-slate-400 group-hover:text-blue-400">
                              {pdf.subject}
                            </div>
                          </div>
                          <div className="text-right">
                            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors font-arabic">{pdf.title}</h3>
                            <p className="text-xs text-slate-500 font-medium tracking-tight font-arabic leading-relaxed h-8 line-clamp-2">{pdf.desc}</p>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-blue-400">
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Access Verified</span>
                            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-8 rounded-[2rem] border border-slate-100 selection:bg-blue-100 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                      <CheckCircle2 size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2 font-arabic">محتوى حصري</h4>
                    <p className="text-slate-500 text-sm leading-relaxed font-arabic">جميع الملخصات.</p>
                  </div>
                  <div className="bg-white p-8 rounded-[2rem] border border-slate-100 selection:bg-blue-100 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                      <BrainCircuit size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2 font-arabic">منهجية ذكية</h4>
                    <p className="text-slate-500 text-sm leading-relaxed font-arabic">نعتمد على الخرائط الذهنية والأسلوب البصري لسهولة الحفظ.</p>
                  </div>
                  <div className="bg-white p-8 rounded-[2rem] border border-slate-100 selection:bg-blue-100 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6">
                      <Lock size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2 font-arabic">تأمين تام</h4>
                    <p className="text-slate-500 text-sm leading-relaxed font-arabic">الملفات محمية ببصمة المستخدم لمنع التسريب والسرقة.</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key={activeSubject}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-[40px] border border-slate-100 p-8 lg:p-16 shadow-[0_30px_100px_rgba(0,0,0,0.02)] relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
                
                <div className="flex items-center gap-4 mb-12">
                  <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    {SUBJECTS.find(s => s.id === activeSubject)?.icon && 
                      // @ts-ignore
                      (() => { const Icon = SUBJECTS.find(s => s.id === activeSubject)!.icon; return <Icon size={24} />; })()
                    }
                  </div>
                  <div className="h-[1px] flex-1 bg-slate-100" />
                </div>

                <div className={`prose prose-slate prose-lg max-w-none font-arabic selection:bg-blue-100 transition-all duration-300 ${['french', 'english'].includes(activeSubject) ? 'text-left' : 'text-right'}`} dir={['french', 'english'].includes(activeSubject) ? 'ltr' : 'rtl'}>
                  <MemoizedMarkdown 
                    content={contentData[activeSubject]} 
                    activeSubject={activeSubject} 
                    isLoading={isLoading} 
                  />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* PDF Viewer Modal */}
      <AnimatePresence>
        {viewingPdf && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex flex-col p-4 sm:p-8"
          >
            <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col bg-white rounded-[32px] overflow-hidden shadow-2xl">
              <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 truncate max-w-[200px] sm:max-w-md">{viewingPdf}</h3>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Secure Document Viewer</p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewingPdf(null)}
                  className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-red-500 transition-all shadow-sm"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div 
                className="flex-1 bg-slate-800 relative overflow-y-auto p-4 sm:p-8 flex flex-col items-center gap-8 no-select"
                onContextMenu={(e) => e.preventDefault()}
              >
                {/* PDF Viewer Core */}
                <div className="w-full max-w-4xl bg-white rounded-lg shadow-2xl relative min-h-[80vh] flex flex-col items-center p-4 sm:p-8">
                  <Document
                    file={`/pdfs/${viewingPdf}`}
                    onLoadSuccess={onDocumentLoadSuccess}
                    loading={
                      <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6" />
                        <div className="text-center">
                          <p className="font-black uppercase tracking-[0.3em] text-xs mb-2">Cryptage en cours...</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Accès sécurisé ScholarStudio</p>
                        </div>
                      </div>
                    }
                    onLoadError={(error) => {
                      console.error("PDF Load Error:", error);
                    }}
                    error={
                      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 shadow-sm">
                        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
                          <Lock size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 mb-4 font-arabic">الملف غير متوفر حالياً</h3>
                        <p className="text-slate-500 text-sm max-w-sm mb-8 leading-relaxed font-arabic text-center">
                          لعرض هذا الملف الحصري، يرجى التأكد من رفعه إلى المجلد الصحيح في النظام بالاسم التالي:
                          <span className="font-mono text-blue-600 select-all block mt-3 p-2 bg-blue-50 rounded-lg text-xs break-all">{viewingPdf}</span>
                        </p>
                        <div className="text-left w-full max-w-md space-y-4">
                          <div className="p-6 bg-slate-900 rounded-[2rem] text-white overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <Sparkles size={16} />
                              </div>
                              <p className="text-xs font-black uppercase tracking-widest text-blue-400">خطوات التفعيل</p>
                            </div>
                            <ol className="text-sm font-arabic space-y-3 relative z-10">
                              <li className="flex gap-3">
                                <span className="w-6 h-6 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                                <span>قم بفتح متصفح الملفات (File Explorer) في المشروع.</span>
                              </li>
                              <li className="flex gap-3">
                                <span className="w-6 h-6 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                                <span>انتقل للمسار: <code className="bg-white/10 px-2 py-0.5 rounded text-blue-300 font-mono">public/pdfs/</code></span>
                              </li>
                              <li className="flex gap-3">
                                <span className="w-6 h-6 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                                <span>قم برفع الملف بصيغة <span className="text-blue-400 font-bold">.pdf</span> وتأكد من مطابقة الاسم تماماً.</span>
                              </li>
                            </ol>
                          </div>
                        </div>
                      </div>
                    }
                  >
                    <Page 
                      pageNumber={pageNumber} 
                      width={Math.min(windowWidth - 64, 800)}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      className="shadow-xl"
                    />
                  </Document>

                  {numPages && (
                    <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 bg-slate-900 text-white px-2 py-2 sm:px-6 sm:py-3 rounded-[2.5rem] shadow-2xl z-10 bottom-8 border border-white/10">
                      <div className="flex items-center gap-2">
                        <button 
                          disabled={pageNumber <= 1}
                          onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                          className="p-3 hover:bg-white/10 rounded-2xl disabled:opacity-30 transition-all group"
                          title="Précédent"
                        >
                          <ChevronRight className={`transition-transform group-active:-translate-x-1 ${['french', 'english'].includes(activeSubject) ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                          <input 
                            type="number" 
                            min={1} 
                            max={numPages} 
                            value={pageNumber}
                            onChange={(e) => jumpToPage(parseInt(e.target.value) || 1)}
                            className="w-12 bg-transparent text-center font-black text-sm outline-none border-b border-blue-500/50 focus:border-blue-500 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest pt-0.5">SUR {numPages}</span>
                        </div>

                        <button 
                          disabled={pageNumber >= numPages}
                          onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
                          className="p-3 hover:bg-white/10 rounded-2xl disabled:opacity-30 transition-all group"
                          title="Suivant"
                        >
                          <ChevronLeft className={`transition-transform group-active:translate-x-1 ${['french', 'english'].includes(activeSubject) ? 'rotate-180' : ''}`} />
                        </button>
                      </div>

                      <div className="hidden sm:block w-[1px] h-6 bg-white/10 mx-2" />

                      <div className="flex items-center gap-3 px-4 py-2 bg-blue-600/10 border border-blue-500/20 rounded-xl">
                        <Sparkles size={14} className="text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-300">Mode Lecture Sécurisé</span>
                      </div>
                    </div>
                  )}

                  {/* Anti-Copy Overlay */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden opacity-[0.03] select-none">
                    <div className="rotate-[-45deg] text-[100px] font-black whitespace-nowrap">
                      {userMetadata.email} • SECURE CONTENT • {new Date().toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Secure Watermark inside Viewer */}
                <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest opacity-30 select-none">
                  {userMetadata.email} • {userMetadata.id} • Registered to ScholarStudio DZ
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-center">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">© 2026 ScholarStudio DZ - Content Protection Protocol Active</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Analytics />
    </div>
  );
}
