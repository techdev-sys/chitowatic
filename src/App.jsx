import React, { useState, useEffect } from 'react';
import {
  Truck,
  MapPin,
  Phone,
  CheckCircle,
  ChevronRight,
  MessageSquare,
  Activity,
  ArrowRight,
  ShieldCheck,
  Globe,
  User,
  Clock,
  Save,
  Calculator,
  Calendar,
  Construction,
  Instagram,
  Facebook,
  Search,
  HardHat,
  Layers,
  Settings,
  Menu,
  X,
  Briefcase,
  Tractor,
  Zap,
  Shield,
  BarChart,
  Warehouse,
  FileText,
  LogOut,
  ShoppingCart,
  Trash2,
  PhoneCall,
  UserPlus,
  Mail
} from 'lucide-react';

// Asset Imports
import riverSandImg from './assets/river_sand.png';
import threeQuarterStonesImg from './assets/three_quarter_stones.png';
import pitSandImg from './assets/pit_sand_premium.png';
import gravelImg from './assets/gravel_premium.png';
import concretePaversImg from './assets/concrete_pavers.png';
import heroBgImg from './assets/hero_bg.png';
import residentialImg from './assets/residential_sector.png';
import commercialImg from './assets/commercial_sector.png';
import civilWorksImg from './assets/civil_works.png';
import operationsImg from './assets/operations.png';
import gallery1Img from './assets/gallery_1.png';
import gallery2Img from './assets/gallery_2.png';

