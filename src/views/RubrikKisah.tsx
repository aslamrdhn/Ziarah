import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ScrollText, 
  Search, 
  MapPin, 
  Bookmark, 
  BookmarkCheck, 
  ExternalLink,
  ChevronRight,
  Clock,
  PlusCircle,
  Lock,
  Heart,
  Copy,
  CheckCircle2,
  MessageSquareHeart,
  Loader2,
  BookOpenCheck,
  AlertCircle,
  ShieldCheck,
  ArrowDown
} from 'lucide-react';
import { useSites } from '../context/SiteContext';
import { TOTAL_SITES_COUNT } from '../data/initialSites';
import { Link } from 'react-router-dom';
import { auth, db, handleFirestoreError, OperationType, isUserAdmin, getRemainingSubmissionCooldown, recordSubmissionCooldown } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, limit } from 'firebase/firestore';
import { QrisPaymentCard } from '../components/QrisPaymentCard';
import { OFFICIAL_QRIS_STATIC_PAYLOAD } from '../lib/qris';
import { TransferProofUploadField } from '../components/TransferProofUploadField';
import {
  CompressedReceiptResult,
  CuratedMunajatItem,
  GENERAL_MUNAJAT_PRAYERS,
  getStoredAamiinMap,
  incrementStoredAamiin,
  saveVerifiedDonationRecord,
  submitDonationWithPrivateProof,
  useVerifiedDonationUnlock,
} from '../lib/transferProof';
import { sanitizePlainText, sanitizeDonationAmount } from '../lib/sanitize';
import { useSiteCopy, ADMIN_WHATSAPP_NUMBER } from '../lib/siteCopy';
import { renderFormattedText, stripMarkdownAsterisks } from '../lib/formatText';
import { StoryShareCardButton } from '../components/StoryShareCardButton';
import {
  CURATED_RUBRIK_ENTRIES,
  type RubrikItem,
  type RubrikVerificationLevel,
} from '../data/curatedRubrik';

export type { RubrikItem, RubrikVerificationLevel };

const getVerificationLabel = (level?: RubrikVerificationLevel): string | null => {
  if (level === 'fakta_sejarah') return 'Fakta Sejarah';
  if (level === 'riwayat_tutur') return 'Riwayat Tutur';
  if (level === 'doa_bersumber') return 'Doa Bersumber';
  return null;
};

const isSafeHttpUrl = (url?: string): url is string => {
  if (!url) return false;
  return /^https?:\/\//i.test(url.trim());
};

const isNumberedSectionHeading = (block: string): boolean => {
  const trimmed = block.trim();
  return /^\d+\.\s+.+$/.test(trimmed) && trimmed.length <= 100;
};

export interface RubrikGateSettings {
  lockEnabled: boolean;
  freeSampleCount: number;
  minDonationAmount: number;
  bannerTitle: string;
  bannerDescription: string;
  pinnedFreeArticleIds: string[];
  customArticles: RubrikItem[];
  deletedArticleIds?: string[];
  requireManualVerification?: boolean;
}

export const DEFAULT_RUBRIK_GATE_SETTINGS: RubrikGateSettings = {
  lockEnabled: true,
  freeSampleCount: 2,
  minDonationAmount: 10000,
  bannerTitle: 'Khazanah Kisah Rahasia, Manuskrip & Hikmah Karomah',
  bannerDescription:
    'Sebagai contoh kurasi sejarah & sanad, 2 tulisan pilihan dibuka secara gratis untuk Anda baca penuh. Seluruh naskah lainnya dikunci dalam Khazanah Khusus dan dapat dibuka dengan Infaq Operasional & Pemeliharaan Digital untuk Penjagaan Arsip Digital & Penyebaran Riwayat Auliya Nusantara.',
  pinnedFreeArticleIds: [
    'rubrik-guru-sekumpul-martapura-untold',
    'rubrik-ulama-3-untold',
    'rubrik-sekumpul-adab',
    'rubrik-wali-songo-strategy',
  ],
  customArticles: [],
  deletedArticleIds: [],
  requireManualVerification: false,
};

const RUBRIK_DECOY_PACKAGES = [
  {
    amount: 10000,
    title: 'Infaq Pembuka Khazanah',
    badge: '',
    description: 'Membuka akses bacaan kisah ini & membantu dokumentasi jejak ulama',
  },
  {
    amount: 25000,
    title: 'Infaq Operasional & Pemeliharaan Digital',
    badge: 'Paling Banyak Dipilih',
    description: `Membuka SELURUH kisah rahasia, karomah & manuskrip di semua ${TOTAL_SITES_COUNT}+ makam pada perangkat ini`,
  },
  {
    amount: 50000,
    title: 'Infaq Operasional Utama',
    badge: 'Keberkahan Utama',
    description: 'Membuka seluruh khazanah selamanya di perangkat ini + menitipkan hajat di Dinding Munajat Peziarah',
  },
] as const;

interface RubrikKisahProps {
  savedArticles?: string[];
  onToggleSaveArticle?: (id: string) => void;
  onOpenKontribusi?: (initialTab?: 'baru' | 'karomah' | 'rubrik' | 'doa') => void;
}

