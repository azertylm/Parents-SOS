import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutGrid,
  Crown,
  Heart,
  BarChart2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  MoreHorizontal,
  Star,
  X,
  Check,
  Smartphone,
  MessageSquare,
  Printer,
  Globe,
  User,
  Sparkles,
} from 'lucide-react';

interface AlphabetteSuiteApp {
  id: string;
  name: string;
  desc: string;
  url: string;
  isNew?: boolean;
}

const ALPHABETTE_APPS: AlphabetteSuiteApp[] = [
  {
    id: 'papa-maman-sos',
    name: 'Papa/Maman SOS',
    desc: 'Questions impossibles, histoires du soir & défis anti-crises',
    url: '#accueil',
    isNew: true,
  },
  {
    id: 'info-perso',
    name: 'Info Perso',
    desc: 'Coffre-fort citoyen & mémo administratif simplifié',
    url: 'https://alphabette.fr',
  },
  {
    id: 'proxilien',
    name: 'ProxiLien',
    desc: 'Entraide locale, coups de main & solidarité de quartier',
    url: 'https://alphabette.fr',
    isNew: true,
  },
  {
    id: 'courrier-clair',
    name: 'Courrier Clair',
    desc: 'Traducteur bienveillant de courriers administratifs',
    url: 'https://alphabette.fr',
  },
  {
    id: 'memo-sante',
    name: 'Mémo Santé Douce',
    desc: 'Rappels de rendez-vous et suivi familial serein',
    url: 'https://alphabette.fr',
    isNew: true,
  },
  {
    id: 'budget-zen',
    name: 'Budget Zen',
    desc: 'Visualisation claire des dépenses du foyer sans jargon',
    url: 'https://alphabette.fr',
  },
];

export type BigLevel = 0 | 1 | 2;

interface AlphabetteHeaderProps {
  bigLevel: BigLevel;
  onCycleBigLevel: () => void;
  onSetBigLevel: (level: BigLevel) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isSpeaking: boolean;
  onToggleSpeakMain: () => void;
  onResetHome: () => void;
  isVeilleuseMode: boolean;
  onToggleVeilleuseMode: () => void;
}