// Firebase Imports
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithCustomToken, signOut, updateProfile } from 'firebase/auth';
import {
  initializeFirestore,
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

// Initialization - Added safety for environment variables
const firebaseConfig = {
  apiKey: "AIzaSyDoDY1EuIqB2d0b92MbCknU7__466Svo2I",
  authDomain: "chitowatic-co-zw.firebaseapp.com",
  projectId: "chitowatic-co-zw",
  storageBucket: "chitowatic-co-zw.firebasestorage.app",
  messagingSenderId: "433389739065",
  appId: "1:433389739065:web:53d27c39334838a62701e8",
  measurementId: "G-8NY29DYGLD"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, { experimentalForceLongPolling: true });
const appId = typeof __app_id !== 'undefined' ? __app_id : 'chitowatic-trade-v1';

const App = () => {
  // --- Navigation State ---
  const [view, setView] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // --- App State ---
  const [user, setUser] = useState(null);
  const [volume, setVolume] = useState(10);
  const [selectedMaterial, setSelectedMaterial] = useState('River Sand');
  const [liveActivity, setLiveActivity] = useState([]);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showNotification, setShowNotification] = useState(null);
  const [inquiryList, setInquiryList] = useState([]);

  // --- Registration State (for and enhanced experience) ---
  const [regData, setRegData] = useState({ name: '', email: '', phone: '' });

  // --- Data ---
  const materials = [
    {
      name: 'River Sand',
      price: 25,
      unit: 'm³',
      specs: 'Washed, Grade A, 0-2mm',
      desc: 'High-grade washed river sand for structural concrete and premium plastering.',
      image: riverSandImg
    },
    {
      name: '3/4 Stones',
      price: 35,
      unit: 'm³',
      specs: 'Granite, 19mm Crushed',
      desc: 'High-density crushed granite aggregates for slabs, foundations, and heavy civil works.',
      image: threeQuarterStonesImg
    },
    {
      name: 'Pit Sand',
      price: 18,
      unit: 'm³',
      specs: 'Premium, Screened Red Sand',
      desc: 'High-quality screened pit sand with superior binding properties for brickwork and masonry.',
      image: pitSandImg
    },
    {
      name: 'Gravel',
      price: 22,
      unit: 'm³',
      specs: 'Base Course, G5/G7',
      desc: 'Engineered gravel material for sub-base road construction, driveways, and industrial filling.',
      image: gravelImg
    },
    {
      name: 'Concrete Pavers',
      price: 15,
      unit: 'm²',
      specs: 'Interlocking, 60mm/80mm',
      desc: 'High-strength interlocking concrete pavers for durable driveways, walkways, and aesthetic landscaping.',
      image: concretePaversImg
    }
  ];

  const fleet = [
    { id: 't1', model: '5 Cubic Tipper', capacity: '5,000kg', status: 'Available', rate: 80 },
    { id: 't2', model: '10 Cubic Tipper', capacity: '10,000kg', status: 'Busy', rate: 120 },
    { id: 't3', model: '15 Cubic Tipper', capacity: '15,000kg', status: 'Available', rate: 180 },
    { id: 't4', model: '20 Cubic Tipper', capacity: '20,000kg', status: 'Available', rate: 250 }
  ];

  // --- Logic ---
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn("Auth Error (Check Firebase Config):", err);
        // Mock user for offline dev
        setUser({ uid: 'dev-user', isAnonymous: true });
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Sync Activity Feed
  useEffect(() => {
    if (!user || user.uid === 'dev-user') {
      setLiveActivity([
        "DISPATCH: 15T Quarry Stone to Highlands Site",
        "STATUS: Truck #302 loading at Quarry",
        "COMPLETED: 10m³ River Sand delivered to Chitungwiza",
        "NEW LOAD: Heavy Gravel en route to Borrowdale West"
      ]);
      return;
    }
    const activityRef = collection(db, 'artifacts', appId, 'public', 'data', 'activity');
    const unsubscribe = onSnapshot(activityRef, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data().message);
      if (data.length > 0) setLiveActivity(data);
      else setLiveActivity([
        "DISPATCH: 15T Quarry Stone to Highlands Site",
        "STATUS: Truck #302 loading at Quarry",
        "COMPLETED: 10m³ River Sand delivered to Chitungwiza",
        "NEW LOAD: Heavy Gravel en route to Borrowdale West"
      ]);
    }, (err) => {
      console.warn("Activity Feed Error:", err);
      setLiveActivity([
        "DISPATCH: 15T Quarry Stone to Highlands Site",
        "STATUS: Truck #302 loading at Quarry",
        "COMPLETED: 10m³ River Sand delivered to Chitungwiza",
        "NEW LOAD: Heavy Gravel en route to Borrowdale West"
      ]);
    });
    return () => unsubscribe();
  }, [user]);

  // Sync Inquiry List
  useEffect(() => {
    if (!user || user.uid === 'dev-user') return;
    const inquiryRef = collection(db, 'artifacts', appId, 'users', user.uid, 'inquiry_list');
    const unsubscribe = onSnapshot(inquiryRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setInquiryList(data);
    }, (err) => {
      console.warn("Inquiry List Error:", err);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % (liveActivity.length || 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [liveActivity]);

  const addToInquiry = async (item, itemType) => {
    if (!user) return;
    setIsSaving(true);
    try {
      const entry = {
        type: itemType,
        title: item.name || item.model,
        qty: itemType === 'material' ? `${volume} m³` : '1 Unit',
        price: itemType === 'material' ? volume * item.price : item.rate,
        timestamp: user.uid === 'dev-user' ? new Date() : serverTimestamp()
      };

      if (user.uid === 'dev-user') {
        const mockId = Math.random().toString(36).substr(2, 9);
        setInquiryList(prev => [...prev, { id: mockId, ...entry }]);
      } else {
        const inquiryRef = collection(db, 'artifacts', appId, 'users', user.uid, 'inquiry_list');
        await addDoc(inquiryRef, entry);
      }

      setShowNotification("ADDED TO INQUIRY LIST.");
      setTimeout(() => setShowNotification(null), 3000);
    } catch (err) { console.error("Save Error:", err); }
    finally { setIsSaving(false); }
  };

  const removeFromInquiry = async (id) => {
    if (!user) return;
    try {
      if (user.uid === 'dev-user') {
        setInquiryList(prev => prev.filter(item => item.id !== id));
      } else {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'inquiry_list', id));
      }
    } catch (err) { console.error("Delete Error:", err); }
  };

  const navigateTo = (newView) => {
    setView(newView);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWhatsAppInquiry = () => {
    const total = inquiryList.reduce((acc, curr) => acc + (curr.price || 0), 0);
    const text = `Hi Chitowatic Trade, I'd like to inquire about these items:\n\n${inquiryList.map(i => `- ${i.title} (${i.qty}) - $${i.price}`).join('\n')}\n\nTotal Estimate: $${total}\n\nCan you please confirm availability?`;
    window.open(`https://wa.me/263785116024?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleLogout = async () => {
    if (user && !user.isAnonymous) {
      await signOut(auth);
    }
    setUser({ uid: 'dev-user', isAnonymous: true });
    setInquiryList([]);
    navigateTo('home');
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      if (user.uid !== 'dev-user') {
        const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data');
        await setDoc(profileRef, {
          ...regData,
          registeredAt: serverTimestamp(),
          role: 'customer'
        });
        await updateProfile(auth.currentUser, { displayName: regData.name });
      }
      setUser(prev => ({ ...prev, displayName: regData.name }));
      setShowNotification("REGISTRATION SUCCESSFUL. PORTAL ACTIVE.");
      navigateTo('home');
    } catch (err) {
      console.error("Reg Error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // --- Views ---

  const HomeView = () => (
    <>
      {/* Hero */}
      <section className="relative h-[90vh] flex items-center px-6 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={heroBgImg}
            className="w-full h-full object-cover brightness-[0.35] contrast-125 scale-105"
            alt="Heavy Construction"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-[#111827]/50"></div>
        </div>
        <div className="container mx-auto relative z-10 text-left">
          <div className="max-w-4xl">
            <div className="bg-[#FACC15] inline-block px-4 py-1 mb-8 shadow-2xl text-[#111827] text-xs font-black uppercase tracking-[0.2em]">
              Industrial Supply & Logistics
            </div>
            <h1 className="text-4xl sm:text-6xl lg:text-[130px] font-black leading-[0.9] sm:leading-[0.85] text-white uppercase tracking-tighter mb-10">
              Reliability <br />
              <span className="text-[#FACC15]">By The Tonne.</span>
            </h1>
            <p className="text-gray-300 text-lg sm:text-2xl font-medium max-w-2xl leading-tight mb-12 border-l-4 sm:border-l-8 border-[#FACC15] pl-6 sm:pl-8">
              We are Zimbabwe's premier hub for technical aggregates. Build your inquiry list, contact our dispatch team, and we will deliver—fast.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <button onClick={() => navigateTo('materials')} className="w-full sm:w-auto bg-[#FACC15] text-[#111827] px-8 sm:px-12 py-4 sm:py-6 font-black uppercase tracking-tighter hover:bg-white transition-all text-base sm:text-lg shadow-[0_20px_40px_-10px_rgba(250,204,21,0.4)]">
                Browse Materials
              </button>
              <button onClick={() => navigateTo('fleet')} className="w-full sm:w-auto border-4 border-white text-white px-8 sm:px-12 py-4 sm:py-6 font-black uppercase tracking-tighter hover:bg-white hover:text-[#111827] transition-all text-base sm:text-lg">
                Book a Truck
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Ticker */}
      <div className="bg-[#FACC15] py-5 overflow-hidden border-y-4 border-[#111827] relative z-20 shadow-2xl">
        <div className="flex items-center gap-20 animate-marquee text-[#111827]">
          {[...Array(2)].map((_, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-3 font-black text-sm uppercase tracking-tighter">
                <Settings className="h-5 w-5 animate-spin-slow" />
                SYSTEM LIVE:
              </div>
              <span className="text-base font-black tracking-tight uppercase min-w-[350px]">
                {liveActivity[tickerIndex] || "CONNECTING TO LOGISTICS HUB..."}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Value Props */}
      <section className="py-16 sm:py-32 bg-white px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-3 gap-8 sm:gap-12 text-left">
            {[
              { title: 'Volume Accuracy', icon: <BarChart />, desc: 'We guarantee no short-loads. We use advanced weighbridge verification at every dispatch point to ensure you get exactly what you order.' },
              { title: 'Fleet Network', icon: <Activity />, desc: 'We provide real-time GPS tracking for every delivery. You will always know precisely where your materials are in transit.' },
              { title: 'Quality Sourcing', icon: <Shield />, desc: 'We source structural-grade sand and stone aggregates that meet or exceed national build standards.' }
            ].map((prop, idx) => (
              <div key={idx} className="bg-[#F2F4F7] p-8 sm:p-12 border-l-8 border-[#111827] group hover:border-[#FACC15] transition-all">
                <div className="text-[#111827] mb-6 sm:mb-8 group-hover:scale-110 transition-transform">{React.cloneElement(prop.icon, { size: 40 })}</div>
                <h3 className="text-2xl sm:text-3xl font-black uppercase mb-4 tracking-tighter">{prop.title}</h3>
                <p className="text-gray-600 leading-relaxed font-medium text-sm sm:text-base">{prop.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Market Snapshot */}
      <section className="py-16 sm:py-32 bg-[#111827] text-white relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 sm:mb-20 gap-8">
            <div className="max-w-2xl text-left">
              <span className="text-[#FACC15] font-black uppercase tracking-[0.4em] mb-4 block text-[10px] sm:text-sm">Stock Inventory</span>
              <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-none">Primary <br /><span className="text-[#FACC15]">Aggregates.</span></h2>
            </div>
            <button onClick={() => navigateTo('materials')} className="text-[#FACC15] font-black uppercase tracking-widest text-xs flex items-center gap-3 border-b-4 border-[#FACC15] pb-2 hover:translate-x-2 transition-all">
              See All Materials <ArrowRight />
            </button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {materials.map(m => (
              <div key={m.name} className="relative group h-96 overflow-hidden cursor-pointer" onClick={() => navigateTo('materials')}>
                <img src={m.image} alt={m.name} className="w-full h-full object-cover brightness-50 group-hover:brightness-75 transition-all duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 p-8 flex flex-col justify-end text-left">
                  <span className="text-[#FACC15] font-black text-[10px] uppercase tracking-widest mb-2">{m.specs}</span>
                  <h4 className="text-3xl font-black uppercase mb-4">{m.name}</h4>
                  <div className="h-1 w-0 group-hover:w-full bg-[#FACC15] transition-all duration-500"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Served */}
      <section className="py-16 sm:py-32 bg-[#F2F4F7] px-6">
        <div className="container mx-auto">
          <div className="text-center mb-16 sm:mb-24">
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter mb-4 text-[#111827]">Industries We Serve</h2>
            <div className="w-24 sm:w-32 h-2 bg-[#FACC15] mx-auto"></div>
          </div>
          <div className="grid lg:grid-cols-3 gap-0 border-y-4 lg:border-4 border-[#111827]">
            {[
              { title: 'Residential', img: residentialImg, desc: 'We support home builders with clean sand and stone for foundations and high-quality finishes.' },
              { title: 'Commercial', img: commercialImg, desc: 'We provide comprehensive logistics support for office developments and industrial warehouses.' },
              { title: 'Civil Works', img: civilWorksImg, desc: 'We offer bulk supply solutions for roads, bridges, and large-scale infrastructure projects.' }
            ].map((sector, i) => (
              <div key={i} className="relative h-[400px] sm:h-[500px] overflow-hidden group border-b-2 lg:border-b-0 lg:border-x-2 border-[#111827]">
                <img src={sector.img} className="w-full h-full object-cover grayscale lg:group-hover:grayscale-0 transition-all duration-1000" alt={sector.title} />
                <div className="absolute inset-0 bg-[#111827]/60 lg:group-hover:bg-[#111827]/20 transition-all duration-500 p-8 sm:p-12 flex flex-col justify-end text-left">
                  <h3 className="text-white text-3xl sm:text-4xl font-black uppercase mb-4">{sector.title}</h3>
                  <p className="text-gray-300 font-bold text-sm sm:text-base opacity-100 lg:opacity-0 lg:group-hover:opacity-100 translate-y-0 lg:translate-y-8 lg:group-hover:translate-y-0 transition-all duration-500">{sector.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-16 sm:py-32 bg-white px-6">
        <div className="container mx-auto text-left">
          <div className="grid lg:grid-cols-2 gap-16 sm:gap-24 items-center">
            <div className="order-2 lg:order-1">
              <span className="text-[#FACC15] bg-[#111827] px-3 py-1 text-[10px] font-black uppercase tracking-widest mb-6 inline-block">Order Process</span>
              <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-none mb-8 sm:mb-12 text-[#111827]">Simple <br />Site Supply.</h2>
              <div className="space-y-8 sm:space-y-12">
                {[
                  { step: '01', title: 'Select Materials', desc: 'Build your inquiry list right here on our website with the specific volumes you require.' },
                  { step: '02', title: 'Call for Quote', desc: 'Contact our dispatch line, and we will provide you with a final price and confirm availability.' },
                  { step: '03', title: 'Site Delivery', desc: 'We deliver directly to your site. You can finalize payment via Cash or Transfer upon arrival.' }
                ].map((s, idx) => (
                  <div key={idx} className="flex gap-4 sm:gap-8 items-start group">
                    <span className="text-[#FACC15] text-4xl sm:text-5xl font-black opacity-30 group-hover:opacity-100 transition-opacity leading-none">{s.step}</span>
                    <div>
                      <h4 className="text-xl sm:text-2xl font-black uppercase mb-3 text-[#111827]">{s.title}</h4>
                      <p className="text-gray-500 font-medium leading-relaxed text-sm sm:text-base">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative order-1 lg:order-2 mb-12 lg:mb-0">
              <div className="absolute -inset-4 sm:-inset-6 border-[8px] sm:border-[12px] border-[#FACC15] -z-10"></div>
              <img src={operationsImg} className="w-full rounded-sm grayscale lg:hover:grayscale-0 transition-all duration-1000 shadow-2xl" alt="Workflow" />
              <div className="absolute -bottom-6 sm:-bottom-10 -left-6 sm:-left-10 bg-[#111827] text-white p-6 sm:p-12 max-w-[200px] sm:max-w-xs shadow-2xl border-l-8 border-[#FACC15]">
                <PhoneCall className="text-[#FACC15] mb-4 sm:mb-6" size={32} />
                <p className="font-black uppercase tracking-tight text-xl sm:text-2xl italic leading-tight">Call For Dispatch <br /> +263 78 511 6024</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );

  const InquiryListView = () => (
    <section className="py-32 bg-[#F2F4F7] px-6 min-h-screen text-left">
      <div className="container mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-16 gap-6">
          <div>
            <span className="text-[#FACC15] bg-[#111827] px-3 py-1 text-[10px] font-black uppercase tracking-widest mb-4 inline-block">Order Preparation</span>
            <h2 className="text-6xl font-black uppercase tracking-tighter italic">My Inquiry List</h2>
          </div>
          <button onClick={() => navigateTo('materials')} className="text-[#111827] font-black uppercase text-[10px] tracking-widest underline decoration-[#FACC15] decoration-4">Add More Items</button>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="bg-white p-6 sm:p-10 shadow-sm border-l-8 border-[#111827]">
              {inquiryList.length === 0 ? (
                <div className="py-20 text-center border-4 border-dashed border-gray-100">
                  <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Your inquiry list is empty.</p>
                  <button onClick={() => navigateTo('materials')} className="mt-6 bg-[#111827] text-[#FACC15] px-8 py-3 font-black uppercase text-[10px]">Go to Materials</button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Desktop Table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left font-bold uppercase text-[10px]">
                      <thead className="border-b-4 border-[#111827] text-gray-400">
                        <tr>
                          <th className="pb-6">Description</th>
                          <th className="pb-6 text-center">Volume/Qty</th>
                          <th className="pb-6 text-right">Estimate</th>
                          <th className="pb-6 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {inquiryList.map(q => (
                          <tr key={q.id} className="hover:bg-[#FDFCFB]">
                            <td className="py-8">
                              <p className="font-black text-base text-[#111827]">{q.title}</p>
                              <p className="text-[8px] text-gray-400 tracking-widest">{q.type}</p>
                            </td>
                            <td className="py-8 text-center text-sm font-black">{q.qty}</td>
                            <td className="py-8 text-right text-lg font-black text-[#111827]">${q.price?.toLocaleString()}</td>
                            <td className="py-8 text-right">
                              <button onClick={() => removeFromInquiry(q.id)} className="text-gray-300 hover:text-red-600 transition-colors">
                                <Trash2 size={20} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Mobile Cards */}
                  <div className="sm:hidden space-y-4">
                    {inquiryList.map(q => (
                      <div key={q.id} className="border-b border-gray-100 pb-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-black text-lg text-[#111827]">{q.title}</p>
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{q.type}</p>
                          </div>
                          <button onClick={() => removeFromInquiry(q.id)} className="text-red-500 p-2">
                            <Trash2 size={20} />
                          </button>
                        </div>
                        <div className="flex justify-between items-center bg-[#F2F4F7] p-4">
                          <div>
                            <p className="text-[9px] text-gray-400 font-black uppercase">Qty</p>
                            <p className="text-sm font-black">{q.qty}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[9px] text-gray-400 font-black uppercase">Estimate</p>
                            <p className="text-xl font-black text-[#111827]">${q.price?.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-[#111827] text-white p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FACC15] opacity-10 rounded-full -mr-16 -mt-16"></div>
              <h4 className="text-3xl font-black uppercase mb-10 tracking-tighter">Finalize Order</h4>
              <div className="space-y-6 mb-12">
                <p className="text-gray-400 text-sm font-medium leading-relaxed">
                  To finalize your order, get a direct quote including delivery fees, and arrange for **cash or transfer** payment, please call our dispatch team now.
                </p>
                <div className="bg-white/5 p-6 border-l-4 border-[#FACC15]">
                  <p className="text-[10px] font-black uppercase text-gray-500 mb-2">Estimated Subtotal</p>
                  <p className="text-4xl font-black text-[#FACC15]">${inquiryList.reduce((acc, curr) => acc + (curr.price || 0), 0).toLocaleString()}</p>
                </div>
              </div>

              <a href="tel:+263785116024" className="flex items-center justify-center gap-4 bg-[#FACC15] text-[#111827] py-6 font-black uppercase text-sm tracking-widest hover:bg-white transition-all w-full shadow-2xl">
                <PhoneCall size={24} /> Call Dispatch Now
              </a>

              <button onClick={handleWhatsAppInquiry} className="w-full mt-4 bg-white/10 text-white py-4 font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3">
                <MessageSquare size={16} /> WhatsApp Inquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const MaterialsView = () => (
    <section className="py-32 px-6 text-left min-h-screen">
      <div className="container mx-auto">
        <h2 className="text-6xl font-black uppercase tracking-tighter mb-20 border-l-8 border-[#FACC15] pl-8 text-[#111827]">Primary Aggregates</h2>

        <div id="estimator" className="bg-[#111827] text-white p-6 sm:p-12 rounded-sm mb-20 grid lg:grid-cols-2 gap-10 sm:gap-16 border-l-8 border-[#FACC15]">
          <div>
            <h3 className="text-2xl sm:text-3xl font-black uppercase mb-6 flex items-center gap-3"><Calculator className="text-[#FACC15]" /> Site Estimator</h3>
            <p className="text-gray-400 mb-8 sm:mb-10 text-sm sm:text-base">Select material and desired volume to add to your inquiry list.</p>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-8">
              {materials.map(m => (
                <button
                  key={m.name}
                  onClick={() => setSelectedMaterial(m.name)}
                  className={`py-3 sm:py-4 px-3 sm:px-4 text-[9px] sm:text-[10px] font-black uppercase tracking-widest border transition-all ${selectedMaterial === m.name ? 'bg-[#FACC15] text-[#111827] border-[#FACC15]' : 'bg-transparent text-gray-500 border-gray-800 hover:border-white'}`}
                >
                  {m.name}
                </button>
              ))}
            </div>
            <div className="space-y-4">
              <div className="flex justify-between font-black uppercase tracking-widest text-[10px] sm:text-xs">
                <span>{materials.find(m => m.name === selectedMaterial)?.unit === 'm²' ? 'Requirement:' : 'Volume:'}</span>
                <span className="text-[#FACC15]">{volume} {materials.find(m => m.name === selectedMaterial)?.unit || 'm³'}</span>
              </div>
              <input
                type="range" min="1" max="100" value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="w-full accent-[#FACC15] h-3 bg-gray-800 appearance-none cursor-pointer"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center items-center lg:items-end border-t border-gray-800 lg:border-none pt-10 lg:pt-0">
            <span className="text-gray-500 text-[10px] sm:text-xs font-black uppercase mb-2">Estimated Product Price</span>
            <div className="text-5xl sm:text-7xl font-black text-[#FACC15] mb-8">
              ${(volume * (materials.find(m => m.name === selectedMaterial)?.price || 0)).toLocaleString()}
            </div>
            <button onClick={() => addToInquiry(materials.find(m => m.name === selectedMaterial), 'material')} className="w-full sm:w-auto bg-[#FACC15] text-[#111827] px-8 sm:px-12 py-4 sm:py-5 font-black uppercase tracking-widest text-[10px] sm:text-xs flex items-center justify-center gap-3 shadow-2xl hover:bg-white transition-all">
              <ShoppingCart className="h-4 w-4" /> Add to Inquiry List
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {materials.map((m) => (
            <div key={m.name} className="bg-white border-2 border-gray-200 overflow-hidden hover:border-[#FACC15] transition-all group shadow-sm">
              <div className="h-64 relative overflow-hidden">
                <img src={m.image} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-0 right-0 bg-[#FACC15] text-[#111827] px-4 py-1 font-black text-sm">${m.price}</div>
              </div>
              <div className="p-8">
                <div className="bg-[#111827] text-[#FACC15] inline-block px-2 py-0.5 text-[9px] font-black uppercase mb-4 tracking-tighter">{m.specs}</div>
                <h3 className="text-2xl font-black uppercase mb-4">{m.name}</h3>
                <p className="text-gray-500 text-sm leading-relaxed font-medium mb-6">{m.desc}</p>
                <button onClick={() => { setSelectedMaterial(m.name); document.getElementById('estimator')?.scrollIntoView({ behavior: 'smooth' }); }} className="w-full py-4 border-2 border-[#111827] font-black uppercase text-[10px] tracking-widest hover:bg-[#111827] hover:text-white transition-all">Select for Quote</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const RegistrationView = () => (
    <section className="py-32 bg-[#F2F4F7] px-6 min-h-screen flex items-center">
      <div className="container mx-auto grid lg:grid-cols-2 gap-20 items-center">
        <div className="text-left">
          <span className="text-[#FACC15] bg-[#111827] px-3 py-1 text-[10px] font-black uppercase tracking-widest mb-6 inline-block">Secure Onboarding</span>
          <h2 className="text-7xl font-black uppercase tracking-tighter leading-none mb-10 text-[#111827]">Project <br />Registration.</h2>
          <p className="text-xl text-gray-600 font-medium leading-relaxed max-w-lg mb-12">
            Register your project identity to unlock advanced tracking, volume history, and automated invoicing for your construction site.
          </p>
          <div className="space-y-6">
            <div className="flex items-center gap-4 text-[#111827] font-black uppercase text-xs">
              <CheckCircle className="text-[#FACC15]" /> Digital Proof of Delivery
            </div>
            <div className="flex items-center gap-4 text-[#111827] font-black uppercase text-xs">
              <CheckCircle className="text-[#FACC15]" /> Live Fleet Monitoring
            </div>
            <div className="flex items-center gap-4 text-[#111827] font-black uppercase text-xs">
              <CheckCircle className="text-[#FACC15]" /> Multi-Site Material History
            </div>
          </div>
        </div>

        <div className="bg-white p-8 sm:p-12 border-l-8 border-[#FACC15] shadow-2xl">
          <h4 className="text-2xl sm:text-3xl font-black uppercase mb-10 text-[#111827] flex items-center gap-3">
            <UserPlus className="text-[#FACC15]" /> Client Credentials
          </h4>
          <form onSubmit={handleRegistration} className="space-y-6 sm:space-y-8 text-left">
            <div>
              <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Full Professional Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text" required placeholder="John Doe"
                  className="w-full bg-[#F2F4F7] border-none py-3 sm:py-4 pl-12 pr-4 font-bold text-sm sm:text-base focus:ring-4 focus:ring-[#FACC15]/20 transition-all outline-none"
                  value={regData.name} onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Site Contact Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email" required placeholder="j.doe@contractor.co.zw"
                  className="w-full bg-[#F2F4F7] border-none py-3 sm:py-4 pl-12 pr-4 font-bold text-sm sm:text-base focus:ring-4 focus:ring-[#FACC15]/20 transition-all outline-none"
                  value={regData.email} onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Mobile WhatsApp Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="tel" required placeholder="+263 77..."
                  className="w-full bg-[#F2F4F7] border-none py-3 sm:py-4 pl-12 pr-4 font-bold text-sm sm:text-base focus:ring-4 focus:ring-[#FACC15]/20 transition-all outline-none"
                  value={regData.phone} onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                />
              </div>
            </div>
            <button
              type="submit" disabled={isSaving}
              className="w-full bg-[#111827] text-[#FACC15] py-5 sm:py-6 font-black uppercase tracking-widest text-xs sm:text-sm hover:bg-[#FACC15] hover:text-[#111827] transition-all flex items-center justify-center gap-4"
            >
              {isSaving ? 'Synchronizing Repository...' : 'Establish Technical Account'} <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-[#F2F4F7] font-sans text-[#111827] flex flex-col">
      {/* Top Bar */}
      <div className="bg-[#111827] text-white py-2 sm:py-3 px-4 sm:px-6 flex justify-between items-center text-[8px] sm:text-[10px] font-black uppercase tracking-widest sticky top-0 z-[100] border-b border-white/5">
        <div className="flex gap-4 sm:gap-6 items-center">
          <span className="flex items-center gap-1.5 sm:gap-2 text-[#FACC15]"><HardHat className="h-3 w-3 sm:h-4 sm:h-4" /> <span className="text-white">Supply</span></span>
          <span className="hidden sm:inline-block border-l border-white/20 pl-6 text-gray-500"><Globe className="h-4 w-4 text-[#FACC15] inline mr-1" /> Reliable Delivery</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <Phone className="h-3 w-3 sm:h-4 sm:h-4 text-[#FACC15]" /> <span className="text-white">+263 78 511 6024</span>
        </div>
      </div>

      {/* Navbar */}
      <nav className={`sticky top-[43px] z-[90] px-6 py-5 transition-all duration-300 border-b-2 bg-white/95 backdrop-blur-md ${isScrolled ? 'border-[#FACC15] shadow-2xl py-3' : 'border-transparent'}`}>
        <div className="container mx-auto flex justify-between items-center relative">
          <div onClick={() => navigateTo('home')} className="flex items-center gap-2 cursor-pointer group scale-90 sm:scale-100 origin-left">
            <div className="bg-[#111827] p-2 sm:p-2.5 rounded-sm group-hover:bg-[#FACC15] transition-all">
              <Construction className="text-white h-5 w-5 sm:h-7 sm:w-7 group-hover:text-[#111827]" />
            </div>
            <span className="text-2xl sm:text-3xl font-black tracking-tighter text-[#111827]">
              CHITOWATIC<span className="text-[#FACC15] bg-[#111827] px-1.5 sm:px-2 ml-1 uppercase text-xl sm:text-2xl">Trade</span>
            </span>
          </div>

          <ul className="hidden lg:flex gap-10 text-[11px] font-black uppercase tracking-widest text-[#4B5563]">
            {['home', 'about', 'materials', 'services', 'gallery', 'fleet'].map(v => (
              <li
                key={v}
                onClick={() => navigateTo(v)}
                className={`cursor-pointer hover:text-[#111827] transition-all relative pb-2 pt-2 ${view === v ? 'text-[#111827] border-b-4 border-[#FACC15]' : 'border-b-4 border-transparent'}`}
              >
                {v}
              </li>
            ))}
          </ul>

          <div className="flex gap-2 sm:gap-4">
            {user?.displayName && (
              <button onClick={handleLogout} className="hidden lg:flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors uppercase text-[10px] font-black">
                <LogOut size={14} /> Out
              </button>
            )}
            <button
              onClick={() => navigateTo('inquiry')}
              className={`relative flex items-center gap-2 px-3 sm:px-6 py-2.5 sm:py-3.5 font-black text-[9px] sm:text-[10px] uppercase tracking-tighter transition-all ${view === 'inquiry' ? 'bg-[#111827] text-[#FACC15]' : 'bg-[#F2F4F7] text-[#111827] hover:bg-gray-200'}`}
            >
              <ShoppingCart size={14} className="sm:inline" /> <span className="hidden sm:inline">My List</span>
              {inquiryList.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[8px] animate-bounce">{inquiryList.length}</span>
              )}
            </button>
            <button
              onClick={() => navigateTo('registration')}
              className="hidden sm:block bg-[#FACC15] text-[#111827] px-4 sm:px-6 py-2.5 sm:py-3.5 font-black text-[9px] sm:text-[10px] uppercase tracking-tighter border-b-4 border-[#A16207]"
            >
              {user?.displayName ? user.displayName : 'Register'}
            </button>
            <button className="lg:hidden p-1 sm:p-2 text-[#111827]" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="lg:hidden fixed top-[110px] left-0 w-full h-[calc(100vh-110px)] bg-[#111827] z-[200] overflow-y-auto p-12 shadow-2xl transition-all duration-300 transform">
              <ul className="flex flex-col gap-10 text-left">
                {['home', 'about', 'materials', 'services', 'gallery', 'fleet'].map(v => (
                  <li key={v} onClick={() => navigateTo(v)} className="text-[#FACC15] text-5xl font-black uppercase tracking-tighter border-b-2 border-white/10 pb-4 active:pl-4 transition-all">
                    {v}
                  </li>
                ))}
                <li onClick={() => navigateTo('inquiry')} className="text-white text-3xl font-black uppercase tracking-widest pt-8 flex items-center gap-4">
                  <ShoppingCart className="text-[#FACC15]" /> Inquiry List ({inquiryList.length})
                </li>
                <li onClick={() => navigateTo('registration')} className="text-[#FACC15] text-3xl font-black uppercase tracking-widest pt-4">
                  Register Project
                </li>
              </ul>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {view === 'home' && <HomeView />}
        {view === 'inquiry' && <InquiryListView />}
        {view === 'registration' && <RegistrationView />}
        {view === 'about' && (
          <section className="py-32 bg-white px-6 text-left">
            <div className="container mx-auto">
              <h2 className="text-6xl font-black uppercase tracking-tighter mb-12 border-l-8 border-[#FACC15] pl-8 italic text-[#111827]">About Us</h2>
              <div className="grid lg:grid-cols-2 gap-20 items-center">
                <div className="space-y-6 text-[#111827]">
                  <p className="text-2xl font-bold">We Build Reliable Foundations for a Stronger Zimbabwe.</p>
                  <p className="text-gray-600 text-lg leading-relaxed">At Chitowatic Trade, we specialize in the bulk supply and transportation of high-quality construction aggregates. Our mission is to eliminate short-loads and serve the building industry with uncompromising integrity and speed.</p>
                </div>
                <img src={operationsImg} className="rounded-sm shadow-xl" alt="Operations" />
              </div>
            </div>
          </section>
        )}
        {view === 'materials' && <MaterialsView />}
        {view === 'services' && (
          <section className="py-32 px-6 min-h-screen text-left">
            <div className="container mx-auto">
              <h2 className="text-6xl font-black uppercase tracking-tighter mb-20 border-l-8 border-[#FACC15] pl-8 italic text-[#111827]">Core Services</h2>
              <div className="grid md:grid-cols-3 gap-12">
                {[
                  { title: 'Bulk Haulage', icon: <Briefcase />, desc: 'We offer long-term logistical support for national infrastructure projects and major housing developments.' },
                  { title: 'Tipping Services', icon: <Truck />, desc: 'We maintain a versatile fleet of tipper trucks with capacities ranging from 5m³ to 20m³ to meet all your site needs.' },
                  { title: 'Site Logistics', icon: <Layers />, desc: 'We handle complete site clearance and material management for large-scale civil projects.' }
                ].map(s => (
                  <div key={s.title} className="bg-white p-16 border-b-8 border-gray-300 hover:border-[#FACC15] transition-all shadow-sm">
                    <div className="mb-10 text-[#111827]">{React.cloneElement(s.icon, { size: 56 })}</div>
                    <h4 className="text-3xl font-black uppercase mb-6 leading-tight">{s.title}</h4>
                    <p className="text-gray-500 text-lg leading-relaxed font-medium">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        {view === 'gallery' && (
          <section className="py-32 px-6 bg-white min-h-screen text-left">
            <div className="container mx-auto">
              <h2 className="text-6xl font-black uppercase tracking-tighter mb-20 border-l-8 border-[#FACC15] pl-8 text-[#111827]">Site Log</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  gallery1Img,
                  gallery2Img,
                  civilWorksImg,
                  riverSandImg,
                  pitSandImg,
                  gravelImg,
                  residentialImg,
                  operationsImg,
                  heroBgImg
                ].map((img, i) => (
                  <div key={i} className="group relative h-72 sm:h-96 overflow-hidden bg-[#111827] border-2 border-gray-100 flex items-center justify-center">
                    {img ? (
                      <img src={img} className="w-full h-full object-cover grayscale lg:group-hover:grayscale-0 lg:group-hover:scale-110 transition-all duration-700" alt="Log" />
                    ) : (
                      <div className="text-gray-800 font-black uppercase text-[10px] tracking-widest">Image Loading...</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        {view === 'fleet' && (
          <section className="py-32 px-6 min-h-screen text-left">
            <div className="container mx-auto">
              <h2 className="text-6xl font-black uppercase tracking-tighter mb-20 border-l-8 border-[#FACC15] pl-8 text-[#111827]">Fleet Inventory</h2>
              <div className="grid md:grid-cols-3 gap-8">
                {fleet.map((t) => (
                  <div key={t.id} className="bg-[#111827] text-white p-12 border-l-4 border-[#FACC15] shadow-xl">
                    <div className="flex justify-between items-start mb-10"><Truck className="text-[#FACC15] h-12 w-12" /><span className={`text-[10px] font-black uppercase px-4 py-1.5 ${t.status === 'Available' ? 'bg-green-600' : 'bg-red-600'}`}>{t.status}</span></div>
                    <h4 className="text-3xl font-black uppercase mb-4 leading-tight">{t.model}</h4>
                    <p className="text-gray-500 text-xs font-black uppercase tracking-widest mb-10">CAPACITY: {t.capacity}</p>
                    <div className="flex items-center justify-between border-t border-gray-800 pt-8">
                      <div className="text-2xl font-black text-[#FACC15]">${t.rate}<span className="text-[10px] text-gray-500 ml-1">/DAY</span></div>
                      <button onClick={() => addToInquiry(t, 'fleet')} className="bg-[#FACC15] text-[#111827] px-6 py-3 font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-white transition-all">Add to List</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#111827] pt-40 pb-20 px-6 text-white border-t-8 border-[#FACC15] relative overflow-hidden text-left">
        <div className="container mx-auto grid lg:grid-cols-12 gap-24 relative z-10">
          <div className="lg:col-span-6">
            <h4 className="text-5xl font-black uppercase mb-10 tracking-tighter text-white">CHITOWATIC<span className="text-[#FACC15] ml-2">TRADE</span></h4>
            <p className="text-gray-400 text-xl leading-relaxed max-w-sm mb-16 font-medium italic border-l-4 border-[#FACC15] pl-8">"We provide the structural foundations that allow Zimbabwe's urban landscape to evolve."</p>
            <div className="flex gap-6"><a href="https://www.instagram.com/chitowatic_trades?igsh=MTVheHUycjZzOHpwbA%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" className="w-14 h-14 bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#FACC15] transition-all"><Instagram size={28} /></a><a href="#" className="w-14 h-14 bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#FACC15] transition-all"><Facebook size={28} /></a></div>
          </div>
          <div className="lg:col-span-3 space-y-10">
            <h5 className="text-[11px] font-black uppercase tracking-[0.5em] text-[#FACC15]">Dispatch Line</h5>
            <div className="space-y-4">
              <p className="font-black text-2xl text-white">+263 78 511 6024</p>
              <p className="text-[#FACC15] font-black underline tracking-tight">INQUIRY@CHITOWATIC.CO.ZW</p>
            </div>
          </div>
          <div className="lg:col-span-3 space-y-10">
            <h5 className="text-[11px] font-black uppercase tracking-[0.5em] text-[#FACC15]">Yard</h5>
            <div className="space-y-4 font-bold text-gray-400">
              <p>MSASA INDUSTRIAL PARK</p>
              <p>HARARE, ZIMBABWE</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {showNotification && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-[100] bg-[#111827] text-white px-10 py-5 border-l-8 border-[#FACC15] shadow-2xl flex items-center gap-5 animate-in fade-in slide-in-from-top-10 duration-500">
          <ShoppingCart className="h-6 w-6 text-[#FACC15]" />
          <span className="text-xs font-black uppercase tracking-widest leading-none">{showNotification}</span>
        </div>
      )}

      {/* Global FAB */}
      <div className="fixed bottom-10 right-10 z-[300]">
        <button onClick={() => navigateTo('inquiry')} className="bg-[#FACC15] text-[#111827] h-24 w-24 shadow-[0_20px_50px_rgba(250,204,21,0.5)] hover:scale-110 transition-all flex flex-col items-center justify-center border-[6px] border-[#111827] group active:scale-95">
          <ShoppingCart className="h-8 w-8 group-hover:rotate-12 transition-transform" />
          <span className="text-[9px] font-black uppercase mt-1 tracking-tighter">My List</span>
          {inquiryList.length > 0 && <span className="absolute top-2 right-2 bg-red-600 text-white w-6 h-6 rounded-full border-2 border-[#111827] flex items-center justify-center text-[10px] font-black">{inquiryList.length}</span>}
        </button>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;900&display=swap');
        body { font-family: 'Montserrat', sans-serif; background-color: #F2F4F7; overflow-x: hidden; }
        @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 50s linear infinite; display: flex; width: fit-content; }
        .animate-spin-slow { animation: spin 15s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse-slow { 0%, 100% { opacity: 0.9; transform: scale(1.05); } 50% { opacity: 1; transform: scale(1.02); } }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; height: 36px; width: 28px; background: #FACC15; cursor: pointer; border: 4px solid #111827; box-shadow: 0 4px 15px rgba(0,0,0,0.3); transition: all 0.2s ease; border-radius: 2px; }
      `}</style>
    </div>
  );
};

export default App;