export const RubrikKisah: React.FC<RubrikKisahProps> = ({
  savedArticles: propSavedArticles,
  onToggleSaveArticle,
  onOpenKontribusi
}) => {
  const { sites, ensureFullSitesLoaded } = useSites();
  const { copy } = useSiteCopy();

  useEffect(() => {
    void ensureFullSitesLoaded();
  }, [ensureFullSitesLoaded]);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [localSaved, setLocalSaved] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('savedRubrik') || '[]');
    } catch {
      return [];
    }
  });
  const [approvedCommunityRubrik, setApprovedCommunityRubrik] = useState<RubrikItem[]>([]);
  const [activeStoryModal, setActiveStoryModal] = useState<RubrikItem | null>(null);
  const [unlockModalArticle, setUnlockModalArticle] = useState<RubrikItem | null>(null);
  const [readingFontSize, setReadingFontSize] = useState<'base' | 'lg' | 'xl'>('base');

  const decreaseFontSize = () => {
    setReadingFontSize(prev => (prev === 'xl' ? 'lg' : 'base'));
  };

  const increaseFontSize = () => {
    setReadingFontSize(prev => (prev === 'base' ? 'lg' : 'xl'));
  };

  const readerParagraphFontClass =
    readingFontSize === 'xl'
      ? 'text-xl leading-relaxed'
      : readingFontSize === 'lg'
      ? 'text-lg leading-relaxed'
      : 'text-base leading-relaxed';

  // Gate & Donation state
  const [gateSettings, setGateSettings] = useState<RubrikGateSettings>(DEFAULT_RUBRIK_GATE_SETTINGS);
  const rubrikMinAmount = Math.max(
    2000,
    gateSettings.minDonationAmount !== 10000
      ? gateSettings.minDonationAmount
      : copy.rubrikLockAmount || 10000
  );
  const [bankDetails, setBankDetails] = useState({
    bankName: 'Bank BCA',
    accountNumber: '5470-0856-08',
    accountHolder: 'ARIF NURACHMAN HAKIM',
    qrisImageUrl: '',
    qrisPayload: OFFICIAL_QRIS_STATIC_PAYLOAD,
  });

  const {
    isUnlocked: hasDonated,
    isPendingAdmin,
    referenceCode: verifiedRefCode,
  } = useVerifiedDonationUnlock(undefined, Boolean(gateSettings.requireManualVerification));

  // Unlock modal form state
  const [selectedNominal, setSelectedNominal] = useState<number>(25000);
  const [customNominalInput, setCustomNominalInput] = useState<string>('');
  const [prayerIntent, setPrayerIntent] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Transfer Bank'>('QRIS');
  const [senderAccount, setSenderAccount] = useState<string>('');
  const [receipt, setReceipt] = useState<CompressedReceiptResult | null>(null);
  const [agreedToAkad, setAgreedToAkad] = useState<boolean>(false);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [unlockSuccessState, setUnlockSuccessState] = useState<boolean>(false);
  const [copiedBank, setCopiedBank] = useState<boolean>(false);
  const [isSubmittingDonation, setIsSubmittingDonation] = useState<boolean>(false);

  // Recent Munajat & Aamiin ticker state
  const [recentMunajat, setRecentMunajat] = useState<CuratedMunajatItem[]>([]);
  const [aamiinMap, setAamiinMap] = useState<Record<string, number>>(() => getStoredAamiinMap());

  const savedArticles = propSavedArticles ?? localSaved;
  const isAdmin = isUserAdmin(auth.currentUser);

  const handleAamiinClick = (itemId: string) => {
    setAamiinMap(incrementStoredAamiin(itemId));
  };

  const toggleSaveArticle = (id: string) => {
    if (onToggleSaveArticle) {
      onToggleSaveArticle(id);
    } else {
      setLocalSaved(prev => {
        const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
        localStorage.setItem('savedRubrik', JSON.stringify(next));
        return next;
      });
    }
  };

  // Subscribe to /settings/infaq for dynamic Rubrik gate & bank configuration + recent donations for Munajat ticker
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'infaq'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setBankDetails({
            bankName: d.bankName || 'Bank BCA',
            accountNumber: d.accountNumber || '5470-0856-08',
            accountHolder: d.accountHolder || 'ARIF NURACHMAN HAKIM',
            qrisImageUrl: d.qrisImageUrl || '',
            qrisPayload: d.qrisPayload || OFFICIAL_QRIS_STATIC_PAYLOAD,
          });
          if (d.rubrikGate) {
            const rg = d.rubrikGate;
            const minAmt = typeof rg.minDonationAmount === 'number' && rg.minDonationAmount >= 10000
              ? rg.minDonationAmount
              : DEFAULT_RUBRIK_GATE_SETTINGS.minDonationAmount;
            setGateSettings({
              lockEnabled: rg.lockEnabled !== undefined ? Boolean(rg.lockEnabled) : DEFAULT_RUBRIK_GATE_SETTINGS.lockEnabled,
              freeSampleCount: typeof rg.freeSampleCount === 'number' ? rg.freeSampleCount : DEFAULT_RUBRIK_GATE_SETTINGS.freeSampleCount,
              minDonationAmount: minAmt,
              bannerTitle: rg.bannerTitle || DEFAULT_RUBRIK_GATE_SETTINGS.bannerTitle,
              bannerDescription: rg.bannerDescription || DEFAULT_RUBRIK_GATE_SETTINGS.bannerDescription,
              pinnedFreeArticleIds: Array.isArray(rg.pinnedFreeArticleIds) ? rg.pinnedFreeArticleIds : DEFAULT_RUBRIK_GATE_SETTINGS.pinnedFreeArticleIds,
              customArticles: Array.isArray(rg.customArticles) ? rg.customArticles : [],
              deletedArticleIds: Array.isArray(rg.deletedArticleIds) ? rg.deletedArticleIds : [],
              requireManualVerification: Boolean(rg.requireManualVerification),
            });
          }
        }
      },
      () => {}
    );

    const unsubDonations = onSnapshot(
      query(collection(db, 'donations'), where('status', 'in', ['confirmed', 'verified']), limit(50)),
      (snapshot) => {
        const fetched: CuratedMunajatItem[] = snapshot.docs
          .filter((docSnap) => {
            const d = docSnap.data();
            return (d.status === 'verified' || d.status === 'confirmed') && d.showPublicly !== false;
          })
          .map((docSnap, idx) => {
            const d = docSnap.data();
            const ts = d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now() - idx * 60000;
            const dateLabel = d.createdAt?.toDate
              ? d.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
              : 'Baru saja';
            return {
              id: docSnap.id,
              donorName: d.isAnonymous ? 'Hamba Allah' : (d.donorName || 'Hamba Allah'),
              amount: Number(d.amount) || 25000,
              programTitle: d.programTitle || 'Penjagaan Arsip Digital & Penyebaran Riwayat Auliya Nusantara',
              siteName: d.siteName || 'Khazanah Auliya Nusantara',
              doaHajat: d.doaHajat || 'Semoga menjadi amal jariyah dan wasilah keberkahan keluarga.',
              dateLabel,
              createdAtMs: ts,
              baseAamiinCount: Number(d.aamiinCount) || 0,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);

        setRecentMunajat(fetched);
      },
      () => {
        setRecentMunajat([]);
      }
    );

    return () => {
      unsubSettings();
      unsubDonations();
    };
  }, []);

  // Load approved community rubrik/karomah contributions from Firestore
  useEffect(() => {
    const q = query(collection(db, 'contributions'), where('status', '==', 'approved'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: RubrikItem[] = [];
        snapshot.docs.forEach(docSnap => {
          const d = docSnap.data();
          if (d.type === 'karomah') {
            items.push({
              id: `rubrik-contrib-${docSnap.id}`,
              siteId: d.siteId || 'sunan-kalijaga',
              siteName: d.targetName || 'Tokoh Aulia Nusantara',
              location: d.city && d.province ? `${d.city}, ${d.province}` : 'Nusantara',
              category: 'Hikmah & Karomah',
              title: `Catatan Kontributor: ${d.targetName}`,
              content: d.content,
              source: `Kontribusi Peziarah (${d.contributorName || 'Hamba Allah'}) — Terverifikasi Kurator`,
              readTime: '3 mnt'
            });
          }
        });
        setApprovedCommunityRubrik(items);
      },
      () => {}
    );
    return () => unsubscribe();
  }, []);

  // Compile articles from curator custom articles, live sites data, and approved community contributions
  // Deduplicate by id so any built-in article edited by Admin in customArticles overrides its default version
  const articles: RubrikItem[] = useMemo(() => {
    const rawList: RubrikItem[] = [
      ...(gateSettings.customArticles || []),
      ...approvedCommunityRubrik,
      ...CURATED_RUBRIK_ENTRIES
    ];

    // Add highlighted historical editorial entries near the top so they serve as compelling samples
    rawList.push({
      id: 'rubrik-wali-songo-strategy',
      siteId: 'wali-7',
      siteName: 'Sunan Kalijaga (Raden Sahid)',
      location: 'Demak, Jawa Tengah',
      category: 'Manuskrip',
      title: 'Filosofi Gamelan & Tembang Lir-Ilir dalam Dakwah Kultural',
      content: 'Pendekatan dakwah Sunan Kalijaga memadukan kearifan lokal Jawa dengan tauhid Islam. Melalui wayang kulit purwa dan tembang Ilir-Ilir, makna kebangkitan spiritual diajarkan secara metaforik tanpa konfrontasi fisik. Catatan serat kuno mencatat bagaimana beliau mendesain tata kota keraton dengan alun-alun, pohon beringin kembar, dan masjid agung sebagai simbol keterhubungan duniawi dan ukhrawi.',
      source: 'Katalog Serat Centhini & Naskah Babad Demak',
      readTime: '4 mnt'
    });

    rawList.push({
      id: 'rubrik-sekumpul-adab',
      siteId: 'ulama-3',
      siteName: 'KH. Muhammad Zaini Abdul Ghani (Abah Guru Sekumpul)',
      location: 'Martapura, Kalimantan Selatan',
      category: 'Hikmah & Karomah',
      title: 'Adab Menghadiri Majelis Maulid & Keberkahan Jamuan Musafir',
      content: 'Abah Guru Sekumpul sangat memuliakan tamu dan penuntut ilmu. Selama haul dan majelis mingguan, ribuan dapur umum warga di Martapura menyajikan makanan gratis bagi siapa saja tanpa memandang status sosial. Tradisi luhur ini terus berlanjut hingga kini, membuktikan buah tarbiyah akhlak yang meresap ke dalam sanubari masyarakat Banjar.',
      source: 'Manuskrip Biografi & Kesaksian Para Habaib Martapura',
      readTime: '3 mnt'
    });

    (sites || []).forEach((site) => {
      if (!site || !site.id) return;
      const city = site.city || site.location?.city || 'Nusantara';
      const province = site.province || site.location?.province || 'Indonesia';
      const locationLabel = `${city}, ${province}`;
      const untoldText = String(site.untoldStory || '').trim();

      if (untoldText) {
        rawList.push({
          id: `rubrik-${site.id}-untold`,
          siteId: site.id,
          siteName: site.name || site.title || site.id,
          location: locationLabel,
          category: 'Kisah Rahasia',
          title: `Catatan Khusus: ${site.name || site.title}`,
          content: untoldText,
          source:
            (Array.isArray(site.references) && site.references[0]) ||
            'Manuskrip Lisan & Catatan Pengasuh Makam',
          readTime: '3 mnt',
        });
      }

      const karomahList = Array.isArray(site.karomah)
        ? site.karomah.map((k) => String(k || '').trim()).filter(Boolean)
        : typeof site.karomah === 'string' && String(site.karomah).trim()
          ? [String(site.karomah).trim()]
          : [];

      if (karomahList.length > 0) {
        karomahList.forEach((k, idx) => {
          rawList.push({
            id: `rubrik-${site.id}-karomah-${idx}`,
            siteId: site.id,
            siteName: site.name || site.title || site.id,
            location: locationLabel,
            category: 'Hikmah & Karomah',
            title: `Karomah & Jejak Dakwah: ${site.name || site.title} (Bagian ${idx + 1})`,
            content: k,
            source:
              (Array.isArray(site.references) && site.references[0]) ||
              'Babad & Riwayat Tradisi Nusantara',
            readTime: '2 mnt',
          });
        });
      }
    });

    const deletedSet = new Set<string>(gateSettings.deletedArticleIds || []);
    const seenIds = new Set<string>();
    const deduped: RubrikItem[] = [];
    for (const item of rawList) {
      if (!item || !item.id || seenIds.has(item.id) || deletedSet.has(item.id)) continue;
      seenIds.add(item.id);
      deduped.push(item);
    }
    return deduped;
  }, [sites, approvedCommunityRubrik, gateSettings.customArticles, gateSettings.deletedArticleIds]);

  const filteredArticles = useMemo(() => {
    const q = deferredSearchQuery.toLowerCase().trim();
    return articles.filter(item => {
      const matchCat = selectedCategory === 'Semua' 
        ? true 
        : selectedCategory === 'Tersimpan' 
          ? savedArticles.includes(item.id) 
          : item.category === selectedCategory;
      const matchQuery = !q 
        || item.title.toLowerCase().includes(q)
        || item.content.toLowerCase().includes(q)
        || item.siteName.toLowerCase().includes(q)
        || item.location.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, deferredSearchQuery, savedArticles]);

  const displayedArticles = useMemo(() => {
    if (deferredSearchQuery.trim() || selectedCategory !== 'Semua') {
      return filteredArticles.slice(0, Math.max(visibleCount, 24));
    }
    return filteredArticles.slice(0, visibleCount);
  }, [filteredArticles, deferredSearchQuery, selectedCategory, visibleCount]);

  // Determine which articles are free samples vs locked
  const isAllUnlocked = !gateSettings.lockEnabled || hasDonated;

  const checkIsArticleUnlocked = (article: RubrikItem, indexInList: number): boolean => {
    if (isAllUnlocked) return true;
    if (gateSettings.pinnedFreeArticleIds.includes(article.id)) return true;
    if (indexInList < gateSettings.freeSampleCount) return true;
    return false;
  };

  const openUnlockModalFor = (article: RubrikItem | null) => {
    setSubmitError(null);
    setUnlockSuccessState(false);
    setReceipt(null);
    setAgreedToAkad(false);
    setIsAnonymous(false);
    if (auth.currentUser?.displayName && !senderAccount) {
      setSenderAccount(auth.currentUser.displayName);
    }
    setUnlockModalArticle(article);
  };

  const handleCopyAccount = () => {
    navigator.clipboard
      ?.writeText(bankDetails.accountNumber.replace(/[^0-9]/g, '') || bankDetails.accountNumber)
      ?.catch(() => {});
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const isProofComplete = Boolean(receipt && receipt.dataUrl && agreedToAkad);

  const activeEffectiveNominal = useMemo(() => {
    if (customNominalInput.trim()) {
      const parsed = Number(customNominalInput.replace(/[^0-9]/g, ''));
      if (Number.isFinite(parsed) && parsed >= rubrikMinAmount) {
        return Math.min(parsed, 1000000000);
      }
    }
    return Math.max(selectedNominal, rubrikMinAmount);
  }, [customNominalInput, selectedNominal, rubrikMinAmount]);

  const handleConfirmUnlockDonation = async () => {
    if (isSubmittingDonation) return;
    setSubmitError(null);

    if (!receipt || !receipt.dataUrl) {
      setSubmitError('Wajib mengunggah foto/screenshot bukti transfer terlebih dahulu.');
      return;
    }
    if (!agreedToAkad) {
      setSubmitError('Mohon centang persetujuan akad Infaq Operasional & kebijakan privasi (UU PDP).');
      return;
    }

    const cooldown = getRemainingSubmissionCooldown('donation', 15);
    if (!cooldown.allowed) {
      setSubmitError(`Mohon tunggu ${cooldown.remainingSeconds} detik sebelum mengirim konfirmasi berikutnya.`);
      return;
    }

    setIsSubmittingDonation(true);
    const cleanSender = sanitizePlainText(senderAccount, 80);
    const effectiveSender =
      cleanSender.length >= 2
        ? cleanSender
        : sanitizePlainText(auth.currentUser?.displayName, 80) || 'Hamba Allah';
    const finalDonor = isAnonymous
      ? 'Hamba Allah'
      : cleanSender || sanitizePlainText(auth.currentUser?.displayName, 100) || 'Hamba Allah';
    const cleanAmount = sanitizeDonationAmount(activeEffectiveNominal, 2000, 1000000000) || 25000;
    const cleanPrayerIntent = sanitizePlainText(prayerIntent, 200);
    const finalDoaHajat =
      cleanPrayerIntent ||
      sanitizePlainText(
        `Infaq Operasional & Pemeliharaan Digital (${unlockModalArticle?.title || 'Khazanah Nusantara'})`,
        200
      );

    try {
      const donationId = await submitDonationWithPrivateProof({
        programId: 'rubrik-manuskrip',
        programTitle: 'Infaq Operasional & Pemeliharaan Digital Arsip Auliya Nusantara',
        siteId: sanitizePlainText(unlockModalArticle?.siteId, 80) || 'web-riset',
        siteName: sanitizePlainText(unlockModalArticle?.siteName, 160) || 'Infaq Operasional & Pemeliharaan Digital Arsip Auliya Nusantara',
        amount: cleanAmount,
        donorName: finalDonor,
        paymentMethod,
        senderAccount: effectiveSender,
        receipt,
        doaHajat: finalDoaHajat,
        isAnonymous,
        showPublicly: false,
        consentAkad: agreedToAkad,
        consentVersion: '2026-11-23',
        consentAt: new Date().toISOString(),
      });

      recordSubmissionCooldown('donation');
      saveVerifiedDonationRecord({
        donationId,
        siteId: unlockModalArticle?.siteId,
        programId: 'rubrik-manuskrip',
        amount: cleanAmount,
      });
      setIsSubmittingDonation(false);
      setUnlockSuccessState(true);
    } catch (error) {
      setSubmitError('Gagal mengunggah bukti transfer ke database. Periksa koneksi internet Anda dan coba kembali.');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'donations');
      } catch {}
      setIsSubmittingDonation(false);
    }
  };

  const categories = ['Semua', 'Kisah Rahasia', 'Manuskrip', 'Hikmah & Karomah', 'Tersimpan'];
  const finalDonorForWa = isAnonymous
    ? 'Hamba Allah'
    : (senderAccount.trim() || auth.currentUser?.displayName || 'Hamba Allah').slice(0, 100);
  const waUnlockMessage = `Assalamu'alaikum Admin Ziarah Nusantara, saya telah mengunggah Bukti Transfer Infaq Operasional & Pembukaan Akses Khazanah:\n\n` +
    `• *Kode Referensi Bukti:* ${receipt?.referenceCode || verifiedRefCode || '-'}\n` +
    `• *Nama Pengirim:* ${finalDonorForWa}\n` +
    `• *Metode Pembayaran:* ${paymentMethod}\n` +
    `• *Nominal Infaq:* Rp ${activeEffectiveNominal.toLocaleString('id-ID')}\n` +
    `• *Program:* Infaq Operasional & Pemeliharaan Digital Arsip Auliya Nusantara` +
    (prayerIntent.trim() ? `\n• *Titip Doa / Hajat:* "${sanitizePlainText(prayerIntent, 200)}"` : '') +
    `\n\nScreenshot bukti transfer telah terunggah di sistem Admin Kurator. Terima kasih.`;
  const cleanAdminWa = (copy.adminWhatsappNumber || ADMIN_WHATSAPP_NUMBER).replace(/[^0-9]/g, '');
  const waUnlockUrl = `https://wa.me/${cleanAdminWa}?text=${encodeURIComponent(waUnlockMessage)}`;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-28">

      {/* Header */}
      <div className="mb-6 pb-6 border-b border-stone-200/80 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-emerald-800">
            Rubrik Khazanah Sejarah &amp; Manuskrip
          </div>
          <h1 className="text-2xl sm:text-4xl font-serif font-normal text-stone-900 tracking-tight">
            {copy.rubrikTitle}
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm md:text-base leading-relaxed">
            {copy.rubrikSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (onOpenKontribusi) {
              onOpenKontribusi('karomah');
            } else if (typeof window !== 'undefined') {
              window.dispatchEvent(
                new CustomEvent('open-contribution-modal', { detail: { tab: 'karomah' } })
              );
            }
          }}
          className="self-start md:self-auto shrink-0 inline-flex items-center px-4 py-2.5 bg-white hover:bg-stone-50 border border-stone-200/90 text-stone-800 text-xs font-medium rounded-xl transition-colors cursor-pointer shadow-2xs"
        >
          <PlusCircle className="w-4 h-4 mr-2 text-emerald-800" strokeWidth={1.75} />
          Kirim Naskah / Karomah
        </button>
      </div>

      {/* Banner Informasi Akses Donasi & 2 Tulisan Contoh Gratis */}
      {isPendingAdmin && !isAllUnlocked && (
        <div className="bg-emerald-50/90 rounded-xl px-4 py-3 border border-emerald-200/80 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" strokeWidth={1.75} />
            <div className="text-xs text-slate-900 leading-relaxed">
              <p className="font-semibold">Bukti Transfer Terkirim (Ref: #{verifiedRefCode}) — Menunggu Verifikasi Admin Kurator</p>
              <p className="text-slate-600 mt-0.5">
                Halaman ini akan otomatis terbuka penuh begitu Admin Kurator memverifikasi bukti transfer Anda.
              </p>
            </div>
          </div>
          <a
            href={waUnlockUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shrink-0 inline-flex items-center gap-1.5 transition-colors"
          >
            <MessageSquareHeart className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Percepat via WhatsApp</span>
          </a>
        </div>
      )}

      {gateSettings.lockEnabled && !isAllUnlocked ? (
        <div className="bg-white rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 border border-stone-200/80 shadow-2xs mb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5">
          <div className="space-y-1 min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[10px] font-semibold uppercase tracking-wider">
                {gateSettings.freeSampleCount} Naskah Pilihan Gratis
              </span>
              <h2 className="text-sm sm:text-base font-serif font-medium text-stone-900 leading-snug">
                {gateSettings.bannerTitle}
              </h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              {gateSettings.bannerDescription}
            </p>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap md:flex-col items-center md:items-end gap-2.5 shrink-0 w-full md:w-auto pt-1 md:pt-0 border-t md:border-t-0 border-stone-100">
            <button
              type="button"
              onClick={() => openUnlockModalFor(filteredArticles[gateSettings.freeSampleCount] || filteredArticles[0] || null)}
              className="flex-1 sm:flex-none px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              Buka Seluruh Arsip Kisah
            </button>
            <Link
              to="/infaq"
              className="text-[11px] font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 whitespace-nowrap"
            >
              Ke Halaman Infaq &amp; Dinding Munajat →
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50/80 rounded-xl px-4 py-2.5 border border-emerald-200/80 mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs text-emerald-900 font-medium">
            <BookOpenCheck className="w-4 h-4 text-emerald-700 shrink-0" strokeWidth={1.75} />
            <span>
              {isAdmin
                ? 'Mode Kurator Aktif: Seluruh arsip Kisah Rahasia, Manuskrip & Karomah terbuka penuh.'
                : 'Alhamdulillah, bukti infaq Anda terverifikasi. Seluruh arsip Kisah Rahasia, Manuskrip & Karomah telah terbuka.'}
            </span>
          </div>
          {hasDonated && !isAdmin && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-white text-emerald-800 border border-emerald-200 shrink-0">
              Terverifikasi {verifiedRefCode ? `(#${verifiedRefCode})` : ''}
            </span>
          )}
        </div>
      )}

      {/* Filter & Search */}
      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Cari rubrik, tokoh wali, manuskrip, atau daerah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200/80 rounded-2xl text-stone-900 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-stone-200">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`pb-3 -mb-px text-xs sm:text-sm whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                  isSelected 
                    ? 'border-emerald-800 text-emerald-950 font-semibold' 
                    : 'border-transparent text-stone-500 hover:text-stone-800 font-medium'
                }`}
              >
                {cat} {cat === 'Tersimpan' ? `(${savedArticles.length})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200/70 shadow-2xs">
          <ScrollText className="w-10 h-10 text-stone-300 mx-auto mb-3" strokeWidth={1.75} />
          <h3 className="text-base font-serif text-stone-800 mb-1">Belum Ada Rubrik yang Sesuai</h3>
          <p className="text-xs text-stone-500">Silakan sesuaikan kata kunci pencarian atau kategori filter.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {displayedArticles.map((article, idx) => {
              const isSaved = savedArticles.includes(article.id);
              const isUnlocked = checkIsArticleUnlocked(article, idx);
              const withoutLeadingHeading = article.content
                .replace(/^\d+\.\s+[^\n]+\n+/g, '')
                .trim();
              const cleanContent = withoutLeadingHeading
                .replace(/<!--more-->/g, ' ')
                .replace(/\n\d+\.\s+[^\n]+\n+/g, ' ')
                .replace(/\n+/g, ' ')
                .trim();
              const rawBeforeMore = withoutLeadingHeading.includes('<!--more-->')
                ? withoutLeadingHeading.split('<!--more-->')[0].replace(/\n+/g, ' ').trim()
                : cleanContent.slice(0, 170);
              const firstSentenceMatch = cleanContent.match(/^[^.!?]+[.!?]+/);
              const openingHookSentence = firstSentenceMatch ? firstSentenceMatch[0].trim() : rawBeforeMore;
              const verificationLabel = getVerificationLabel(article.verificationLevel);
              const readableTimeLabel = article.readTime.includes('menit')
                ? article.readTime
                : article.readTime.replace('mnt', 'menit baca');

              return (
                <article
                  key={article.id}
                  onClick={() => {
                    if (isUnlocked) {
                      setActiveStoryModal(article);
                    } else {
                      openUnlockModalFor(article);
                    }
                  }}
                  className="content-auto bg-white rounded-2xl p-6 border border-slate-200 hover:border-slate-300 shadow-2xs transition-colors flex flex-col justify-between group relative cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 shrink-0">
                          {article.category}
                        </span>
                        {verificationLabel && (
                          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 truncate">
                            · {verificationLabel}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center text-slate-400 space-x-2 shrink-0">
                        <span className="flex items-center text-[11px] font-medium text-slate-500">
                          <Clock className="w-3 h-3 mr-1" strokeWidth={1.75} /> {readableTimeLabel}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaveArticle(article.id);
                          }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isSaved 
                              ? 'bg-emerald-50 text-emerald-800' 
                              : 'hover:bg-slate-100 text-slate-400'
                          }`}
                          title={isSaved ? "Hapus dari simpanan" : "Simpan rubrik"}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4" strokeWidth={1.75} /> : <Bookmark className="w-4 h-4" strokeWidth={1.75} />}
                        </button>
                      </div>
                    </div>

                    <h2 className="font-serif text-xl sm:text-2xl text-slate-900 group-hover:text-emerald-800 transition-colors leading-snug">
                      {article.title}
                    </h2>

                    <div className="text-xs text-slate-500 mt-1.5 mb-3 truncate">
                      {article.siteName} · {article.location}
                    </div>

                    {isUnlocked ? (
                      <div className="mt-2 mb-4 space-y-1.5">
                        <p className="font-serif italic text-slate-800 text-sm leading-relaxed">
                          &ldquo;{renderFormattedText(openingHookSentence)}&rdquo;
                        </p>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                          {renderFormattedText(cleanContent)}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-2 mb-4 space-y-2">
                        <p className="font-serif italic text-slate-800 text-sm leading-relaxed">
                          &ldquo;{renderFormattedText(openingHookSentence)}&rdquo;
                        </p>
                        <p className="text-sm text-slate-600 blur-[5px] select-none pointer-events-none opacity-60 line-clamp-3">
                          {stripMarkdownAsterisks(rawBeforeMore)}. Kisah di balik layar, riyadhoh malam, dan pesan wasiat beliau pada bagian ini disimpan dalam Khazanah Khusus.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-2">
                    <span className="text-[11px] text-slate-400 italic truncate max-w-[190px]">
                      {article.source}
                    </span>
                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveStoryModal(article);
                        }}
                        className="inline-flex items-center text-xs font-medium text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer"
                      >
                        Baca Naskah
                        <ChevronRight className="w-4 h-4 ml-0.5" strokeWidth={1.75} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openUnlockModalFor(article);
                        }}
                        className="text-xs font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        Buka Arsip →
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {displayedArticles.length < filteredArticles.length && (
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 16)}
                className="px-6 py-3 bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl text-xs font-medium inline-flex items-center gap-2 transition cursor-pointer shadow-2xs"
              >
                <span>
                  Tampilkan Lebih Banyak (+{Math.min(16, filteredArticles.length - displayedArticles.length)} Naskah)
                </span>
                <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Ticker Eksklusif di Bagian Bawah: Bingkai Hitam Eksklusif, Latar Putih Bersih */}
      <div className="mt-10 bg-white rounded-2xl p-5 sm:p-6 border-2 border-stone-950 ring-1 ring-stone-950/15 ring-offset-2 ring-offset-[#FAF8F5] shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200/80">
          <h3 className="text-sm sm:text-base font-serif text-stone-950 tracking-wide">
            Munajat &amp; Infaq Peziarah Terkini
          </h3>
          <Link to="/infaq" className="text-xs font-medium text-emerald-800 hover:text-emerald-950 hover:underline underline-offset-4 transition-colors">
            Lihat Dinding Munajat →
          </Link>
        </div>
        {recentMunajat.length === 0 && (
          <div className="py-1 text-xs text-stone-600 font-serif italic">
            Belum ada munajat publik yang ditampilkan hari ini. Jadilah yang pertama menitipkan doa munajat melalui dinding infaq.
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-stone-200/80">
          {(recentMunajat.length > 0 ? recentMunajat.slice(0, 3) : GENERAL_MUNAJAT_PRAYERS).map((item, idx) => {
            const totalAamiin = (item.baseAamiinCount || 0) + (aamiinMap[item.id] || 0);
            const hasClickedAamiin = Boolean(aamiinMap[item.id]);
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-2.5 ${idx > 0 ? 'pt-3 md:pt-0 md:pl-4' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-stone-900 truncate">{item.donorName}</span>
                    {item.amount > 0 ? (
                      <span className="text-xs text-emerald-800 font-medium shrink-0">
                        Rp {item.amount.toLocaleString('id-ID')}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0">
                        Doa Munajat Bersama
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 font-serif italic line-clamp-2 leading-relaxed">
                    &ldquo;{item.doaHajat}&rdquo;
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-stone-500 truncate max-w-[120px]">{item.dateLabel}</span>
                  <button
                    type="button"
                    onClick={() => handleAamiinClick(item.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                      hasClickedAamiin
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-300'
                    }`}
                  >
                    <Heart className={`w-3 h-3 ${hasClickedAamiin ? 'fill-white text-white' : 'text-emerald-800'}`} strokeWidth={1.75} />
                    <span>Aamiinkan Doa Ini ({totalAamiin})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Buka Akses Rubrik (3 Paket Infaq Psikologis + Titip Doa + Bukti Transfer) */}
      <AnimatePresence>
        {unlockModalArticle && (
          <div className="fixed inset-0 z-[3000] bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-stone-200/90 overflow-hidden"
            >
              <div className="p-5 sm:p-6 bg-[#FAF8F5] border-b border-stone-200/80 text-stone-900 relative shrink-0">
                <button
                  onClick={() => setUnlockModalArticle(null)}
                  className="absolute top-4 right-4 p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer"
                >
                  ✕
                </button>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-stone-500 mb-1.5">
                  Penjagaan Arsip Digital &amp; Penyebaran Riwayat Auliya Nusantara
                </div>
                <h3 className="text-lg font-serif font-semibold text-stone-900 leading-snug">
                  {unlockModalArticle.title}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {unlockModalArticle.siteName} · {unlockModalArticle.location}
                </p>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                {unlockSuccessState ? (
                  <div className="text-center py-3">
                    <div className="w-14 h-14 bg-stone-100 text-stone-800 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-stone-200/80">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <span className="inline-block text-[10px] font-semibold font-mono uppercase tracking-wider bg-[#FAF8F5] text-stone-700 px-2.5 py-1 rounded-lg border border-stone-200 mb-2">
                      Kode Referensi Bukti: #{receipt?.referenceCode}
                    </span>
                    <h4 className="font-serif text-stone-900 text-lg mb-1.5">
                      Alhamdulillah — Seluruh Khazanah Kini Terbuka!
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 mb-4 leading-relaxed">
                      {copy.unlockSuccessMessage}
                    </p>

                    {receipt && (
                      <div className="mb-4 p-3 bg-[#FAF8F5] rounded-2xl border border-stone-200/80 flex items-center gap-3 text-left">
                        <img
                          src={receipt.dataUrl}
                          alt="Bukti Transfer"
                          className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
                        />
                        <div className="text-xs min-w-0">
                          <p className="font-semibold text-stone-900 truncate">{finalDonorForWa} ({paymentMethod})</p>
                          <p className="text-stone-700 font-medium">Rp {activeEffectiveNominal.toLocaleString('id-ID')}</p>
                          <p className="text-[10px] text-stone-400">Tersimpan di Arsip Digital &amp; Dinding Munajat</p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const targetToRead = unlockModalArticle;
                          setUnlockModalArticle(null);
                          if (targetToRead) {
                            setActiveStoryModal(targetToRead);
                          }
                        }}
                        className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-medium rounded-2xl text-xs sm:text-sm transition-colors cursor-pointer"
                      >
                        Baca Naskah Lengkap Sekarang →
                      </button>
                      <StoryShareCardButton
                        variantStyle="secondary"
                        buttonLabel="Bagikan Kartu Karomah ke IG / WA Story"
                        className="rounded-2xl"
                        payload={{
                          variant: 'karomah',
                          title: unlockModalArticle.title,
                          subtitle: `${unlockModalArticle.siteName} · ${unlockModalArticle.location}`,
                          excerpt: unlockModalArticle.content,
                          sourceLabel: unlockModalArticle.source,
                          pagePath: `/situs/${unlockModalArticle.siteId}`,
                        }}
                      />
                      <a
                        href={waUnlockUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-[#FAF8F5] hover:bg-stone-100 text-stone-800 border border-stone-200/90 font-medium rounded-2xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageSquareHeart className="w-4 h-4 text-stone-700" />
                        <span>Teruskan Bukti ke WhatsApp Admin (+{cleanAdminWa})</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Kutipan Hikmah di atas form konfirmasi infaq */}
                    <div className="p-4 bg-[#FAF8F5] border border-stone-200/80 rounded-2xl text-xs text-stone-800 leading-relaxed">
                      <p className="font-serif italic text-stone-700 leading-relaxed">
                        &ldquo;Siapa yang membantu menghidupkan kisah dan jejak orang-orang shalih, semoga Allah memudahkan segala hajat dunia dan akhiratnya.&rdquo;
                      </p>
                      <p className="text-[11px] text-stone-500 font-medium mt-1.5">
                        Amal Jariyah · Penjagaan Arsip Digital &amp; Penyebaran Riwayat Auliya Nusantara
                      </p>
                    </div>

                    {/* 3 Paket Pilihan Infaq Psikologis (Decoy Pricing) */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-800 mb-2">
                        Pilih Paket Infaq Jariyah Pembuka Khazanah:
                      </label>
                      <div className="space-y-2.5">
                        {RUBRIK_DECOY_PACKAGES.map((pkg) => {
                          const isSelected = !customNominalInput.trim() && selectedNominal === pkg.amount;
                          return (
                            <button
                              key={pkg.amount}
                              type="button"
                              onClick={() => {
                                setSelectedNominal(pkg.amount);
                                setCustomNominalInput('');
                              }}
                              className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer relative ${
                                isSelected
                                  ? 'bg-[#FAF8F5] border-stone-900 shadow-2xs'
                                  : 'bg-white border-stone-200/80 hover:border-stone-400'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs sm:text-sm font-serif font-semibold text-stone-900">
                                    Rp {pkg.amount.toLocaleString('id-ID')} — &ldquo;{pkg.title}&rdquo;
                                  </span>
                                  {pkg.badge && (
                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200/80">
                                      {pkg.badge}
                                    </span>
                                  )}
                                </div>
                                <span
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                    isSelected ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white'
                                  }`}
                                >
                                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-600 leading-relaxed">{pkg.description}</p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Input Nominal Sendiri (>= Rp 10.000) */}
                      <div className="relative mt-2.5">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                          Rp
                        </span>
                        <input
                          type="number"
                          min={10000}
                          placeholder="Atau ketik nominal infaq lainnya (minimal Rp 10.000)..."
                          value={customNominalInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCustomNominalInput(val);
                            const num = Number(val);
                            if (Number.isFinite(num) && num >= 10000) {
                              setSelectedNominal(num);
                            }
                          }}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                        />
                      </div>
                    </div>

                    {/* Barcode QRIS Resmi Ziarah Nusantara (Dinamis mengikuti paket/nominal) */}
                    <QrisPaymentCard
                      qrisPayload={bankDetails.qrisPayload}
                      selectedAmount={activeEffectiveNominal}
                      compact
                    />

                    {/* Rekening Bank BCA */}
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <p className="text-[11px] font-bold text-slate-600 mb-2">Alternatif Transfer Rekening Bank:</p>
                      <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 text-xs">{bankDetails.bankName}</p>
                          <p className="text-slate-800 font-mono text-xs font-bold mt-0.5">{bankDetails.accountNumber}</p>
                          <p className="text-[10px] text-slate-500">a.n. {bankDetails.accountHolder}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            (Rekening Bendahara Resmi Pengelola Arsip Ziarah Nusantara)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedBank ? (
                            <span className="text-emerald-600">Tersalin!</span>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Kolom Opsional Titip Doa / Hajat Anda */}
                    <div className="bg-stone-50/90 p-3.5 rounded-2xl border border-stone-200/90 space-y-1.5">
                      <label className="block text-xs font-bold text-stone-800">
                        Titip Doa / Hajat Anda <span className="text-stone-400 font-normal">(Opsional, maks. 200 karakter)</span>
                      </label>
                      <textarea
                        rows={2}
                        maxLength={200}
                        placeholder={copy.doaHajatPlaceholder}
                        value={prayerIntent}
                        onChange={(e) => setPrayerIntent(e.target.value)}
                        className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 resize-none"
                      />
                    </div>

                    {/* Wajib Unggah Bukti Transfer */}
                    <TransferProofUploadField
                      paymentMethod={paymentMethod}
                      onPaymentMethodChange={setPaymentMethod}
                      senderAccount={senderAccount}
                      onSenderAccountChange={setSenderAccount}
                      receipt={receipt}
                      onReceiptChange={setReceipt}
                      agreedToAkad={agreedToAkad}
                      onAgreedToAkadChange={setAgreedToAkad}
                      isAnonymous={isAnonymous}
                      onIsAnonymousChange={setIsAnonymous}
                      accentColor="emerald"
                      requiredForUnlock
                    />

                    {submitError && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="space-y-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleConfirmUnlockDonation}
                        disabled={!agreedToAkad || !receipt || isSubmittingDonation}
                        className={`w-full py-3.5 font-medium rounded-2xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 ${
                          !isProofComplete
                            ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                            : 'bg-stone-900 hover:bg-stone-800 text-white cursor-pointer'
                        }`}
                      >
                        {isSubmittingDonation ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Mengunggah &amp; Membuka Seluruh Khazanah...</span>
                          </>
                        ) : !isProofComplete ? (
                          <>
                            <Lock className="w-4 h-4" />
                            <span>Unggah Bukti Transfer untuk Membuka Naskah</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Kirim Bukti Infaq &amp; Buka Seluruh Kisah Rahasia</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Detail Rubrik — Medium / Substack Editorial Reader */}
      <AnimatePresence>
        {activeStoryModal && (
          <div className="fixed inset-0 z-[3000] bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 md:p-6">
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setActiveStoryModal(null)}
              aria-label="Tutup naskah"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 20 }}
              className="relative z-10 bg-[#FAF8F5] sm:rounded-3xl max-w-3xl w-full h-full sm:h-auto sm:max-h-[90vh] flex flex-col shadow-2xl border border-stone-200/80 overflow-hidden"
            >
              {/* Header Modal */}
              <div className="px-6 sm:px-10 py-5 border-b border-stone-200/80 bg-white flex items-start justify-between gap-4 shrink-0">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-800 mb-1.5">
                    <span>{activeStoryModal.category}</span>
                    {getVerificationLabel(activeStoryModal.verificationLevel) && (
                      <>
                        <span>·</span>
                        <span className="text-stone-600">
                          {getVerificationLabel(activeStoryModal.verificationLevel)}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span>
                      {activeStoryModal.readTime.includes('menit')
                        ? activeStoryModal.readTime
                        : activeStoryModal.readTime.replace('mnt', 'menit baca')}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif text-stone-900 leading-snug">
                    {activeStoryModal.title}
                  </h3>
                  <div className="flex items-center text-xs text-stone-500 mt-1.5">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-emerald-800 shrink-0" />
                    <span>{activeStoryModal.siteName} — {activeStoryModal.location}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1" role="group" aria-label="Pengatur ukuran teks bacaan">
                    <span className="text-[11px] font-semibold text-slate-600 px-2 hidden sm:inline">Ukuran Teks Nyaman:</span>
                    <button
                      type="button"
                      onClick={decreaseFontSize}
                      disabled={readingFontSize === 'base'}
                      className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                      title="Kecilkan Ukuran Teks"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={increaseFontSize}
                      disabled={readingFontSize === 'xl'}
                      className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                      title="Besarkan Ukuran Teks"
                    >
                      A+
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStoryModal(null)}
                    className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors shrink-0 cursor-pointer"
                    aria-label="Tutup naskah"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Isi Modal — Medium / Substack Reader Measure (max-w-[65ch] mx-auto) */}
              <div className="px-6 sm:px-10 md:px-12 py-7 sm:py-9 overflow-y-auto flex-1">
                <article className="max-w-[65ch] mx-auto space-y-6">
                  {(() => {
                    const raw = activeStoryModal.content || '';
                    const parts = raw.split('<!--more-->');
                    const splitParagraphs = (chunk: string): string[] => {
                      const trimmed = chunk.trim();
                      if (!trimmed) return [];
                      const blocks = trimmed.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
                      if (blocks.length > 1) return blocks;
                      const sentences = trimmed.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
                      if (!sentences || sentences.length <= 2) return [trimmed];
                      const out: string[] = [];
                      let buf = '';
                      sentences.forEach((s, i) => {
                        buf = buf ? `${buf} ${s.trim()}` : s.trim();
                        if ((i + 1) % 2 === 0 || buf.length >= 220) {
                          out.push(buf);
                          buf = '';
                        }
                      });
                      if (buf) out.push(buf);
                      return out;
                    };

                    const openingParas = splitParagraphs(parts[0] || '');
                    const continuationParas = parts.length > 1 ? splitParagraphs(parts.slice(1).join('\n\n')) : [];
                    const firstProseIdx = openingParas.findIndex((p) => !isNumberedSectionHeading(p));
                    const safePrimaryUrl = isSafeHttpUrl(activeStoryModal.sourceUrl)
                      ? activeStoryModal.sourceUrl.trim()
                      : null;
                    const safeAdditionalUrls = (activeStoryModal.additionalSources || []).filter(isSafeHttpUrl);

                    return (
                      <div className="space-y-5">
                        {openingParas.map((para, pIdx) =>
                          isNumberedSectionHeading(para) ? (
                            <h4
                              key={`head-${pIdx}`}
                              className={`font-serif text-lg sm:text-xl font-bold text-stone-900 leading-snug ${
                                pIdx === 0 ? 'pt-0' : 'pt-4 border-t border-stone-200/70'
                              }`}
                            >
                              {renderFormattedText(para)}
                            </h4>
                          ) : (
                            <p
                              key={`open-${pIdx}`}
                              className={
                                pIdx === firstProseIdx
                                  ? `font-serif ${readerParagraphFontClass} text-stone-900 first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-emerald-900 first-letter:float-left first-letter:mr-3 first-letter:leading-none`
                                  : `${readerParagraphFontClass} text-stone-800`
                              }
                            >
                              {renderFormattedText(para)}
                            </p>
                          )
                        )}

                        {continuationParas.length > 0 && (
                          <>
                            <h4 className="font-serif text-xl sm:text-2xl text-stone-900 pt-4 border-t border-stone-200/70">
                              Wasiat Batin &amp; Hikmah Keteladanan
                            </h4>
                            {continuationParas.map((para, cIdx) => (
                              <p
                                key={`cont-${cIdx}`}
                                className={`${readerParagraphFontClass} text-stone-800`}
                              >
                                {renderFormattedText(para)}
                              </p>
                            ))}
                          </>
                        )}

                        <div className="pt-6 border-t border-stone-200/70 text-xs text-stone-500 space-y-2.5">
                          <p>
                            <span className="font-semibold text-stone-700">Rujukan &amp; Sumber:</span>{' '}
                            {activeStoryModal.source}
                          </p>
                          {(safePrimaryUrl || safeAdditionalUrls.length > 0) && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                              {safePrimaryUrl && (
                                <a
                                  href={safePrimaryUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 underline underline-offset-4 break-all"
                                >
                                  Rujukan Utama
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                              )}
                              {safeAdditionalUrls.map((url, uIdx) => (
                                <a
                                  key={`src-${uIdx}`}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-stone-600 hover:text-emerald-900 underline underline-offset-4 break-all"
                                >
                                  Sumber #{uIdx + 2}
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                              ))}
                            </div>
                          )}
                          {activeStoryModal.factCheckNotes && (
                            <details className="rounded-xl bg-stone-100/80 border border-stone-200/80 px-4 py-2.5">
                              <summary className="cursor-pointer font-semibold text-stone-700 select-none">
                                Catatan Verifikasi &amp; Perbedaan Sumber
                              </summary>
                              <p className="mt-2 leading-relaxed text-stone-600">
                                {activeStoryModal.factCheckNotes}
                              </p>
                            </details>
                          )}
                          <p className="italic text-stone-500">
                            Dikurasi dengan prinsip kejujuran sejarah, memisahkan dokumentasi berujukan dari riwayat tutur lisan masyarakat.
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </article>
              </div>

              {/* Footer Modal */}
              <div className="px-6 sm:px-10 py-4 border-t border-stone-200/80 bg-white flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/situs/${activeStoryModal.siteId}`}
                    onClick={() => setActiveStoryModal(null)}
                    className="text-xs sm:text-sm font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 inline-flex items-center"
                  >
                    Buka Profil &amp; Peta Makam
                    <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                  </Link>
                  <StoryShareCardButton
                    variantStyle="compact"
                    buttonLabel="Share IG / WA Story"
                    payload={{
                      variant: 'karomah',
                      title: activeStoryModal.title,
                      subtitle: `${activeStoryModal.siteName} · ${activeStoryModal.location}`,
                      excerpt: activeStoryModal.content,
                      sourceLabel: activeStoryModal.source,
                      pagePath: `/situs/${activeStoryModal.siteId}`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStoryModal(null)}
                  className="px-5 py-2.5 bg-stone-900 hover:bg-emerald-900 text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Tutup Naskah
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
