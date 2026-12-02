import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  Map as MapIcon,
  BookOpen,
  ShieldCheck,
  UserCog,
  Bookmark,
  MoreHorizontal,
  LogOut,
  ExternalLink,
  ScrollText,
  HeartHandshake,
  PlusCircle,
  Download,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { User as FirebaseUser } from 'firebase/auth';
import { APP_BRAND } from '../config/brand';
import { useSiteCopy } from '../lib/siteCopy';

const DEFAULT_ADMIN_EMAILS = ['aslamramadhan08@gmail.com', 'agoraruangsemesta@gmail.com'];

function checkIsUserAdmin(user: FirebaseUser | null): boolean {
  if (!user || !user.email) return false;
  const rawEnv = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_ADMIN_EMAILS || '';
  const envEmails = rawEnv
    .split(',')
    .map((e: string) => e.trim().toLowerCase())
    .filter(Boolean);
  const allowed = new Set([...DEFAULT_ADMIN_EMAILS.map((e) => e.toLowerCase()), ...envEmails]);
  return allowed.has(user.email.toLowerCase());
}

interface NavbarProps {
  onOpenKontribusi: () => void;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({ onOpenKontribusi }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { copy } = useSiteCopy();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    setDropdownOpen(false);
  }, [currentPath]);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let cancelled = false;
    let initialized = false;
    let cancelIdle: (() => void) | null = null;

    const hasAdminSessionFlag = (): boolean => {
      try {
        return localStorage.getItem('zn_has_admin_session') === '1';
      } catch {}
      return false;
    };

    const loadAuthSession = async () => {
      if (initialized || cancelled) return;
      initialized = true;
      try {
        const [{ onAuthStateChanged }, { auth, isUserAdmin, ensureAdminUidRegistered }] =
          await Promise.all([import('firebase/auth'), import('../lib/firebase')]);
        if (cancelled) return;
        unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);
          if (currentUser && (isUserAdmin(currentUser) || checkIsUserAdmin(currentUser))) {
            try {
              localStorage.setItem('zn_has_admin_session', '1');
            } catch {}
            ensureAdminUidRegistered(currentUser).catch(() => {});
          }
        });
      } catch {}
    };

    const isAdminRoute =
      currentPath.startsWith('/admin') ||
      currentPath.startsWith('/kurator');

    if (isAdminRoute) {
      void loadAuthSession();
    } else if (hasAdminSessionFlag() && typeof window !== 'undefined') {
      const w = window as Window & {
        requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof w.requestIdleCallback === 'function') {
        const id = w.requestIdleCallback(() => void loadAuthSession(), { timeout: 2500 });
        cancelIdle = () => w.cancelIdleCallback?.(id);
      } else {
        const timer = window.setTimeout(() => void loadAuthSession(), 1800);
        cancelIdle = () => window.clearTimeout(timer);
      }
    }

    return () => {
      cancelled = true;
      if (cancelIdle) cancelIdle();
      if (unsubscribe) unsubscribe();
    };
  }, [currentPath]);

  const handleLogout = async () => {
    try {
      try {
        localStorage.removeItem('zn_has_admin_session');
      } catch {}
      const [{ signOut }, { auth }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      await signOut(auth);
    } catch {
      // Ignore sign-out errors
    }
  };

  const isAdminLoggedIn = Boolean(user && checkIsUserAdmin(user));

  // Core Everyday Navigation Items (4 primary items + Menu / Lainnya drawer)
  const desktopNavItems = [
    { id: '/', label: 'Beranda', shortLabel: 'Beranda', icon: Compass },
    { id: '/peta', label: 'Peta', shortLabel: 'Peta', icon: MapIcon },
    { id: '/panduan', label: 'Doa & Tahlil', shortLabel: 'Doa & Tahlil', icon: BookOpen },
    { id: '/buku-yasin', label: 'Buku Yasin', shortLabel: 'Buku Yasin', icon: ScrollText },
  ];

  const isNavActive = (id: string) => {
    if (id === '/') return currentPath === '/' || currentPath === '/direktori';
    if (id === '/peta') return currentPath === '/peta' || currentPath.startsWith('/makam') || currentPath.startsWith('/situs');
    if (id === '/panduan') return currentPath === '/panduan';
    if (id === '/buku-yasin') return currentPath === '/buku-yasin';
    if (id === '/artikel') return currentPath === '/artikel' || currentPath.startsWith('/artikel/');
    if (id === '/infaq' || id === '/donasi') return currentPath === '/infaq' || currentPath === '/donasi';
    return currentPath === id;
  };

  const isDrawerRouteActive =
    currentPath === '/munajat-7-malam' ||
    currentPath === '/lingkar-doa' ||
    currentPath === '/doa' ||
    currentPath === '/panduan-rute' ||
    currentPath === '/rubrik' ||
    currentPath.startsWith('/artikel') ||
    currentPath === '/kurasi' ||
    currentPath === '/kebijakan-kurasi' ||
    currentPath === '/donasi' ||
    currentPath === '/infaq';

  return (
    <>
      {/* Top Navbar: Clean 3-Zone Editorial Bar */}
      <nav
        aria-label="Navigasi Utama"
        style={{
          backgroundColor: 'rgba(251, 251, 253, 0.88)',
          backdropFilter: 'saturate(180%) blur(20px)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
        }}
        className="w-full h-12 apple-glass-nav border-b border-black/[0.06] sticky top-0 z-50 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8"
      >
        {/* Zone 1: Brand Wordmark */}
        <Link to="/" className="group flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            width={28}
            height={28}
            className="w-7 h-7 rounded-lg shadow-2xs border border-black/[0.08] shrink-0"
          />
          <span className="font-sans font-semibold tracking-tight text-[#1D1D1F] group-hover:text-[#064E3B] transition-colors text-sm sm:text-[15px] leading-tight whitespace-nowrap">
            {copy.brandName || APP_BRAND.name}
          </span>
        </Link>

        {/* Zone 2: 4 Core Everyday Text Navigation Links (Desktop & Tablet) */}
        <div className="hidden md:flex items-center justify-center gap-6 lg:gap-8">
          {desktopNavItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <Link
                key={item.id}
                to={item.id}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 text-[13px] tracking-tight transition-colors duration-150 ${
                  active
                    ? 'text-[#1D1D1F] font-semibold'
                    : 'font-medium text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="absolute left-0 right-0 -bottom-1 h-[1.5px] bg-[#064E3B] rounded-full" />
                )}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="dialog"
            className={`relative py-1 whitespace-nowrap shrink-0 text-[13px] tracking-tight transition-colors duration-150 inline-flex items-center gap-1 cursor-pointer ${
              dropdownOpen || isDrawerRouteActive
                ? 'text-[#1D1D1F] font-semibold'
                : 'font-medium text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
            }`}
          >
            <span>Lainnya</span>
            <MoreHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            {isDrawerRouteActive && (
              <span className="absolute left-0 right-0 -bottom-1 h-[1.5px] bg-[#064E3B] rounded-full" />
            )}
          </button>
        </div>

        {/* Zone 3: 1 Primary Action Button (Infaq) + Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/donasi"
            aria-current={isNavActive('/donasi') ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium text-[12px] tracking-tight transition-all whitespace-nowrap shrink-0 ${
              isNavActive('/donasi')
                ? 'bg-[#064E3B] text-white shadow-2xs'
                : 'bg-[#064E3B] hover:bg-emerald-950 text-white'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Infaq &amp; Munajat</span>
          </Link>

          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="dialog"
            aria-label={isAdminLoggedIn ? `Menu Kurator ${user?.displayName || ''}` : 'Buka Menu Lengkap Ziarah Nusantara'}
            className={`min-h-[34px] px-2.5 py-1.5 rounded-full transition-all flex items-center justify-center gap-1.5 border cursor-pointer text-xs font-medium whitespace-nowrap shrink-0 ${
              isAdminLoggedIn
                ? 'text-[#064E3B] bg-white border-[#064E3B]/30 shadow-2xs'
                : 'text-[#1D1D1F]/85 bg-white/85 border-black/[0.08] hover:text-[#1D1D1F] hover:border-black/20'
            }`}
            title="Menu Lengkap Ziarah Nusantara"
          >
            {isAdminLoggedIn && user ? (
              <>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profil Kurator'}
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <UserCog className="w-4 h-4 text-[#064E3B]" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Menu</span>
              </>
            ) : (
              <>
                <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
                <span className="md:hidden">Menu</span>
              </>
            )}
          </button>
        </div>
      </nav>

      {/* Grouped Navigation Drawer (Ibadah & Panduan / Arsip & Transparansi) */}
      {dropdownOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[2800] flex justify-end">
            <div
              className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs"
              onClick={() => setDropdownOpen(false)}
              aria-hidden="true"
            />
            <aside
              role="dialog"
              aria-label="Menu Lengkap Ziarah Nusantara"
              className="relative z-10 w-full max-w-sm bg-[#FAF8F5] h-full overflow-y-auto shadow-2xl border-l border-stone-200/90 p-5 sm:p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/favicon.svg"
                      alt=""
                      aria-hidden="true"
                      width={28}
                      height={28}
                      className="w-7 h-7 rounded-lg border border-black/[0.08] shrink-0"
                    />
                    <div>
                      <p className="font-serif font-bold text-stone-900 text-sm">
                        Menu Ziarah Nusantara
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Pilih panduan ibadah atau arsip sejarah
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(false)}
                    aria-label="Tutup Menu"
                    className="w-9 h-9 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {isAdminLoggedIn && user && (
                  <div className="px-3.5 py-2.5 bg-white rounded-xl border border-stone-200/80">
                    <p className="text-xs font-semibold text-stone-900 truncate">{user.displayName}</p>
                    <p className="text-[11px] text-stone-600 truncate">{user.email}</p>
                  </div>
                )}

                {/* KELOMPOK 1: Ibadah & Panduan */}
                <div className="space-y-2">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#064E3B]">
                    Ibadah &amp; Panduan
                  </p>
                  <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100 overflow-hidden">
                    <Link
                      to="/munajat-7-malam"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <BookOpen className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                        <span>Panduan Munajat 7 Malam</span>
                      </span>
                      <span className="text-[11px] text-stone-500">PDF Gratis</span>
                    </Link>

                    <Link
                      to="/lingkar-doa"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <HeartHandshake className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                        <span>Lingkar Doa Jumat Malam</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Jamaah</span>
                    </Link>

                    <Link
                      to="/doa"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bookmark className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                        <span>Kumpulan Doa</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Arab–Latin</span>
                    </Link>

                    <Link
                      to="/panduan-rute"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <MapIcon className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                        <span>Panduan Rute Rombongan</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Buku Saku</span>
                    </Link>
                  </div>
                </div>

                {/* KELOMPOK 2: Arsip & Transparansi */}
                <div className="space-y-2">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-stone-600">
                    Arsip &amp; Transparansi
                  </p>
                  <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100 overflow-hidden">
                    <Link
                      to="/rubrik"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <ScrollText className="w-4 h-4 text-stone-700 shrink-0" aria-hidden="true" />
                        <span>Rubrik Kisah</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Sejarah</span>
                    </Link>

                    <Link
                      to="/artikel"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <BookOpen className="w-4 h-4 text-stone-700 shrink-0" aria-hidden="true" />
                        <span>Artikel</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Kajian</span>
                    </Link>

                    <Link
                      to="/kurasi"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-stone-700 shrink-0" aria-hidden="true" />
                        <span>Standar Kurasi</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Metodologi</span>
                    </Link>

                    <Link
                      to="/donasi"
                      onClick={() => setDropdownOpen(false)}
                      className="px-4 py-3 text-xs font-semibold text-[#064E3B] hover:bg-emerald-50/60 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <HeartHandshake className="w-4 h-4 text-[#064E3B] shrink-0" aria-hidden="true" />
                        <span>Infaq &amp; Dinding Munajat</span>
                      </span>
                      <span className="text-[11px] text-[#064E3B]">Sukarela</span>
                    </Link>
                  </div>
                </div>

                {/* Aksi Partisipasi & Aplikasi */}
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenKontribusi();
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs font-medium text-stone-700 bg-white hover:bg-stone-100 border border-stone-200/80 rounded-xl flex items-center transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 mr-2.5 text-[#064E3B]" aria-hidden="true" />
                    <span>Kontribusi Riwayat / Makam</span>
                  </button>

                  {!isInstalled && (isInstallable || isIOS) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        if (isInstallable) {
                          install();
                        } else if (isIOS) {
                          setShowIOSGuide(true);
                        }
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#064E3B] bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/80 rounded-xl flex items-center transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 mr-2.5 text-[#064E3B]" aria-hidden="true" />
                      <span>Pasang Aplikasi (Mode Offline)</span>
                    </button>
                  )}

                  {isAdminLoggedIn && (
                    <div className="pt-2 space-y-1.5">
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center transition-colors"
                      >
                        <UserCog className="w-4 h-4 mr-2.5 text-[#064E3B]" aria-hidden="true" />
                        <span>Panel Kurator</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          handleLogout();
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-rose-700 bg-white hover:bg-rose-50 border border-rose-200/70 rounded-xl flex items-center transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 mr-2.5" aria-hidden="true" />
                        <span>Keluar Akun</span>
                      </button>
                    </div>
                  )}

                  {isInIframe && (
                    <button
                      type="button"
                      onClick={() => {
                        window.open(window.location.href, '_blank');
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-700 bg-white hover:bg-stone-100 border border-stone-200/80 rounded-xl flex items-center transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 mr-2.5 text-stone-600" aria-hidden="true" />
                      <span>Buka di Tab Baru</span>
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}

      {/* Unified Floating Bottom Navigation Bar for Mobile (Exact 5 Everyday Buttons) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <nav
            aria-label="Navigasi Utama Mobile"
            className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-0 z-[2500] md:hidden px-3 pointer-events-none"
          >
            <div className="grid grid-cols-5 items-center w-full max-w-[420px] mx-auto px-1.5 py-1.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-t border-black/[0.08] text-[#1D1D1F] shadow-[0_12px_32px_rgba(0,0,0,0.12)] pointer-events-auto">
              {/* 1. Beranda (/) */}
              <Link
                to="/"
                aria-current={isNavActive('/') ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl gap-1 min-h-[50px] transition-all ${
                  isNavActive('/')
                    ? 'bg-[#1D1D1F] text-white shadow-2xs'
                    : 'text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full">
                  Beranda
                </span>
              </Link>

              {/* 2. Peta (/peta) */}
              <Link
                to="/peta"
                aria-current={isNavActive('/peta') ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl gap-1 min-h-[50px] transition-all ${
                  isNavActive('/peta')
                    ? 'bg-[#1D1D1F] text-white shadow-2xs'
                    : 'text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
                }`}
              >
                <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full">
                  Peta
                </span>
              </Link>

              {/* 3. Doa & Tahlil (/panduan) */}
              <Link
                to="/panduan"
                aria-current={isNavActive('/panduan') ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl gap-1 min-h-[50px] transition-all ${
                  isNavActive('/panduan')
                    ? 'bg-[#1D1D1F] text-white shadow-2xs'
                    : 'text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full">
                  Doa &amp; Tahlil
                </span>
              </Link>

              {/* 4. Buku Yasin (/buku-yasin) */}
              <Link
                to="/buku-yasin"
                aria-current={isNavActive('/buku-yasin') ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl gap-1 min-h-[50px] transition-all ${
                  isNavActive('/buku-yasin')
                    ? 'bg-[#1D1D1F] text-white shadow-2xs'
                    : 'text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
                }`}
              >
                <ScrollText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full">
                  Buku Yasin
                </span>
              </Link>

              {/* 5. Menu / Lainnya */}
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="dialog"
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl gap-1 min-h-[50px] transition-all cursor-pointer ${
                  dropdownOpen || isDrawerRouteActive
                    ? 'bg-[#064E3B] text-white shadow-2xs'
                    : 'text-[#1D1D1F]/80 hover:text-[#1D1D1F]'
                }`}
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full">
                  Lainnya
                </span>
              </button>
            </div>
          </nav>,
          document.body
        )}

      {/* iOS PWA Install Guide Modal */}
      {showIOSGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-stone-200/80">
              <h3 className="text-lg font-serif font-semibold text-stone-900">Pasang di iPhone / iPad</h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                1. Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                <br />
                2. Geser ke bawah lalu pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-stone-900 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
});
