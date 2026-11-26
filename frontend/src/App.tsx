import { LucideIcon } from './components/LucideIcon';
import { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Header';
import { OfficialAlertTicker } from './components/OfficialAlertTicker';
import { HeroSection } from './components/HeroSection';
import { CivicHubGrid } from './components/CivicHubGrid';
import { LiveMandiTicker } from './components/LiveMandiTicker';
import { FeaturedEnterprises } from './components/FeaturedEnterprises';
import { JobsBoardSection } from './components/JobsBoardSection';
import { GovtSchemesSection } from './components/GovtSchemesSection';
import { PanchayatNoticeStrip } from './components/PanchayatNoticeStrip';
import { VillageGallerySlider } from './components/VillageGallerySlider';
import { Footer } from './components/Footer';
import { VillageGraffitiBackdrop } from './components/WarliWallGraffiti';
import { InstallPwaBanner } from './components/InstallPwaBanner';

// Route-Based Code Splitting via React.lazy
import type { UserProfileData } from './pages/ProfilePage';
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const BusinessesPage = lazy(() => import('./pages/BusinessesPage').then(m => ({ default: m.BusinessesPage })));
const BusinessDetailPage = lazy(() => import('./pages/BusinessDetailPage').then(m => ({ default: m.BusinessDetailPage })));
const JobsPage = lazy(() => import('./pages/JobsPage').then(m => ({ default: m.JobsPage })));
const SchemesPage = lazy(() => import('./pages/SchemesPage').then(m => ({ default: m.SchemesPage })));
const SchemeDetailPage = lazy(() => import('./pages/SchemeDetailPage').then(m => ({ default: m.SchemeDetailPage })));
const KrishiPage = lazy(() => import('./pages/KrishiPage').then(m => ({ default: m.KrishiPage })));
const ShikshaPage = lazy(() => import('./pages/ShikshaPage').then(m => ({ default: m.ShikshaPage })));
const ShikshaDetailPage = lazy(() => import('./pages/ShikshaDetailPage').then(m => ({ default: m.ShikshaDetailPage })));
const TransportPage = lazy(() => import('./pages/TransportPage').then(m => ({ default: m.TransportPage })));
const BlogsPage = lazy(() => import('./pages/BlogsPage').then(m => ({ default: m.BlogsPage })));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage').then(m => ({ default: m.BlogDetailPage })));
const WriteBlogPage = lazy(() => import('./pages/WriteBlogPage').then(m => ({ default: m.WriteBlogPage })));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage').then(m => ({ default: m.MarketplacePage })));
const AnnouncementsPage = lazy(() => import('./pages/AnnouncementsPage').then(m => ({ default: m.AnnouncementsPage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then(m => ({ default: m.EventsPage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then(m => ({ default: m.GalleryPage })));
const EmergencyPage = lazy(() => import('./pages/EmergencyPage').then(m => ({ default: m.EmergencyPage })));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage').then(m => ({ default: m.ReviewsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then(m => ({ default: m.AdminPage })));
const TransparencyPage = lazy(() => import('./pages/TransparencyPage').then(m => ({ default: m.TransparencyPage })));
const AboutAsgaonPage = lazy(() => import('./pages/AboutAsgaonPage').then(m => ({ default: m.AboutAsgaonPage })));
const LocalServicesPage = lazy(() => import('./pages/LocalServicesPage').then(m => ({ default: m.LocalServicesPage })));

import { PageSuspenseFallback } from './components/SkeletonLoaders';

// Modals
import { LoginModal } from './components/LoginModal';
import { GuestUpgradeModal } from './components/GuestUpgradeModal';
import { PushNotificationPrompt } from './components/PushNotificationPrompt';
import { RegisterShopModal } from './components/RegisterShopModal';
import { PostJobModal } from './components/PostJobModal';
import { DetailModal } from './components/DetailModal';
import { VillageMasterMapModal } from './components/VillageMasterMapModal';
import { SuprabhatCard } from './components/SuprabhatCard';
import { SchemeEligibilityModal } from './components/SchemeEligibilityModal';
import type { Business, Job, Scheme, MandiPrice } from './types';
import { api } from './services/api';
import { useSEO } from './hooks/useSEO';
import { useLanguage } from './context/LanguageContext';
import { getHomeSeoMetadata } from './utils/homeSeoData';
import { ASGAON_VILLAGE_PROFILE, LOCAL_SERVICE_GUIDES } from './data/localSeoPagesData';

const DEFAULT_GUEST_USER: UserProfileData = {
  fullName: 'Guest Visitor',
  phone: '',
  role: 'CITIZEN',
  ward: 'Ward 2 (Gaothan)',
  village: 'Asgaon, Pauni (PIN 441910)',
  isLoggedIn: false,
  avatarInitials: 'GV',
  occupation: 'Guest Surfer'
};

export function App() {
  const { lang } = useLanguage();
  // URL-driven navigation support (e.g. /admin, /krishi, /schemes/:slug, /businesses/:slug, /shiksha/:slug, etc.)
  const getInitialNav = () => {
    const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
    if (path === 'admin' || window.location.hash === '#admin') return 'admin';
    if (path === 'transparency' || path === 'panchayat-transparency') return 'transparency';
    if (path === 'about-asgaon' || path === 'village-profile') return 'about-asgaon';
    if (path === 'services') return 'services';
    if (path.startsWith('services/')) return 'service-detail';
    if (path.startsWith('schemes/')) return 'scheme-detail';
    if (path.startsWith('businesses/')) return 'business-detail';
    if (path.startsWith('shiksha/')) return 'shiksha-detail';
    if (path === 'blogs/write' || path === 'write-blog') return 'write-blog';
    if (path.startsWith('blogs/')) return 'blog-detail';
    if (path) return path;
    return 'home';
  };

  const getInitialSlug = (prefix: string) => {
    try {
      const path = decodeURIComponent(window.location.pathname.replace(/^\/+|\/+$/g, ''));
      if (path.startsWith(prefix)) {
        return path.replace(prefix, '');
      }
    } catch {
      const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
      if (path.startsWith(prefix)) {
        return path.replace(prefix, '');
      }
    }
    return '';
  };

  const [activeNav, setActiveNav] = useState(getInitialNav);
  const [selectedSchemeSlug, setSelectedSchemeSlug] = useState<string>(() => getInitialSlug('schemes/'));
  const [selectedBusinessSlug, setSelectedBusinessSlug] = useState<string>(() => getInitialSlug('businesses/'));
  const [selectedShikshaSlug, setSelectedShikshaSlug] = useState<string>(() => getInitialSlug('shiksha/'));
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string>(() => getInitialSlug('blogs/'));
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string>(() => getInitialSlug('services/'));

  // Dynamic SEO Configuration for Google Search Console and social bots
  const getPageSEO = () => {
    switch (activeNav) {
      case 'schemes':
        return {
          title: 'शासकीय योजना दालन (घरकुल, लाडकी बहीण, पीएम किसान)',
          description: 'आसगाव - महाराष्ट्र व केंद्र शासनाच्या सर्व सक्रिय योजना, पात्रता व थेट अर्ज लिंक. घरकुल, पीएम किसान व लाडकी बहीण योजना.',
          canonicalPath: '/schemes'
        };
      case 'scheme-detail':
        return {
          title: 'शासकीय योजना सविस्तर माहिती',
          description: 'आसगाव - योजनेचे थेट लाभ, आवश्यक कागदपत्रे व ऑनलाइन अर्ज प्रक्रिया.',
          canonicalPath: `/schemes/${selectedSchemeSlug || ''}`
        };
      case 'krishi':
        return {
          title: 'कृषी व बाजारभाव — आसगाव',
          description: 'पवनी कृषी उत्पन्न बाजार समिती धान, सोयाबीन, कापूस व तूर आजचे थेट बाजारभाव व कृषी सल्ला.',
          canonicalPath: '/krishi'
        };
      case 'transport':
        return {
          title: 'वाहतूक व बस — आसगाव',
          description: 'आसगाव बस थांबा — पवनी, भंडारा व नागपूर एसटी बसेस, ५०% महिला सवलत पास व स्थानिक वाहतूक.',
          canonicalPath: '/transport'
        };
      case 'businesses':
        return {
          title: 'स्थानिक दुकाने — आसगाव',
          description: 'आसगाव परिसरातील सर्व प्रमाणित स्थानिक दुकाने, कृषी केंद्र, किराणा, दवाखाने व व्यापारी संपर्क.',
          canonicalPath: '/businesses'
        };
      case 'reviews':
        return {
          title: 'नागरिक अभिप्राय — आसगाव',
          description: 'आसगाव परिसरातील दुकाने, कृषी केंद्र, दवाखाने व सेवांचे गावकऱ्यांनी दिलेले थेट अभिप्राय व मानांकन.',
          canonicalPath: '/reviews'
        };
      case 'jobs':
        return {
          title: 'रोजगार मंच — आसगाव',
          description: 'आसगाव रोजगार मंच — शेती मजूर, ट्रॅक्टर चालक, कारागीर व स्थानिक रोजगाराच्या संधी.',
          canonicalPath: '/jobs'
        };
      case 'shiksha':
        return {
          title: 'शिक्षण व शाळा — आसगाव',
          description: 'आसगाव जिल्हा परिषद शाळा, शिष्यवृत्ती, स्पर्धा परीक्षा वाचनालय व उच्च शिक्षण मार्गदर्शन.',
          canonicalPath: '/shiksha'
        };
      case 'announcements':
        return {
          title: 'ग्राम सूचना — आसगाव',
          description: 'आसगाव ग्रामपंचायत अधिकृत सूचना फलक — ग्रामसभा ठराव, कर पावती व विकासकामे.',
          canonicalPath: '/announcements'
        };
      case 'events':
        return {
          title: 'गावातील कार्यक्रम — आसगाव',
          description: 'आसगाव खंडोबा जत्रा, सार्वजनिक उत्सव, पोळा व सांस्कृतिक कार्यक्रम दिनदर्शिका.',
          canonicalPath: '/events'
        };
      case 'marketplace':
        return {
          title: 'ग्राम बाजार — आसगाव',
          description: 'आसगाव शेतीमाल, दुभती जनावरे, ट्रॅक्टर व स्थानिक उत्पादनांची थेट खरेदी-विक्री.',
          canonicalPath: '/marketplace'
        };
      case 'blogs':
        return {
          title: 'माहिती लेख व ब्लॉग — आसगाव',
          description: 'आसगाव गावकऱ्यांचे अनुभव, कृषी यशोगाथा, शासकीय मार्गदर्शन व लोकवार्ता.',
          canonicalPath: '/blogs'
        };
      case 'emergency':
        return {
          title: 'आपत्कालीन सेवा — आसगाव',
          description: 'आसगाव आपत्कालीन सेवा — रुग्णवाहिका, पोलीस, अग्निशामक, सर्पमित्र व महावितरण २४/७ थेट संपर्क.',
          canonicalPath: '/emergency'
        };
      case 'admin':
        return {
          title: 'प्रशासन पॅनेल — आसगाव',
          description: 'आसगाव ग्राम माहिती मंच प्रशासकीय व्यवस्थापन कक्ष.',
          canonicalPath: '/admin'
        };
      case 'transparency':
        return {
          title: 'ग्राम पारदर्शकता व १५ वा वित्त आयोग निधी — आसगाव ग्रामपंचायत',
          description: 'आसगाव ग्रामपंचायत १५ वा वित्त आयोग विकास निधी वाटप, ई-ग्रामस्वराज मंजूर कामे (GPDP) व नागरी सामाजिक अंकेक्षण (Social Audit) पारदर्शकता मंच.',
          canonicalPath: '/transparency'
        };
      case 'about-asgaon': {
        const isMr = lang === 'MR';
        return {
          title: isMr
            ? 'आसगाव गावाची संपूर्ण माहिती (पवनी, भंडारा - ४४१९१०)'
            : 'About Asgaon Village (Pauni, Bhandara - 441910) Profile',
          description: isMr ? ASGAON_VILLAGE_PROFILE.overviewMr : ASGAON_VILLAGE_PROFILE.overviewEn,
          keywords: 'Asgaon, Asgaon PIN 441910, Pauni Taluka, Bhandara, आसगाव ग्रामपंचायत, आसगाव गावाची माहिती',
          canonicalPath: '/about-asgaon',
          structuredData: [
            {
              '@context': 'https://schema.org',
              '@type': 'Place',
              name: 'Asgaon Village, Pauni, Bhandara',
              geo: {
                '@type': 'GeoCoordinates',
                latitude: ASGAON_VILLAGE_PROFILE.latitude,
                longitude: ASGAON_VILLAGE_PROFILE.longitude
              },
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Asgaon',
                addressRegion: 'Maharashtra',
                postalCode: '441910',
                addressCountry: 'IN'
              }
            },
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: ASGAON_VILLAGE_PROFILE.faqs.map((f) => ({
                '@type': 'Question',
                name: isMr ? f.qMr : f.qEn,
                acceptedAnswer: { '@type': 'Answer', text: isMr ? f.aMr : f.aEn }
              }))
            }
          ]
        };
      }
      case 'services':
        return {
          title: lang === 'MR'
            ? 'नागरी सेवा, ७/१२ सातबारा व ग्रामपंचायत दाखले — आसगाव'
            : 'Citizen Services, 7/12 Satbara & Certificate Guides — Asgaon',
          description: lang === 'MR'
            ? 'आसगाव गावकऱ्यांसाठी ७/१२ सातबारा, जन्म-मृत्यू-रहिवासी दाखला, घरपट्टी कर, रेशन कार्ड e-KYC व महा-ई-सेवा अर्जांची संपूर्ण माहिती.'
            : 'Step-by-step official guides for 7/12 Satbara, Gram Panchayat certificates, Gharpatti tax, Ration Card e-KYC, and Maha-e-Seva in Asgaon.',
          keywords: 'Asgaon services, 7/12 Satbara Asgaon, Asgaon Gram Panchayat certificate, ration card eKYC Asgaon',
          canonicalPath: '/services'
        };
      case 'service-detail': {
        const isMr = lang === 'MR';
        const guide = LOCAL_SERVICE_GUIDES.find((g) => g.slug === selectedServiceSlug);
        return {
          title: guide ? (isMr ? guide.titleMr : guide.titleEn) : (isMr ? 'नागरी सेवा मार्गदर्शक — आसगाव' : 'Citizen Service Guide — Asgaon'),
          description: guide ? (isMr ? guide.descriptionMr : guide.descriptionEn) : undefined,
          keywords: guide?.keywords,
          canonicalPath: `/services/${selectedServiceSlug || ''}`,
          structuredData: guide && guide.faqs.length > 0 ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: guide.faqs.map((f) => ({
              '@type': 'Question',
              name: isMr ? f.qMr : f.qEn,
              acceptedAnswer: { '@type': 'Answer', text: isMr ? f.aMr : f.aEn }
            }))
          } : undefined
        };
      }
      default: {
        const meta = getHomeSeoMetadata(lang === 'MR');
        return {
          title: meta.title,
          description: meta.description,
          keywords: meta.keywords,
          canonicalPath: '/',
          ogImage: meta.ogImage,
          ogImageAlt: meta.ogImageAlt,
          structuredData: meta.structuredData
        };
      }
    }
  };

  useSEO(getPageSEO());
  const [currentUser, setCurrentUser] = useState<UserProfileData>(() => {
    const savedUser = localStorage.getItem('dg_user');
    const token = localStorage.getItem('dg_auth_token');
    if (savedUser && token) {
      try {
        const u = JSON.parse(savedUser);
        const role = (u.roles && u.roles.length > 0) ? u.roles[0].replace('ROLE_', '') : (u.role || 'CITIZEN');
        const name = u.fullName || u.username || 'Google Citizen';
        const phone = u.phone || '';
        return {
          fullName: name,
          phone,
          role,
          ward: u.ward || 'Ward 2 (Gaothan)',
          village: 'Asgaon, Pauni (PIN 441910)',
          isLoggedIn: true,
          avatarInitials: name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'GC',
          profileImage: u.profileImage || '',
          occupation: u.occupation || 'Asgaon Citizen',
          allowedModules: u.allowedModules || ''
        };
      } catch {
        // ignore
      }
    }
    return DEFAULT_GUEST_USER;
  });

  const [userRole, setUserRole] = useState<string | null>(() => {
    const token = localStorage.getItem('dg_auth_token');
    const savedUser = localStorage.getItem('dg_user');
    if (token && savedUser) {
      try {
        const u = JSON.parse(savedUser);
        return (u.roles && u.roles.length > 0) ? u.roles[0].replace('ROLE_', '') : (u.role || 'FARMER');
      } catch {
        return null;
      }
    }
    return null;
  });

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [mandiPrices, setMandiPrices] = useState<MandiPrice[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isServerWaking, setIsServerWaking] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    const handleWaking = () => setIsServerWaking(true);
    const handleReady = () => setIsServerWaking(false);
    window.addEventListener('dg:server-waking', handleWaking);
    window.addEventListener('dg:server-ready', handleReady);
    return () => {
      window.removeEventListener('dg:server-waking', handleWaking);
      window.removeEventListener('dg:server-ready', handleReady);
    };
  }, []);

  // Fetch live data exclusively from PostgreSQL backend with Skeleton loading state
  useEffect(() => {
    setIsLoadingData(true);

    // 1. Fetch businesses
    const pBiz = api.getBusinesses()
      .then((backendBiz) => {
        if (backendBiz && backendBiz.length > 0) {
          const mapped: Business[] = backendBiz.map((b: any, index: number) => ({
            id: b.id || ('b-' + index),
            name: b.name,
            slug: b.slug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            category: (b.category && b.category.name) || 'Kirana & General Stores',
            categoryId: (b.category && b.category.id) || 1,
            description: b.description || 'Verified Asgaon enterprise',
            address: b.address || 'Asgaon Market Road',
            landmark: b.landmark || 'Village Center',
            phone: b.phone || '9822104500',
            whatsapp: b.whatsapp || b.phone || '9822104500',
            openingHours: b.openingHours || '8:00 AM - 8:00 PM',
            imageUrl: b.imageUrl || 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=600&q=80',
            isVerified: b.isVerified ?? true,
            verificationBadge: b.verificationBadge || 'Verified Merchant',
            rating: Number(b.rating) || 4.8,
            ratingCount: b.ratingCount || 1,
            distanceKm: '0.4 km',
            latitude: b.latitude,
            longitude: b.longitude
          }));
          setBusinesses(mapped);
        }
      })
      .catch((err) => console.error('Failed to load businesses from database API:', err.message));

    // 2. Fetch jobs
    const pJobs = api.getJobs()
      .then((backendJobs) => {
        if (backendJobs && backendJobs.length > 0) {
          const mapped: Job[] = backendJobs.map((j: any, index: number) => ({
            id: j.id || ('j-' + index),
            title: j.title,
            slug: j.slug || j.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            employerName: j.employerName,
            employmentType: j.employmentType,
            salaryRange: j.salaryRange || 'Daily / Weekly',
            location: j.location || 'Asgaon',
            description: j.description || '',
            requirements: j.requirements || 'Experience in trade',
            contactPhone: j.contactPhone || '9822104500',
            status: j.status || 'ACTIVE',
            postedAgo: 'Recently Posted',
            expiresAt: j.expiresAt || '2026-12-31'
          }));
          setJobs(mapped);
        }
      })
      .catch((err) => console.error('Failed to load jobs from database API:', err.message));

    // 3. Fetch schemes
    const pSchemes = api.getSchemes()
      .then((backendSchemes) => {
        if (backendSchemes && backendSchemes.length > 0) {
          const mapped: Scheme[] = backendSchemes.map((s: any, index: number) => ({
            id: s.id || ('s-' + index),
            title: s.title,
            slug: s.slug || s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            category: s.category || 'farmer',
            description: s.description || '',
            benefits: s.benefits || '',
            eligibility: s.eligibility || '',
            documentsRequired: s.documentsRequired ? s.documentsRequired.split(',').map((d: string) => d.trim()) : [],
            officialUrl: s.officialUrl || 'https://aaplesarkar.mahaonline.gov.in',
            actionLabel: s.actionLabel || 'Apply on Portal'
          }));
          setSchemes(mapped);
        }
      })
      .catch((err) => console.error('Failed to load schemes from database API:', err.message));

    // 4. Fetch mandi prices
    const pMandi = api.getMandiPrices()
      .then((prices) => {
        if (prices && prices.length > 0) {
          const mapped: MandiPrice[] = prices.map((p: any, index: number) => ({
            id: p.id || index + 1,
            commodityName: p.commodityName,
            variety: p.variety || 'Standard',
            marketName: p.marketName || 'Pauni APMC',
            modalPrice: Number(p.modalPrice) || 4500,
            unit: p.unit || 'Quintal',
            priceChange: Number(p.priceChange) || 0,
            trend: Number(p.priceChange) > 0 ? 'up' : Number(p.priceChange) < 0 ? 'down' : 'stable'
          }));
          setMandiPrices(mapped);
        }
      })
      .catch((err) => console.error('Failed to load mandi prices from database API:', err.message));

    // 5. Fetch announcements
    const pAnnouncements = api.getAnnouncements()
      .then((notices) => {
        if (notices && notices.length > 0) {
          setAnnouncements(notices);
        }
      })
      .catch((err) => console.error('Failed to load announcements from database API:', err.message));

    Promise.allSettled([pBiz, pJobs, pSchemes, pMandi, pAnnouncements]).finally(() => {
      setIsLoadingData(false);
    });
  }, []);

  // Modals state
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeActionTitle, setUpgradeActionTitle] = useState('');
  const [registerShopOpen, setRegisterShopOpen] = useState(false);
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [villageMapModalOpen, setVillageMapModalOpen] = useState(false);
  const [eligibilityModalOpen, setEligibilityModalOpen] = useState(false);

  // Detail Modal state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailData, setDetailData] = useState<Business | Job | Scheme | null>(null);
  const [detailType, setDetailType] = useState<'business' | 'job' | 'scheme' | null>(null);

  // Search handler
  const handleSearch = (query: string) => {
    if (!query.trim()) return;
    const q = query.toLowerCase();
    const matchedBiz = businesses.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
    );
    const matchedJob = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q)
    );
    const matchedScheme = schemes.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );

    if (matchedBiz.length > 0) {
      setDetailData(matchedBiz[0]);
      setDetailType('business');
      setDetailModalOpen(true);
    } else if (matchedJob.length > 0) {
      setDetailData(matchedJob[0]);
      setDetailType('job');
      setDetailModalOpen(true);
    } else if (matchedScheme.length > 0) {
      setDetailData(matchedScheme[0]);
      setDetailType('scheme');
      setDetailModalOpen(true);
    } else {
      alert(`Search for "${query}": Found ${matchedBiz.length + matchedJob.length + matchedScheme.length} local results across Asgaon.`);
    }
  };

  const requireAuth = (actionTitle: string, callback: () => void) => {
    if (userRole) {
      callback();
    } else {
      setUpgradeActionTitle(actionTitle);
      setUpgradeModalOpen(true);
    }
  };

  const handleBookmark = (_item: any) => {
    // optimistic feedback is handled immediately within the component hook
  };

  const handleApplyJob = (job: Job) => {
    // If citizen is a guest, prompt them to save their profile so employer can reach them
    if (!userRole) {
      requireAuth(`save your citizen profile for "${job.title}"`, () => {});
    }
  };

  const handleSelectBusiness = (biz: Business) => {
    navigateToBusiness(biz.slug || biz.id);
  };

  const handleAddBusiness = (newBiz: Business) => {
    setBusinesses((prev) => [newBiz, ...prev]);
  };

  const handleAddJob = (newJob: Job) => {
    setJobs((prev) => [newJob, ...prev]);
  };

  // Synchronize browser URL and back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      let path = window.location.pathname.replace(/^\/+|\/+$/g, '');
      try {
        path = decodeURIComponent(path);
      } catch {
        /* fallback to raw path */
      }
      if (path === 'admin' || window.location.hash === '#admin') {
        setActiveNav('admin');
      } else if (path === 'about-asgaon' || path === 'village-profile') {
        setActiveNav('about-asgaon');
      } else if (path === 'services') {
        setSelectedServiceSlug('');
        setActiveNav('services');
      } else if (path.startsWith('services/')) {
        setSelectedServiceSlug(path.replace('services/', ''));
        setActiveNav('service-detail');
      } else if (path.startsWith('schemes/')) {
        setSelectedSchemeSlug(path.replace('schemes/', ''));
        setActiveNav('scheme-detail');
      } else if (path.startsWith('businesses/')) {
        setSelectedBusinessSlug(path.replace('businesses/', ''));
        setActiveNav('business-detail');
      } else if (path.startsWith('shiksha/')) {
        setSelectedShikshaSlug(path.replace('shiksha/', ''));
        setActiveNav('shiksha-detail');
      } else if (path === 'blogs/write' || path === 'write-blog') {
        setActiveNav('write-blog');
      } else if (path.startsWith('blogs/')) {
        setSelectedBlogSlug(path.replace('blogs/', ''));
        setActiveNav('blog-detail');
      } else if (path) {
        setActiveNav(path);
      } else {
        setActiveNav('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigateTo = (nav: string) => {
    if (nav.startsWith('services/')) {
      const slug = nav.replace('services/', '');
      setSelectedServiceSlug(slug);
      setActiveNav('service-detail');
      if (window.location.pathname !== `/${nav}`) {
        window.history.pushState(null, '', `/${nav}`);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveNav(nav);
    const targetUrl = nav === 'home' ? '/' : `/${nav}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToService = (slug?: string) => {
    if (slug) {
      setSelectedServiceSlug(slug);
      setActiveNav('service-detail');
      const targetUrl = `/services/${slug}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
    } else {
      setSelectedServiceSlug('');
      setActiveNav('services');
      if (window.location.pathname !== '/services') {
        window.history.pushState(null, '', '/services');
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToScheme = (slug: string) => {
    setSelectedSchemeSlug(slug);
    setActiveNav('scheme-detail');
    const targetUrl = `/schemes/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToBusiness = (slug: string) => {
    setSelectedBusinessSlug(slug);
    setActiveNav('business-detail');
    const targetUrl = `/businesses/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToShiksha = (slug: string) => {
    setSelectedShikshaSlug(slug);
    setActiveNav('shiksha-detail');
    const targetUrl = `/shiksha/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToBlog = (slug: string) => {
    setSelectedBlogSlug(slug);
    setActiveNav('blog-detail');
    const targetUrl = `/blogs/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToWriteBlog = () => {
    setActiveNav('write-blog');
    const targetUrl = '/blogs/write';
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    localStorage.removeItem('dg_auth_token');
    localStorage.removeItem('dg_user');
    setUserRole(null);
    setCurrentUser(DEFAULT_GUEST_USER);
    if ((window as any).google?.accounts?.id) {
      try {
        (window as any).google.accounts.id.disableAutoSelect();
      } catch (e) {
        console.warn('Google auto select disable notice:', e);
      }
    }
    navigateTo('home');
  };

  const handleLoginSuccess = (role: string, phone: string, name?: string, email?: string) => {
    setUserRole(role);
    if (!localStorage.getItem('dg_auth_token')) {
      localStorage.setItem('dg_auth_token', 'dg_session_' + Date.now());
    }
    const initials = name
      ? name.trim().split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()
      : (role.substring(0, 2).toUpperCase());
    const savedUserStr = localStorage.getItem('dg_user');
    let savedAllowedModules: string | undefined = undefined;
    if (savedUserStr) {
      try {
        const parsed = JSON.parse(savedUserStr);
        savedAllowedModules = parsed.allowedModules;
      } catch {}
    }
    const updated: UserProfileData = {
      fullName: name || (role === 'SUPER_ADMIN' ? 'Chief Super Admin' : role === 'ADMIN' ? 'Gram Sevak S. N. Jadhav' : 'Google Citizen'),
      phone: phone || '',
      role: role || 'CITIZEN',
      ward: role === 'SUPER_ADMIN' ? 'Gram Sachivalaya' : 'Ward 2 (Gaothan)',
      village: 'Asgaon, Pauni (PIN 441910)',
      isLoggedIn: true,
      avatarInitials: initials || 'GA',
      occupation: role === 'SUPER_ADMIN' ? 'Chief Super Administrator' : role === 'ADMIN' ? 'Gram Panchayat Administrator' : role === 'FARMER' ? 'Farmer & Cultivator' : role === 'BUSINESS_OWNER' ? 'Local Merchant / Shopkeeper' : 'Asgaon Citizen',
      allowedModules: savedAllowedModules
    };
    setCurrentUser(updated);
    localStorage.setItem('dg_user', JSON.stringify({
      ...updated,
      allowedModules: savedAllowedModules,
      email: email || ''
    }));
  };

  return (
    <div className={`min-h-screen bg-[var(--site-bg)] text-[#1d1b16] flex flex-col font-sans relative ${
      activeNav === 'admin' ? 'h-screen overflow-hidden' : ''
    }`}>
      {/* Authentic Village Folk Art Graffiti Backdrop */}
      {activeNav !== 'admin' && <VillageGraffitiBackdrop />}

      {/* 1. Header with dynamic navigation (Public Citizen Pages Only) */}
      {activeNav !== 'admin' && (
        <Header
          activeNav={activeNav}
          setActiveNav={(nav) => navigateTo(nav)}
          onOpenLogin={() => setLoginModalOpen(true)}
          onSearch={handleSearch}
          userRole={userRole}
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      )}

      {/* Floating Server Wake-up notification */}
      {isServerWaking && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-stone-950 text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2 border border-amber-300">
          <LucideIcon name="sync" className="text-base animate-spin" />
          <span>कृपया क्षणभर प्रतीक्षा करा..</span>
        </div>
      )}

      {/* Main Container - Fullscreen edge-to-edge for Admin; Containerized with top header padding for Citizens */}
      <main className={`flex-1 w-full ${
        activeNav === 'admin' ? 'p-0 max-w-none h-full overflow-hidden' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-16 sm:pt-20 md:pt-28'
      }`}>
        {/* 2. Marquee Campaign Official Alert Ticker (Hidden in Admin mode) */}
        {activeNav !== 'admin' && (
          <OfficialAlertTicker
            onViewAllGazettes={() => setActiveNav('announcements')}
            alerts={announcements}
          />
        )}

        {/* 3. Page Router with Code Splitting */}
        <Suspense fallback={<PageSuspenseFallback />}>
          {activeNav === 'profile' && (
          <ProfilePage
            currentUser={currentUser}
            onUpdateUser={(updated) => {
              setCurrentUser(updated);
              localStorage.setItem('dg_user', JSON.stringify(updated));
            }}
            onNavigateHome={() => navigateTo('home')}
            onOpenLoginModal={() => setLoginModalOpen(true)}
            onLogout={handleLogout}
            schemes={schemes}
            businesses={businesses}
            jobs={jobs}
            onOpenRegisterShop={() => setRegisterShopOpen(true)}
            onOpenPostJob={() => setPostJobOpen(true)}
            onSelectBusinessSlug={navigateToBusiness}
          />
        )}

        {activeNav === 'businesses' && (
          <BusinessesPage
            businesses={businesses}
            onSelectBusiness={handleSelectBusiness}
            onRegisterShop={() => setRegisterShopOpen(true)}
            onNavigateHome={() => navigateTo('home')}
            onSelectBusinessSlug={navigateToBusiness}
          />
        )}

        {activeNav === 'business-detail' && (
          <BusinessDetailPage
            slug={selectedBusinessSlug}
            businesses={businesses}
            onNavigateBack={() => navigateTo('businesses')}
            onSelectBusiness={navigateToBusiness}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'jobs' && (
          <JobsPage
            jobs={jobs}
            onApplyJob={handleApplyJob}
            onPostJob={() => setPostJobOpen(true)}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'schemes' && (
          <SchemesPage
            schemes={schemes}
            isLoading={isLoadingData}
            onBookmarkScheme={handleBookmark}
            onNavigateHome={() => navigateTo('home')}
            onSelectScheme={navigateToScheme}
          />
        )}

        {activeNav === 'scheme-detail' && (
          <SchemeDetailPage
            slug={selectedSchemeSlug}
            schemes={schemes}
            onNavigateBack={() => navigateTo('schemes')}
            onSelectScheme={navigateToScheme}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'krishi' && (
          <KrishiPage
            mandiPrices={mandiPrices}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'shiksha' && (
          <ShikshaPage
            onNavigateHome={() => navigateTo('home')}
            onSelectShikshaSlug={navigateToShiksha}
          />
        )}

        {activeNav === 'shiksha-detail' && (
          <ShikshaDetailPage
            slug={selectedShikshaSlug}
            onNavigateBack={() => navigateTo('shiksha')}
            onSelectShiksha={navigateToShiksha}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'transport' && (
          <TransportPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateToAdmin={() => navigateTo('admin')}
          />
        )}

        {activeNav === 'blogs' && (
          <BlogsPage
            onSelectBlogSlug={navigateToBlog}
            onNavigateHome={() => navigateTo('home')}
            onNavigateToWriteBlog={navigateToWriteBlog}
            currentUser={currentUser ? {
              fullName: currentUser.fullName,
              ward: currentUser.ward,
              role: currentUser.role,
              isLoggedIn: currentUser.isLoggedIn
            } : undefined}
            onRequireLogin={() => setLoginModalOpen(true)}
          />
        )}

        {activeNav === 'write-blog' && (
          <WriteBlogPage
            onNavigateBack={() => navigateTo('blogs')}
            onNavigateHome={() => navigateTo('home')}
            onPublishSuccess={(slug) => navigateToBlog(slug)}
            currentUser={currentUser ? {
              fullName: currentUser.fullName,
              ward: currentUser.ward,
              role: currentUser.role,
              isLoggedIn: currentUser.isLoggedIn
            } : undefined}
            onRequireLogin={() => setLoginModalOpen(true)}
          />
        )}

        {activeNav === 'blog-detail' && (
          <BlogDetailPage
            slug={selectedBlogSlug}
            onNavigateBack={() => navigateTo('blogs')}
            onSelectBlog={navigateToBlog}
            onNavigateHome={() => navigateTo('home')}
            currentUser={currentUser ? {
              fullName: currentUser.fullName,
              ward: currentUser.ward,
              role: currentUser.role,
              isLoggedIn: currentUser.isLoggedIn
            } : undefined}
            onRequireLogin={() => setLoginModalOpen(true)}
            onWriteBlog={navigateToWriteBlog}
          />
        )}

        {activeNav === 'marketplace' && (
          <MarketplacePage
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'announcements' && (
          <AnnouncementsPage
            announcements={announcements}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'events' && (
          <EventsPage
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'gallery' && (
          <GalleryPage
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'emergency' && (
          <EmergencyPage
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'reviews' && (
          <ReviewsPage
            businesses={businesses}
            onNavigateHome={() => navigateTo('home')}
            onSelectBusiness={(biz) => navigateToBusiness(biz.slug || biz.id)}
            onSelectBusinessSlug={(slug) => navigateToBusiness(slug)}
          />
        )}

        {activeNav === 'admin' && (
          <AdminPage
            currentUser={currentUser}
            onLoginAsAdmin={(role, phone, name) => {
              handleLoginSuccess(role, phone, name);
            }}
            onExit={() => navigateTo('home')}
            onLogout={() => {
              handleLogout();
              navigateTo('home');
            }}
          />
        )}

        {activeNav === 'transparency' && (
          <TransparencyPage
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {activeNav === 'about-asgaon' && (
          <AboutAsgaonPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateToModule={navigateTo}
          />
        )}

        {(activeNav === 'services' || activeNav === 'service-detail') && (
          <LocalServicesPage
            slug={activeNav === 'service-detail' ? selectedServiceSlug : undefined}
            onNavigateHome={() => navigateTo('home')}
            onNavigateToService={navigateToService}
            onNavigateToAbout={() => navigateTo('about-asgaon')}
          />
        )}
        </Suspense>

        {(activeNav === 'home' || activeNav === 'all') && (
          <div className="flex flex-col gap-8 sm:gap-10">
            {/* Hero & Universal Discovery Hub Slider */}
            <HeroSection
              onSearch={handleSearch}
              onTagClick={(tag) => handleSearch(tag)}
              onNavigate={(destination) => {
                setActiveNav(destination);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Daily Morning Village Card & WhatsApp Status Generator */}
            <SuprabhatCard
              onExploreMandi={() => {
                const el = document.getElementById('krishi');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else setActiveNav('krishi');
              }}
            />

            {/* Live Village Action Hub & Real-Time Pulse */}
            <CivicHubGrid
              onSelectModule={(moduleId) => {
                setActiveNav(moduleId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenRegisterShop={() => setRegisterShopOpen(true)}
              onOpenPostJob={() => setPostJobOpen(true)}
              mandiPrices={mandiPrices}
            />

            {/* Aesthetic Village Photo Gallery Slider */}
            <VillageGallerySlider
              onViewAll={() => {
                setActiveNav('gallery');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Live Mandi Bhaav Ticker */}
            <div id="krishi" className="scroll-mt-28">
              <LiveMandiTicker
                prices={mandiPrices}
                isLoading={isLoadingData}
                onViewAllMandi={() => setActiveNav('krishi')}
              />
            </div>

            {/* Featured Village Enterprises */}
            <FeaturedEnterprises
              businesses={businesses}
              isLoading={isLoadingData}
              onRegisterShop={() => setRegisterShopOpen(true)}
              onSelectBusiness={(biz) => navigateToBusiness(biz.slug || biz.id)}
            />

            {/* Gramin Rojgar Manch */}
            <JobsBoardSection
              jobs={jobs}
              isLoading={isLoadingData}
              onPostJob={() => setPostJobOpen(true)}
              onApplyJob={handleApplyJob}
            />

            {/* Sarkari Yojana Guidance Desk */}
            <GovtSchemesSection
              schemes={schemes}
              isLoading={isLoadingData}
              onOpenCSC={() => navigateTo('schemes')}
              onSaveScheme={handleBookmark}
              onSelectScheme={navigateToScheme}
              onOpenEligibilityFinder={() => setEligibilityModalOpen(true)}
            />

            {/* Official Notice Strip */}
            <PanchayatNoticeStrip />
          </div>
        )}
      </main>

      {/* 4. Civic Footer (Public Citizen Pages Only) */}
      {activeNav !== 'admin' && <Footer onNavigate={navigateTo} />}

      {/* Interactive Modals */}

      {loginModalOpen && (
        <LoginModal
          isOpen={loginModalOpen}
          onClose={() => setLoginModalOpen(false)}
          onLoginSuccess={(role, phone, name, email) => {
            handleLoginSuccess(role, phone, name, email);
            setLoginModalOpen(false);
          }}
        />
      )}

      <GuestUpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        onProceedToLogin={() => {
          setUpgradeModalOpen(false);
          setLoginModalOpen(true);
        }}
        actionTitle={upgradeActionTitle}
      />

      <RegisterShopModal
        isOpen={registerShopOpen}
        onClose={() => setRegisterShopOpen(false)}
        onAddBusiness={handleAddBusiness}
      />

      <PostJobModal
        isOpen={postJobOpen}
        onClose={() => setPostJobOpen(false)}
        onAddJob={handleAddJob}
      />

      <DetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        data={detailData}
        type={detailType}
        onBookmark={handleBookmark}
      />

      {/* 3-Step Scheme Eligibility Finder Modal */}
      <SchemeEligibilityModal
        isOpen={eligibilityModalOpen}
        onClose={() => setEligibilityModalOpen(false)}
        onSelectSchemeSlug={(slug) => {
          setEligibilityModalOpen(false);
          navigateToScheme(slug);
        }}
      />

      {/* Polite Push Notification Prompt for Unsubscribed Citizens */}
      {activeNav !== 'admin' && (
        <PushNotificationPrompt
          currentUser={currentUser}
          userRole={userRole}
          onSubscribedChange={(val) => {
            window.dispatchEvent(new CustomEvent('dg:push-status-changed', { detail: { isSubscribed: val } }));
          }}
        />
      )}

      {/* Circular Theme-Colored Floating Action Button: Village GIS Master Map (Homepage Only) */}
      {(activeNav === 'home' || activeNav === 'all') && (
        <div className="fixed bottom-6 right-5 sm:right-6 z-40 flex flex-col items-center gap-1.5 pointer-events-none">
          {/* Text floating above the button without background */}
          <span className="text-[11px] font-extrabold text-emerald-950 tracking-tight whitespace-nowrap select-none drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)]">
            {lang === 'MR' ? 'गाव नकाशा 🗺️' : 'Village Map 🗺️'}
          </span>

          {/* Circular Button matching Theme Color */}
          <button
            type="button"
            onClick={() => setVillageMapModalOpen(true)}
            className="w-13 h-13 rounded-full bg-emerald-800 hover:bg-emerald-900 active:scale-95 text-white shadow-xl shadow-emerald-950/25 border-2 border-white flex items-center justify-center transition-all cursor-pointer select-none group pointer-events-auto"
            aria-label={lang === 'MR' ? 'गाव नकाशा पहा' : 'View Village Map'}
            title={lang === 'MR' ? 'गाव नकाशा पहा' : 'View Village Map'}
          >
            <LucideIcon name="location_on" className="text-[22px] text-white group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* Installable PWA Prompt Banner for Android / iOS */}
      <InstallPwaBanner />

      {/* Master Village GIS Map Modal */}
      <VillageMasterMapModal
        isOpen={villageMapModalOpen}
        onClose={() => setVillageMapModalOpen(false)}
        businesses={businesses}
        onSelectBusiness={(biz) => {
          setVillageMapModalOpen(false);
          navigateToBusiness(biz.slug || biz.id);
        }}
      />
    </div>
  );
}

export default App;