export const AlphabetteHeader: React.FC<AlphabetteHeaderProps> = ({
  bigLevel,
  onCycleBigLevel,
  onSetBigLevel,
  isDarkMode,
  onToggleDarkMode,
  isSpeaking,
  onToggleSpeakMain,
  onResetHome,
  isVeilleuseMode,
  onToggleVeilleuseMode,
}) => {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('alphabette_fav_apps');
      return saved ? JSON.parse(saved) : ['papa-maman-sos'];
    } catch {
      return ['papa-maman-sos'];
    }
  });

  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      return localStorage.getItem('alphabette_pinned_papamaman') === 'true';
    } catch {
      return true;
    }
  });

  const [activeModal, setActiveModal] = useState<
    null | 'apps' | 'new' | 'abonnement' | 'don' | 'install' | 'avis' | 'langue'
  >(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [simpleModeNotice, setSimpleModeNotice] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'FR' | 'EN' | 'ES'>('FR');

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('alphabette_fav_apps', JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('alphabette_pinned_papamaman', String(isPinned));
    } catch {
      // ignore storage errors
    }
  }, [isPinned]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTogglePin = () => {
    setIsPinned((prev) => !prev);
    setMenuOpen(false);
  };

  const handleSimpleMode = () => {
    const nextLevel: BigLevel = bigLevel === 0 ? 1 : bigLevel === 1 ? 2 : 0;
    onSetBigLevel(nextLevel);
    setMenuOpen(false);
    const labels: Record<BigLevel, string> = {
      0: 'Mode standard (100%) rétabli sur tout le site.',
      1: 'Mode BIG 1 (Grand +25%) activé sur tout le site.',
      2: 'Mode BIG 2 (Très Grand XXL +50%) activé sur tout le site.',
    };
    setSimpleModeNotice(labels[nextLevel]);
    setTimeout(() => setSimpleModeNotice(null), 3500);
  };

  const handlePrint = () => {
    setMenuOpen(false);
    window.print();
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full no-print select-none shadow-sm">
        {/* 1. BARRE SUPÉRIEURE (Top Bar Écosystème) */}
        <div
          className={`w-full h-[46px] sm:h-[50px] px-[10px] sm:px-[16px] flex items-center justify-between gap-[6px] flex-nowrap text-white transition-colors ${
            isVeilleuseMode
              ? 'bg-[#080604] border-b border-[#291d0e]'
              : isDarkMode
              ? 'bg-[#0b1220]'
              : 'bg-[#182334]'
          }`}
        >
          {/* Bloc de gauche */}
          <div className="flex items-center gap-[6px] sm:gap-[10px] min-w-0 flex-nowrap">
            {/* 1. Logo + Nom alphabette */}
            <a
              href="https://alphabette.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-[6px] shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 rounded-[8px]"
              aria-label="Accéder au portail alphabette.fr"
            >
              <span className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px] rounded-full bg-[#3355d1] flex items-center justify-center text-white font-bold text-[15px] sm:text-[16px] leading-none">
                a
              </span>
              <span className="font-bold lowercase text-[15px] sm:text-[17px] tracking-tight text-white whitespace-nowrap">
                alphabette
              </span>
            </a>

            {/* 2. Bouton .eu */}
            <a
              href="https://alphabette.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[12px] sm:text-[13px] font-semibold text-white shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
              aria-label="Laboratoire alphabette.eu"
            >
              .eu
            </a>

            {/* 3. Bouton Toutes les applis */}
            <button
              type="button"
              onClick={() => setActiveModal('apps')}
              aria-label="Toutes les applis de la suite Alphabette"
              className="w-[34px] h-[34px] sm:w-auto sm:h-[36px] sm:px-[10px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center gap-[6px] text-white shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              <LayoutGrid className="w-[17px] h-[17px] shrink-0" />
              <span className="hidden sm:inline text-[12.5px] font-medium whitespace-nowrap">
                Toutes les applis
              </span>
            </button>

            {/* 4. Bouton NEW */}
            <button
              type="button"
              onClick={() => setActiveModal('new')}
              aria-label="Voir les nouveautés Alphabette"
              className="w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              <span className="px-[4px] py-[1px] rounded-[4px] bg-gradient-to-r from-sky-200 to-sky-400 text-[#0f172a] text-[9px] font-extrabold uppercase leading-tight tracking-tight">
                NEW
              </span>
            </button>
          </div>

          {/* Bloc de droite : Bouton Abonnement */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveModal('abonnement')}
              aria-label="Informations sur l'abonnement Alphabette"
              className="h-[34px] sm:h-[36px] px-[10px] sm:px-[14px] rounded-full bg-white/10 hover:bg-white/15 border-[1.5px] border-[#f59e0b] flex items-center justify-center gap-[5px] shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              <Crown className="w-[14px] h-[14px] text-[#f59e0b] shrink-0" />
              <span className="text-[12.5px] sm:text-[13.5px] font-bold text-[#fbbf24] whitespace-nowrap">
                Abonnement
              </span>
            </button>
          </div>
        </div>

        {/* 2. BARRE INFÉRIEURE (Barre d'Application & Accessibilité) */}
        <div
          className={`w-full h-[54px] sm:h-[58px] px-[10px] sm:px-[16px] flex items-center justify-between gap-[6px] flex-nowrap border-b transition-colors ${
            isVeilleuseMode
              ? 'bg-[#050403] border-[#291d0e] text-[#fbbf24]'
              : isDarkMode
              ? 'bg-[#0f172a] border-[#334155] text-white'
              : 'bg-[#ffffff] border-[#e2e8f0] text-[#0f172a]'
          }`}
        >
          {/* Bloc de gauche : Titre & Sous-titre */}
          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <button
              type="button"
              onClick={onResetHome}
              className="flex items-center gap-[5px] text-left min-w-0 focus-visible:outline-2 focus-visible:outline-amber-500 rounded-[4px] cursor-pointer"
              aria-label="Papa/Maman SOS - Retour à l'accueil"
            >
              <span
                className={`font-bold text-[14.5px] sm:text-[20px] tracking-tight truncate leading-tight ${
                  isVeilleuseMode
                    ? 'text-[#fbbf24]'
                    : isDarkMode
                    ? 'text-[#ffffff]'
                    : 'text-[#3f51b5]'
                }`}
              >
                Papa/Maman SOS
              </span>
              {isPinned && (
                <Star
                  className="w-[13px] h-[13px] text-[#f59e0b] fill-[#f59e0b] shrink-0"
                  aria-label="Application épinglée"
                />
              )}
            </button>
            <span
              className={`text-[9px] sm:text-[10.5px] uppercase tracking-[0.04em] truncate leading-tight ${
                isVeilleuseMode
                  ? 'text-[#d97706]'
                  : isDarkMode
                  ? 'text-[#94a3b8]'
                  : 'text-[#64748b]'
              }`}
            >
              PARENTALITÉ DOUCE 3-12 ANS
            </span>
          </div>

          {/* Bloc de droite : 5 boutons obligatoires */}
          <div className="flex items-center gap-[4px] sm:gap-[7px] shrink-0">
            {/* 1. Bouton Don */}
            <button
              type="button"
              onClick={() => setActiveModal('don')}
              aria-label="Soutenir Alphabette par un don"
              className="w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-[10px] sm:rounded-[11px] bg-[#db2777] hover:bg-[#be185d] flex items-center justify-center text-white shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-pink-400 cursor-pointer"
            >
              <Heart className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] fill-white text-white" />
            </button>

            {/* 2. Bouton BIG (3 niveaux sur tout le site : Normal -> BIG 1 -> BIG 2 XXL) */}
            <button
              type="button"
              onClick={onCycleBigLevel}
              aria-pressed={bigLevel > 0}
              aria-label={`Taille du texte sur tout le site : ${
                bigLevel === 0
                  ? 'Normal (cliquer pour BIG 1)'
                  : bigLevel === 1
                  ? 'BIG 1 Grand (cliquer pour BIG 2 XXL)'
                  : 'BIG 2 Très Grand XXL (cliquer pour revenir à Normal)'
              }`}
              title={
                bigLevel === 0
                  ? 'Activer Mode BIG 1 (+25% sur tout le site)'
                  : bigLevel === 1
                  ? 'Activer Mode BIG 2 XXL (+50% sur tout le site)'
                  : 'Revenir à la taille normale'
              }
              className={`h-[34px] sm:h-[38px] px-[8px] sm:px-[11px] rounded-[10px] sm:rounded-[11px] flex items-center justify-center gap-[4px] text-white font-bold text-[12px] sm:text-[14px] shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-400 cursor-pointer ${
                bigLevel === 2
                  ? 'bg-[#b45309] ring-2 ring-amber-300'
                  : bigLevel === 1
                  ? 'bg-[#312e81] ring-2 ring-amber-400'
                  : 'bg-[#4338ca] hover:bg-[#3730a3]'
              }`}
            >
              <span>{bigLevel === 0 ? 'BIG' : bigLevel === 1 ? 'BIG 1' : 'BIG 2'}</span>
              <BarChart2 className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] shrink-0" />
            </button>

            {/* 3. Bouton Mode Nuit / Jour (et Veilleuse) */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={
                isDarkMode
                  ? 'Passer en mode jour clair'
                  : 'Passer en mode nuit apaisé'
              }
              className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-full border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                isVeilleuseMode
                  ? 'bg-[#1c1308] border-[#78350f] text-[#fbbf24]'
                  : isDarkMode
                  ? 'bg-[#1e293b] border-[#334155] text-[#fbbf24]'
                  : 'bg-[#f1f5f9] border-[#e2e8f0] text-[#334155]'
              }`}
            >
              {isDarkMode || isVeilleuseMode ? (
                <Sun className="w-[17px] h-[17px]" />
              ) : (
                <Moon className="w-[17px] h-[17px]" />
              )}
            </button>

            {/* 4. Bouton Lecture à haute voix */}
            <button
              type="button"
              onClick={onToggleSpeakMain}
              aria-pressed={isSpeaking}
              aria-label={
                isSpeaking
                  ? 'Arrêter la lecture à haute voix'
                  : 'Lire le contenu principal à haute voix'
              }
              className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-full border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 cursor-pointer ${
                isSpeaking
                  ? 'bg-[#047857] border-[#059669] text-white'
                  : isVeilleuseMode
                  ? 'bg-[#1c1308] border-[#78350f] text-[#fbbf24]'
                  : isDarkMode
                  ? 'bg-[#1e293b] border-[#334155] text-slate-200'
                  : 'bg-[#f1f5f9] border-[#e2e8f0] text-[#334155]'
              }`}
            >
              {isSpeaking ? (
                <VolumeX className="w-[17px] h-[17px]" />
              ) : (
                <Volume2 className="w-[17px] h-[17px]" />
              )}
            </button>

            {/* 5. Bouton Plus d'options (...) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Plus d'options"
                className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-full border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                  isVeilleuseMode
                    ? 'bg-[#1c1308] border-[#78350f] text-[#fbbf24]'
                    : isDarkMode
                    ? 'bg-[#1e293b] border-[#334155] text-slate-200'
                    : 'bg-[#f1f5f9] border-[#e2e8f0] text-[#334155]'
                }`}
              >
                <MoreHorizontal className="w-[17px] h-[17px]" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Menu d'options de l'application"
                  className={`absolute right-0 mt-[8px] w-[260px] rounded-[14px] border shadow-xl py-[6px] z-50 ${
                    isVeilleuseMode
                      ? 'bg-[#120c06] border-[#45270d] text-[#fbbf24]'
                      : isDarkMode
                      ? 'bg-[#1e293b] border-[#334155] text-slate-100'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  {/* 1. ⭐ Épingler cette appli */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleTogglePin}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center justify-between hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-[10px]">
                      <span aria-hidden="true">⭐</span>
                      <span>Épingler cette appli</span>
                    </span>
                    {isPinned && <Check className="w-[15px] h-[15px] text-amber-500" />}
                  </button>

                  {/* 2. 👤 Mon inscription */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('abonnement');
                    }}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center gap-[10px] hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">👤</span>
                    <span>Mon inscription</span>
                  </button>

                  {/* 3. 🧘 Mode simple */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSimpleMode}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center justify-between hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-[10px]">
                      <span aria-hidden="true">🧘</span>
                      <span>Mode simple</span>
                    </span>
                    <span className="text-[11px] font-semibold text-amber-500">
                      {bigLevel === 0 ? 'Normal' : bigLevel === 1 ? 'BIG 1' : 'BIG 2 XXL'}
                    </span>
                  </button>

                  {/* 4. 📱 Installer sur mon téléphone */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('install');
                    }}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center gap-[10px] hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">📱</span>
                    <span>Installer sur mon téléphone</span>
                  </button>

                  {/* 5. 💬 Donner mon avis */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setFeedbackSent(false);
                      setActiveModal('avis');
                    }}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center gap-[10px] hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">💬</span>
                    <span>Donner mon avis</span>
                  </button>

                  {/* 6. 🖨️ Imprimer */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handlePrint}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center gap-[10px] hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">🖨️</span>
                    <span>Imprimer</span>
                  </button>

                  {/* 7. 🌐 Langue */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('langue');
                    }}
                    className="w-full px-[14px] py-[10px] text-left text-[14px] font-medium flex items-center justify-between hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-[10px]">
                      <span aria-hidden="true">🌐</span>
                      <span>Langue</span>
                    </span>
                    <span className="text-[12px] font-bold px-[6px] py-[2px] rounded bg-amber-500/15 text-amber-500">
                      {selectedLang}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bandeau notification Mode Simple */}
        {simpleModeNotice && (
          <div className="w-full bg-amber-500 text-slate-950 px-[16px] py-[8px] text-[13px] font-semibold flex items-center justify-between">
            <span>{simpleModeNotice}</span>
            <button
              type="button"
              onClick={() => setSimpleModeNotice(null)}
              className="underline ml-[12px] text-[12px] cursor-pointer"
            >
              Fermer
            </button>
          </div>
        )}
      </header>

      {/* MODALES DE LA DOUBLE BARRE ALPHABETTE */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="alphabette-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/70 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[480px] rounded-[20px] border p-[22px] shadow-2xl transition-colors ${
              isVeilleuseMode
                ? 'bg-[#110c06] border-[#523010] text-[#fbbf24]'
                : isDarkMode
                ? 'bg-[#1e293b] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Modale 1 : Toutes les applis */}
            {activeModal === 'apps' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                    Toutes les applis Alphabette
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <p className="text-[13.5px] opacity-80 mb-[14px]">
                  Cliquez sur l’étoile à droite d’une application pour l’ajouter à vos favoris.
                </p>
                <div className="space-y-[8px] max-h-[320px] overflow-y-auto pr-[4px]">
                  {ALPHABETTE_APPS.map((app) => {
                    const isFav = favorites.includes(app.id);
                    return (
                      <div
                        key={app.id}
                        className={`p-[12px] rounded-[12px] border flex items-center justify-between gap-[10px] ${
                          isVeilleuseMode
                            ? 'bg-[#1b1208] border-[#3d250d]'
                            : isDarkMode
                            ? 'bg-slate-800/70 border-slate-700'
                            : 'bg-slate-50 border-slate-200/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[15px] flex items-center gap-[6px]">
                            <span>{app.name}</span>
                            {app.id === 'papa-maman-sos' && (
                              <span className="text-[11px] font-normal opacity-75">
                                · Active
                              </span>
                            )}
                          </div>
                          <p className="text-[12.5px] opacity-75 truncate">{app.desc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(app.id)}
                          aria-label={
                            isFav
                              ? `Retirer ${app.name} des favoris`
                              : `Mettre ${app.name} en favori`
                          }
                          className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-[18px] hover:bg-amber-500/15 shrink-0 cursor-pointer"
                        >
                          {isFav ? '⭐' : '☆'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-[18px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[18px] py-[10px] rounded-[10px] bg-[#3355d1] hover:bg-[#2744b0] text-white font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale 2 : Nouveautés (NEW) */}
            {activeModal === 'new' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                    Nouveautés de la suite
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div className="space-y-[10px]">
                  {ALPHABETTE_APPS.filter((a) => a.isNew).map((app) => {
                    const isFav = favorites.includes(app.id);
                    return (
                      <div
                        key={app.id}
                        className={`p-[12px] rounded-[12px] border flex items-center justify-between gap-[10px] ${
                          isVeilleuseMode
                            ? 'bg-[#1b1208] border-[#3d250d]'
                            : isDarkMode
                            ? 'bg-slate-800/70 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[15px]">{app.name}</div>
                          <p className="text-[13px] opacity-80">{app.desc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(app.id)}
                          aria-label={
                            isFav
                              ? `Retirer ${app.name} des favoris`
                              : `Mettre ${app.name} en favori`
                          }
                          className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-[18px] hover:bg-amber-500/15 shrink-0 cursor-pointer"
                        >
                          {isFav ? '⭐' : '☆'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-[18px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[18px] py-[10px] rounded-[10px] bg-[#3355d1] hover:bg-[#2744b0] text-white font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale 3 : Abonnement */}
            {activeModal === 'abonnement' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <div className="flex items-center gap-[8px]">
                    <Crown className="w-[22px] h-[22px] text-[#f59e0b]" />
                    <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                      Abonnement Alphabette
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div
                  className={`p-[16px] rounded-[14px] border mb-[16px] ${
                    isVeilleuseMode
                      ? 'bg-[#1d1307] border-[#78350f]'
                      : isDarkMode
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <p className="text-[15px] leading-relaxed font-semibold">
                    Lancement de l’abonnement payant le{' '}
                    <span className="underline decoration-amber-500">7 mai</span> au tarif de{' '}
                    <strong>15 € / an pour une appli</strong>, ou{' '}
                    <strong>40 € / an pour toutes les applis</strong>.
                  </p>
                </div>
                <p className="text-[13.5px] opacity-85 leading-relaxed mb-[18px]">
                  Un compte unique pour toute la famille, sans publicité, sans revente de données
                  et conçu selon les principes Tech for Good d’Alphabette.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[18px] py-[10px] rounded-[10px] bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-bold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale 4 : Don */}
            {activeModal === 'don' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <div className="flex items-center gap-[8px]">
                    <Heart className="w-[20px] h-[20px] text-[#db2777] fill-[#db2777]" />
                    <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                      Soutenir l’écosystème Alphabette
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <p className="text-[14px] leading-relaxed opacity-90 mb-[16px]">
                  Papa/Maman SOS est développé avec soin pour accompagner les parents au quotidien,
                  sans traqueurs publicitaires. Votre soutien aide à maintenir l’infrastructure libre
                  et accessible.
                </p>
                <div className="flex items-center justify-between gap-[10px]">
                  <a
                    href="https://alphabette.fr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-[16px] py-[10px] rounded-[10px] bg-[#db2777] hover:bg-[#be185d] text-white font-bold text-[14px]"
                  >
                    Soutenir sur alphabette.fr
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[16px] py-[10px] rounded-[10px] border border-current/20 font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale 5 : Installer sur mon téléphone */}
            {activeModal === 'install' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <div className="flex items-center gap-[8px]">
                    <Smartphone className="w-[20px] h-[20px] text-amber-500" />
                    <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                      Installer sur mon téléphone
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <ol className="space-y-[10px] text-[14px] leading-relaxed mb-[18px] list-decimal list-inside">
                  <li>
                    <strong>Sur Android (Chrome) :</strong> appuyez sur le menu ⋮ en haut à droite
                    puis choisissez <em>« Ajouter à l’écran d’accueil »</em>.
                  </li>
                  <li>
                    <strong>Sur iPhone (Safari) :</strong> appuyez sur le bouton Partager en bas de
                    l’écran puis choisissez <em>« Sur l’écran d’accueil »</em>.
                  </li>
                </ol>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[18px] py-[10px] rounded-[10px] bg-[#3355d1] text-white font-semibold text-[14px] cursor-pointer"
                  >
                    Compris
                  </button>
                </div>
              </div>
            )}

            {/* Modale 6 : Donner mon avis */}
            {activeModal === 'avis' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <div className="flex items-center gap-[8px]">
                    <MessageSquare className="w-[20px] h-[20px] text-amber-500" />
                    <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                      Donner mon avis
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                {feedbackSent ? (
                  <div className="py-[12px] text-[14.5px] font-medium text-emerald-500">
                    Merci beaucoup pour votre retour précieux ! Il a été enregistré.
                  </div>
                ) : (
                  <>
                    <label
                      htmlFor="feedback-input"
                      className="block text-[13.5px] mb-[8px] opacity-85"
                    >
                      Une idée d’histoire, une question d’enfant ou une suggestion ?
                    </label>
                    <textarea
                      id="feedback-input"
                      rows={3}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Votre message bienveillant..."
                      className={`w-full rounded-[12px] border p-[10px] text-[14px] mb-[14px] ${
                        isVeilleuseMode
                          ? 'bg-[#1a1107] border-[#523010] text-[#fbbf24]'
                          : isDarkMode
                          ? 'bg-slate-800 border-slate-700 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </>
                )}
                <div className="flex justify-end gap-[10px]">
                  {!feedbackSent && (
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackSent(true);
                        setFeedbackText('');
                      }}
                      className="px-[16px] py-[10px] rounded-[10px] bg-amber-500 text-slate-950 font-bold text-[14px] cursor-pointer"
                    >
                      Envoyer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[16px] py-[10px] rounded-[10px] border border-current/20 font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale 7 : Langue */}
            {activeModal === 'langue' && (
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <div className="flex items-center gap-[8px]">
                    <Globe className="w-[20px] h-[20px] text-amber-500" />
                    <h2 id="alphabette-modal-title" className="text-[20px] font-bold">
                      Langue de l’interface
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la fenêtre"
                    className="w-[36px] h-[36px] rounded-full flex items-center justify-center hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div className="space-y-[8px] mb-[16px]">
                  {(
                    [
                      { code: 'FR', label: 'Français (France)' },
                      { code: 'EN', label: 'Français simplifié / Facile à lire' },
                      { code: 'ES', label: 'Français (Mode Veilleuse vocale lente)' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setSelectedLang(item.code);
                        if (item.code === 'ES' && !isVeilleuseMode) {
                          onToggleVeilleuseMode();
                        }
                        setActiveModal(null);
                      }}
                      className={`w-full p-[12px] rounded-[12px] border text-left flex items-center justify-between cursor-pointer ${
                        selectedLang === item.code
                          ? 'border-amber-500 bg-amber-500/10 font-bold'
                          : 'border-current/15'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-[12px] font-bold">{item.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
