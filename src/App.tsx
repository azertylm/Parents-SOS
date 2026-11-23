import React, { useState, useRef, useEffect } from 'react';
import {
  HelpCircle,
  BookOpen,
  Gamepad2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Send,
  RotateCcw,
  CheckCircle2,
  Compass,
  Clock,
  HeartHandshake,
  Lightbulb,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { AlphabetteHeader, BigLevel } from './components/AlphabetteHeader';
import {
  AgeGroup,
  PourquoiAnswer,
  POURQUOI_PRESETS,
  STORY_PRESETS,
  ANTICRISE_PRESETS,
  AntiCriseResult,
} from './data/demoData';

type TabId = 'pourquoi' | 'histoire' | 'anticrise';

interface ActiveStoryState {
  title: string;
  childName: string;
  companion: string;
  part1: string;
  choiceA: string;
  choiceB: string;
  chosenOption: string | null;
  part2: string | null;
  goodnightWhisper: string | null;
  presetId?: string;
}

// Type declaration for browser SpeechRecognition
interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export default function App() {
  // Global accessibility & lighting states (3-level BIG mode: 0 = Normal, 1 = BIG 1, 2 = BIG 2 XXL)
  const [activeTab, setActiveTab] = useState<TabId>('pourquoi');
  const [bigLevel, setBigLevel] = useState<BigLevel>(() => {
    try {
      const saved = localStorage.getItem('papamaman_big_level');
      if (saved === '1') return 1;
      if (saved === '2') return 2;
      if (localStorage.getItem('papamaman_big_mode') === 'true') return 1;
      return 0;
    } catch {
      return 0;
    }
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('papamaman_dark_mode') === 'true';
    } catch {
      return false;
    }
  });
  // Veilleuse / Lecture Nuit mode: zero blue light (warm amber on pure black + larger readable font + slow calm TTS)
  const [isVeilleuseMode, setIsVeilleuseMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('papamaman_veilleuse_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingSection, setSpeakingSection] = useState<string | null>(null);

  // --- ONGLET 1: MODE "POURQUOI ?" ---
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('6-8 ans');
  const [questionInput, setQuestionInput] = useState<string>(POURQUOI_PRESETS[0].question);
  const [selectedPourquoiId, setSelectedPourquoiId] = useState<string | null>(
    POURQUOI_PRESETS[0].id
  );
  const [pourquoiAnswer, setPourquoiAnswer] = useState<PourquoiAnswer>(
    POURQUOI_PRESETS[0].answersByAge['6-8 ans']
  );
  const [pourquoiLoading, setPourquoiLoading] = useState<boolean>(false);
  const [pourquoiError, setPourquoiError] = useState<string | null>(null);
  const [isListeningMic, setIsListeningMic] = useState<boolean>(false);

  // --- ONGLET 2: HISTOIRE DU SOIR INTERACTIVE ---
  const [childName, setChildName] = useState<string>(STORY_PRESETS[0].childName);
  const [companion, setCompanion] = useState<string>(STORY_PRESETS[0].companion);
  const [dayEvent, setDayEvent] = useState<string>(STORY_PRESETS[0].dayEvent);
  const [storyDuration, setStoryDuration] = useState<'3 min' | '5 min'>(
    STORY_PRESETS[0].duration
  );
  const [activeStory, setActiveStory] = useState<ActiveStoryState>({
    title: STORY_PRESETS[0].title,
    childName: STORY_PRESETS[0].childName,
    companion: STORY_PRESETS[0].companion,
    part1: STORY_PRESETS[0].part1,
    choiceA: STORY_PRESETS[0].choiceA,
    choiceB: STORY_PRESETS[0].choiceB,
    chosenOption: null,
    part2: null,
    goodnightWhisper: null,
    presetId: STORY_PRESETS[0].id,
  });
  const [storyLoading, setStoryLoading] = useState<boolean>(false);
  const [endingLoading, setEndingLoading] = useState<boolean>(false);
  const [storyError, setStoryError] = useState<string | null>(null);

  // --- ONGLET 3: BOÎTE "ANTI-CRISES" PAR LE JEU ---
  const [selectedCriseId, setSelectedCriseId] = useState<string | null>(
    ANTICRISE_PRESETS[0].id
  );
  const [customCriseInput, setCustomCriseInput] = useState<string>('');
  const [activeCriseSituation, setActiveCriseSituation] = useState<string>(
    ANTICRISE_PRESETS[0].situation
  );
  const [criseResult, setCriseResult] = useState<AntiCriseResult>(
    ANTICRISE_PRESETS[0].result
  );
  const [criseLoading, setCriseLoading] = useState<boolean>(false);
  const [criseError, setCriseError] = useState<string | null>(null);

  const mainContentRef = useRef<HTMLElement>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode || isVeilleuseMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('papamaman_dark_mode', String(isDarkMode));
    } catch {
      // ignore
    }
  }, [isDarkMode, isVeilleuseMode]);

  // Apply 3-level BIG mode to the entire site (<html data-big-level="0|1|2">)
  useEffect(() => {
    const effectiveLevel: BigLevel =
      bigLevel === 0 && isVeilleuseMode ? 1 : bigLevel;
    document.documentElement.setAttribute('data-big-level', String(effectiveLevel));
    try {
      localStorage.setItem('papamaman_big_level', String(bigLevel));
    } catch {
      // ignore
    }
  }, [bigLevel, isVeilleuseMode]);

  const handleCycleBigLevel = () => {
    setBigLevel((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : 0));
  };

  useEffect(() => {
    try {
      localStorage.setItem('papamaman_veilleuse_mode', String(isVeilleuseMode));
    } catch {
      // ignore
    }
  }, [isVeilleuseMode]);

  // Update preset answer automatically when age changes if a preset is active
  const handleSelectAge = (age: AgeGroup) => {
    setSelectedAge(age);
    if (selectedPourquoiId) {
      const found = POURQUOI_PRESETS.find((p) => p.id === selectedPourquoiId);
      if (found) {
        setPourquoiAnswer(found.answersByAge[age]);
      }
    }
  };

  // Speech Synthesis helper (Calm & Slow rate in Veilleuse mode or Story tab)
  const speakText = (text: string, sectionKey = 'main') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();

    if (isSpeaking && speakingSection === sectionKey) {
      setIsSpeaking(false);
      setSpeakingSection(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    // Slow, calm, soothing narration rate in Veilleuse mode or Bedtime story
    utterance.rate = isVeilleuseMode || activeTab === 'histoire' ? 0.84 : 0.92;
    utterance.pitch = isVeilleuseMode ? 0.92 : 0.98;

    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingSection(null);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeakingSection(null);
    };

    setIsSpeaking(true);
    setSpeakingSection(sectionKey);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleSpeakMain = () => {
    if (isSpeaking) {
      window.speechSynthesis?.cancel();
      setIsSpeaking(false);
      setSpeakingSection(null);
      return;
    }

    let textToRead = '';
    if (activeTab === 'pourquoi') {
      textToRead = `Question : ${questionInput}. Réponse courte à lire à voix haute : ${pourquoiAnswer.shortAnswer}. L'image pour bien comprendre : ${pourquoiAnswer.metaphor}. L'astuce si l'enfant redemande pourquoi : ${pourquoiAnswer.followUpTip}`;
    } else if (activeTab === 'histoire') {
      textToRead = `${activeStory.title}. ${activeStory.part1}. ${
        activeStory.part2
          ? `${activeStory.part2}. ${activeStory.goodnightWhisper || ''}`
          : `Que choisit ${activeStory.childName} ? Choix 1 : ${activeStory.choiceA}. Ou Choix 2 : ${activeStory.choiceB}.`
      }`;
    } else {
      textToRead = `Situation : ${activeCriseSituation}. Respirez : ${criseResult.calmingBreath}. Approche 1, le mini-défi : ${criseResult.challengeTitle}. ${criseResult.challengeScript}. Approche 2, le jeu de rôle : ${criseResult.roleplayTitle}. ${criseResult.roleplayScript}.`;
    }

    speakText(textToRead, 'main');
  };

  // Stop speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Voice Dictation (Web Speech Recognition API) for "Pourquoi ?"
  const handleToggleDictation = () => {
    if (isListeningMic) {
      setIsListeningMic(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setPourquoiError(
        'La dictée vocale n’est pas disponible sur ce navigateur. Vous pouvez saisir la question au clavier.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'fr-FR';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListeningMic(true);
      setPourquoiError(null);

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setQuestionInput(transcript);
          setSelectedPourquoiId(null);
        }
        setIsListeningMic(false);
      };

      recognition.onerror = () => {
        setIsListeningMic(false);
      };

      recognition.onend = () => {
        setIsListeningMic(false);
      };

      recognition.start();
    } catch {
      setIsListeningMic(false);
    }
  };

  // --- HANDLERS ONGLET 1: POURQUOI ---
  const handleSelectPourquoiPreset = (presetId: string) => {
    const found = POURQUOI_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPourquoiId(found.id);
    setQuestionInput(found.question);
    setPourquoiAnswer(found.answersByAge[selectedAge]);
    setPourquoiError(null);
  };

  const handleSubmitPourquoi = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed) return;

    // Check if matches an offline preset first if offline
    const exactPreset = POURQUOI_PRESETS.find(
      (p) => p.question.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactPreset) {
      setSelectedPourquoiId(exactPreset.id);
      setPourquoiAnswer(exactPreset.answersByAge[selectedAge]);
      setPourquoiError(null);
      return;
    }

    setPourquoiLoading(true);
    setPourquoiError(null);
    setSelectedPourquoiId(null);

    try {
      const res = await fetch('/api/sos/pourquoi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          ageGroup: selectedAge,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Impossible de générer la réponse pour le moment.');
      }
      setPourquoiAnswer({
        shortAnswer: data.shortAnswer,
        metaphor: data.metaphor,
        followUpTip: data.followUpTip,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Connexion indisponible. Utilisez les 5 questions pré-intégrées du mode hors-ligne.';
      setPourquoiError(msg);
    } finally {
      setPourquoiLoading(false);
    }
  };

  // --- HANDLERS ONGLET 2: HISTOIRE DU SOIR ---
  const handleSelectStoryPreset = (presetId: string) => {
    const found = STORY_PRESETS.find((s) => s.id === presetId);
    if (!found) return;
    setChildName(found.childName);
    setCompanion(found.companion);
    setDayEvent(found.dayEvent);
    setStoryDuration(found.duration);
    setActiveStory({
      title: found.title,
      childName: found.childName,
      companion: found.companion,
      part1: found.part1,
      choiceA: found.choiceA,
      choiceB: found.choiceB,
      chosenOption: null,
      part2: null,
      goodnightWhisper: null,
      presetId: found.id,
    });
    setStoryError(null);
  };

  const handleGenerateCustomStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoryLoading(true);
    setStoryError(null);

    try {
      const res = await fetch('/api/sos/histoire/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: childName.trim() || 'Léo',
          companion: companion.trim() || 'son doudou',
          dayEvent: dayEvent.trim() || 'une jolie promenade',
          duration: storyDuration,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Impossible de créer l’histoire.');
      }
      setActiveStory({
        title: data.title,
        childName: childName.trim() || 'Léo',
        companion: companion.trim() || 'son doudou',
        part1: data.part1,
        choiceA: data.choiceA,
        choiceB: data.choiceB,
        chosenOption: null,
        part2: null,
        goodnightWhisper: null,
        presetId: undefined,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erreur réseau. Vous pouvez utiliser nos 2 histoires interactives complètes hors-ligne ci-dessus.';
      setStoryError(msg);
    } finally {
      setStoryLoading(false);
    }
  };

  const handleChooseStoryBranch = async (optionText: string, branchKey: 'A' | 'B') => {
    // If current story is one of the 2 offline presets, load the instant offline ending!
    if (activeStory.presetId) {
      const preset = STORY_PRESETS.find((s) => s.id === activeStory.presetId);
      if (preset) {
        const ending = branchKey === 'A' ? preset.endingA : preset.endingB;
        setActiveStory((prev) => ({
          ...prev,
          chosenOption: optionText,
          part2: ending.part2,
          goodnightWhisper: ending.goodnightWhisper,
        }));
        return;
      }
    }

    // Otherwise call server-side Gemini API for custom story ending
    setEndingLoading(true);
    setStoryError(null);
    setActiveStory((prev) => ({ ...prev, chosenOption: optionText }));

    try {
      const res = await fetch('/api/sos/histoire/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: activeStory.childName,
          companion: activeStory.companion,
          part1: activeStory.part1,
          chosenOption: optionText,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Impossible de générer la fin de l’histoire.');
      }
      setActiveStory((prev) => ({
        ...prev,
        part2: data.part2,
        goodnightWhisper: data.goodnightWhisper,
      }));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erreur lors de la génération de la suite.';
      setStoryError(msg);
    } finally {
      setEndingLoading(false);
    }
  };

  // --- HANDLERS ONGLET 3: ANTI-CRISES ---
  const handleSelectCrisePreset = (presetId: string) => {
    const found = ANTICRISE_PRESETS.find((c) => c.id === presetId);
    if (!found) return;
    setSelectedCriseId(found.id);
    setActiveCriseSituation(found.situation);
    setCriseResult(found.result);
    setCriseError(null);
  };

  const handleGenerateCustomCrise = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customCriseInput.trim();
    if (!trimmed) return;

    setCriseLoading(true);
    setCriseError(null);
    setSelectedCriseId(null);
    setActiveCriseSituation(trimmed);

    try {
      const res = await fetch('/api/sos/anticrise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation: trimmed,
          ageGroup: selectedAge,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Impossible de générer les défis ludiques.');
      }
      setCriseResult({
        calmingBreath: data.calmingBreath,
        challengeTitle: data.challengeTitle,
        challengeScript: data.challengeScript,
        roleplayTitle: data.roleplayTitle,
        roleplayScript: data.roleplayScript,
        whyItWorks: data.whyItWorks,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Hors-ligne : choisissez l’un des 4 scénarios d’urgence pré-intégrés ci-dessus.';
      setCriseError(msg);
    } finally {
      setCriseLoading(false);
    }
  };

  // Theme helper classes for Zero-Blue-Light Veilleuse vs Day Cream vs Night Slate
  const surfaceBg = isVeilleuseMode
    ? 'bg-[#050403] text-[#fcd34d]'
    : isDarkMode
    ? 'bg-[#0b1120] text-slate-100'
    : 'bg-[#FAF6F0] text-slate-900';

  const cardBg = isVeilleuseMode
    ? 'bg-[#0e0a05] border-[#3b2510] text-[#fde68a]'
    : isDarkMode
    ? 'bg-[#151f32] border-slate-800 text-slate-100'
    : 'bg-white border-[#E8DFD1] text-slate-900 shadow-xs';

  const subtleCardBg = isVeilleuseMode
    ? 'bg-[#160f07] border-[#4a2e12] text-[#fbbf24]'
    : isDarkMode
    ? 'bg-slate-800/60 border-slate-700/80 text-slate-200'
    : 'bg-[#F4EFE6] border-[#E4D9C8] text-slate-800';

  const primaryBtn = isVeilleuseMode
    ? 'bg-[#d97706] hover:bg-[#b45309] text-[#050403] font-bold'
    : 'bg-[#d97706] hover:bg-[#b45309] text-white font-bold';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${surfaceBg}`}>
      {/* MANDATORY ALPHABETTE DOUBLE BAR (Fixed px dimensions, unaffected by Mode BIG) */}
      <AlphabetteHeader
        bigLevel={bigLevel}
        onCycleBigLevel={handleCycleBigLevel}
        onSetBigLevel={setBigLevel}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => {
          if (isVeilleuseMode) {
            setIsVeilleuseMode(false);
            setIsDarkMode(false);
          } else {
            setIsDarkMode((prev) => !prev);
          }
        }}
        isSpeaking={isSpeaking}
        onToggleSpeakMain={handleToggleSpeakMain}
        onResetHome={() => setActiveTab('pourquoi')}
        isVeilleuseMode={isVeilleuseMode}
        onToggleVeilleuseMode={() => setIsVeilleuseMode((prev) => !prev)}
      />

      {/* MAIN CONTENT AREA (Scales across the entire site in 3-level BIG mode or Veilleuse Mode) */}
      <main
        ref={mainContentRef}
        className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-16 overflow-x-hidden"
      >
        {/* TOP CONTEXT BAR: Hero Summary + Mode Veilleuse (Zéro Lumière Bleue) Toggle + Lecture Lente */}
        <section
          aria-label="Barre de confort nocturne et sélection d'outil"
          className={`rounded-2xl border p-4 sm:p-5 mb-5 sm:mb-6 transition-colors ${cardBg}`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wide">
                <span className={isVeilleuseMode ? 'text-[#f59e0b]' : 'text-amber-600 dark:text-amber-400'}>
                  Boîte de secours parentale
                </span>
                <span aria-hidden="true">·</span>
                <span className="opacity-75">3 à 12 ans</span>
                <span aria-hidden="true">·</span>
                <span className="opacity-75">Utilisable d’une seule main</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-balance">
                {activeTab === 'pourquoi' && 'Répondre aux « Pourquoi ? » impossibles avec douceur'}
                {activeTab === 'histoire' && 'Inventer une histoire du soir interactive et apaisante'}
                {activeTab === 'anticrise' && 'Désamorcer les petites crises du quotidien en 30 secondes'}
              </h1>
            </div>

            {/* Dedicated Mode Veilleuse / Lecture Nuit & Slow TTS Controls */}
            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setIsVeilleuseMode((prev) => !prev)}
                aria-pressed={isVeilleuseMode}
                className={`min-h-[46px] max-w-full px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold text-left transition-all cursor-pointer ${
                  isVeilleuseMode
                    ? 'bg-[#f59e0b] text-[#050403] border-[#fbbf24] shadow-md'
                    : isDarkMode
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                    : 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                }`}
              >
                {isVeilleuseMode ? (
                  <Sun className="w-4 h-4 shrink-0" />
                ) : (
                  <Moon className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <span className="leading-snug">
                  {isVeilleuseMode ? 'Quitter le Mode Veilleuse' : 'Mode Veilleuse (Zéro lumière bleue)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleSpeakMain}
                aria-pressed={isSpeaking}
                className={`min-h-[46px] max-w-full px-3.5 py-2.5 rounded-xl border flex items-center gap-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                  isSpeaking
                    ? 'bg-emerald-700 text-white border-emerald-500'
                    : isVeilleuseMode
                    ? 'bg-[#1c1308] border-[#78350f] text-[#fbbf24] hover:bg-[#291c0c]'
                    : isDarkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                    : 'bg-[#F4EFE6] border-[#E4D9C8] text-slate-800 hover:bg-[#EAE2D3]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4 shrink-0" />
                    <span className="leading-snug">Arrêter la voix</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span className="leading-snug">Lire à voix calme</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {isVeilleuseMode && (
            <p className="mt-3 pt-3 border-t border-[#3b2510] text-xs sm:text-sm text-[#d97706] flex items-start gap-2">
              <Moon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Veilleuse nocturne active :</strong> spectre ambre chaud sur fond noir pur (0% lumière bleue), police agrandie et lecture vocale ralentie pour ne pas réveiller l’enfant.
              </span>
            </p>
          )}
        </section>

        {/* PRIMARY 3-TAB ERGONOMIC SWITCHER (Zero overflow on mobile even in BIG 2 XXL) */}
        <nav
          aria-label="Outils Papa/Maman SOS"
          className={`grid grid-cols-3 gap-1.5 sm:gap-3 p-1.5 rounded-2xl border mb-6 ${
            isVeilleuseMode
              ? 'bg-[#0e0a05] border-[#3b2510]'
              : isDarkMode
              ? 'bg-[#131c2e] border-slate-800'
              : 'bg-[#EFE8DC] border-[#E2D6C3]'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('pourquoi')}
            aria-current={activeTab === 'pourquoi' ? 'page' : undefined}
            className={`min-h-[54px] min-w-0 px-2 sm:px-3 py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-xs sm:text-base text-center leading-tight transition-all cursor-pointer ${
              activeTab === 'pourquoi'
                ? isVeilleuseMode
                  ? 'bg-[#d97706] text-[#050403] shadow-sm'
                  : isDarkMode
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white text-slate-900 shadow-sm'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <HelpCircle className="w-5 h-5 shrink-0" />
            <span className="sm:hidden">Pourquoi ?</span>
            <span className="hidden sm:inline">1. Mode « Pourquoi ? »</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('histoire')}
            aria-current={activeTab === 'histoire' ? 'page' : undefined}
            className={`min-h-[54px] min-w-0 px-2 sm:px-3 py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-xs sm:text-base text-center leading-tight transition-all cursor-pointer ${
              activeTab === 'histoire'
                ? isVeilleuseMode
                  ? 'bg-[#d97706] text-[#050403] shadow-sm'
                  : isDarkMode
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white text-slate-900 shadow-sm'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            <span className="sm:hidden">Histoire</span>
            <span className="hidden sm:inline">2. Histoire du soir</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('anticrise')}
            aria-current={activeTab === 'anticrise' ? 'page' : undefined}
            className={`min-h-[54px] min-w-0 px-2 sm:px-3 py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-xs sm:text-base text-center leading-tight transition-all cursor-pointer ${
              activeTab === 'anticrise'
                ? isVeilleuseMode
                  ? 'bg-[#d97706] text-[#050403] shadow-sm'
                  : isDarkMode
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white text-slate-900 shadow-sm'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <Gamepad2 className="w-5 h-5 shrink-0" />
            <span className="sm:hidden">Anti-Crises</span>
            <span className="hidden sm:inline">3. Boîte Anti-Crises</span>
          </button>
        </nav>

        {/* ===================================================================
            ONGLET 1 : MODE "POURQUOI ?"
           =================================================================== */}
        {activeTab === 'pourquoi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Age Selector + Question Input + 5 Offline Presets */}
            <div className={`lg:col-span-5 rounded-3xl border p-4 sm:p-6 space-y-5 sm:space-y-6 min-w-0 ${cardBg}`}>
              {/* Step 1: Age Selector */}
              <div>
                <label className="block text-sm font-bold mb-2.5">
                  1. Quel âge a votre enfant ?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['3-5 ans', '6-8 ans', '9-12 ans'] as AgeGroup[]).map((age) => {
                    const active = selectedAge === age;
                    return (
                      <button
                        key={age}
                        type="button"
                        onClick={() => handleSelectAge(age)}
                        aria-pressed={active}
                        className={`min-h-[48px] min-w-0 px-2 py-2 rounded-xl border font-bold text-xs sm:text-sm text-center leading-tight transition-all cursor-pointer ${
                          active
                            ? isVeilleuseMode
                              ? 'bg-[#d97706] text-[#050403] border-[#fbbf24]'
                              : 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                            : subtleCardBg
                        }`}
                      >
                        {age}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Question Form with Voice Dictation */}
              <form onSubmit={handleSubmitPourquoi} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="pourquoi-input" className="text-sm font-bold">
                    2. Posez ou dictez sa question
                  </label>
                  <button
                    type="button"
                    onClick={handleToggleDictation}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isListeningMic
                        ? 'bg-rose-600 text-white border-rose-500'
                        : subtleCardBg
                    }`}
                  >
                    {isListeningMic ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        <span>Écoute en cours...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>Dicter la question</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <textarea
                    id="pourquoi-input"
                    rows={2}
                    value={questionInput}
                    onChange={(e) => {
                      setQuestionInput(e.target.value);
                      setSelectedPourquoiId(null);
                    }}
                    placeholder="Ex: Pourquoi le ciel est bleu ? C'est quoi les impôts ?"
                    className={`w-full rounded-2xl border p-3.5 text-base font-medium focus:outline-2 focus:outline-amber-500 ${
                      isVeilleuseMode
                        ? 'bg-[#171008] border-[#523415] text-[#fde68a]'
                        : isDarkMode
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-[#FAF6F0] border-[#D8CBB8] text-slate-900'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={pourquoiLoading}
                  className={`w-full min-h-[52px] rounded-2xl px-5 py-3 flex items-center justify-center gap-2.5 text-base transition-all cursor-pointer disabled:opacity-60 ${primaryBtn}`}
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>
                    {pourquoiLoading
                      ? 'Préparation de la réponse adaptée...'
                      : `Obtenir la réponse (${selectedAge})`}
                  </span>
                </button>
              </form>

              {pourquoiError && (
                <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs sm:text-sm">
                  {pourquoiError}
                </div>
              )}

              {/* Step 3: 5 Pre-integrated Offline Demo Questions */}
              <div className="pt-2 border-t border-current/10">
                <div className="text-xs font-bold uppercase tracking-wider opacity-70 mb-3">
                  5 Questions classiques pré-intégrées (Accès instantané)
                </div>
                <div className="space-y-2">
                  {POURQUOI_PRESETS.map((preset) => {
                    const isSelected = selectedPourquoiId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPourquoiPreset(preset.id)}
                        className={`w-full min-h-[48px] p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? isVeilleuseMode
                              ? 'bg-[#26190a] border-[#f59e0b] text-[#fbbf24] font-bold'
                              : isDarkMode
                              ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                              : 'bg-amber-50 border-amber-400 text-slate-950 font-bold'
                            : `${subtleCardBg} hover:border-amber-500/50`
                        }`}
                      >
                        <span className="text-sm sm:text-base">{preset.question}</span>
                        <span className="text-xs opacity-65 shrink-0">{preset.category}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: The 3 Clear Pedagogical Answer Blocks */}
            <div className="lg:col-span-7 space-y-5">
              {/* Header of Answer Card */}
              <div className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/10">
                  <div>
                    <div className="text-xs font-semibold opacity-70">
                      Réponse calibrée pour un enfant de <strong>{selectedAge}</strong>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                      « {questionInput} »
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${pourquoiAnswer.shortAnswer}. ${pourquoiAnswer.metaphor}`,
                        'pourquoi-card'
                      )
                    }
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer ${subtleCardBg}`}
                  >
                    {isSpeaking && speakingSection === 'pourquoi-card' ? (
                      <>
                        <VolumeX className="w-4 h-4 shrink-0" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 shrink-0" />
                        <span>Lire à l’enfant</span>
                      </>
                    )}
                  </button>
                </div>

                {/* BLOC 1: La réponse courte à lire à voix haute */}
                <div className={`rounded-2xl border p-5 space-y-2 ${subtleCardBg}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wide flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>1. La réponse courte à lire à voix haute</span>
                    </span>
                  </div>
                  <p className="text-base sm:text-lg leading-relaxed font-medium prose-scale">
                    « {pourquoiAnswer.shortAnswer} »
                  </p>
                </div>

                {/* BLOC 2: La métaphore simple pour qu'il comprenne */}
                <div className={`rounded-2xl border p-5 space-y-2 ${subtleCardBg}`}>
                  <div className="text-xs sm:text-sm font-bold uppercase tracking-wide flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>2. La métaphore simple pour qu’il comprenne</span>
                  </div>
                  <p className="text-base sm:text-lg leading-relaxed prose-scale">
                    {pourquoiAnswer.metaphor}
                  </p>
                </div>

                {/* BLOC 3: L'astuce si l'enfant redemande "Et pourquoi ?" */}
                <div className={`rounded-2xl border p-5 space-y-2 ${subtleCardBg}`}>
                  <div className="text-xs sm:text-sm font-bold uppercase tracking-wide flex items-center gap-2">
                    <Compass className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>3. L’astuce s’il redemande « Et pourquoi ? »</span>
                  </div>
                  <p className="text-base sm:text-lg leading-relaxed prose-scale">
                    {pourquoiAnswer.followUpTip}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            ONGLET 2 : HISTOIRE DU SOIR INTERACTIVE
           =================================================================== */}
        {activeTab === 'histoire' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Story Customization Form + 2 Offline Interactive Presets */}
            <div className={`lg:col-span-5 rounded-3xl border p-5 sm:p-6 space-y-6 ${cardBg}`}>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider opacity-70 mb-2.5">
                  2 Contes interactifs prêts à lire (Hors-ligne)
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {STORY_PRESETS.map((preset) => {
                    const isSelected = activeStory.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectStoryPreset(preset.id)}
                        className={`w-full min-h-[48px] p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? isVeilleuseMode
                              ? 'bg-[#26190a] border-[#f59e0b] text-[#fbbf24] font-bold'
                              : isDarkMode
                              ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                              : 'bg-amber-50 border-amber-400 text-slate-950 font-bold'
                            : subtleCardBg
                        }`}
                      >
                        <span className="text-sm sm:text-base">{preset.label}</span>
                        <span className="text-xs opacity-70 shrink-0">{preset.duration}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form
                onSubmit={handleGenerateCustomStory}
                className="space-y-4 pt-4 border-t border-current/10"
              >
                <div className="text-sm font-bold">
                  Ou créez une histoire sur-mesure pour ce soir :
                </div>

                <div>
                  <label htmlFor="story-child-name" className="block text-xs font-semibold mb-1">
                    Prénom de l’enfant
                  </label>
                  <input
                    id="story-child-name"
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="Ex: Léo, Mila, Noah..."
                    className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 text-base ${
                      isVeilleuseMode
                        ? 'bg-[#171008] border-[#523415] text-[#fde68a]'
                        : isDarkMode
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-[#FAF6F0] border-[#D8CBB8] text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="story-companion" className="block text-xs font-semibold mb-1">
                    Son doudou ou animal préféré
                  </label>
                  <input
                    id="story-companion"
                    type="text"
                    value={companion}
                    onChange={(e) => setCompanion(e.target.value)}
                    placeholder="Ex: son petit ours Plume, son chat Praline..."
                    className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 text-base ${
                      isVeilleuseMode
                        ? 'bg-[#171008] border-[#523415] text-[#fde68a]'
                        : isDarkMode
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-[#FAF6F0] border-[#D8CBB8] text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="story-day-event" className="block text-xs font-semibold mb-1">
                    Thème ou petit événement de sa journée
                  </label>
                  <input
                    id="story-day-event"
                    type="text"
                    value={dayEvent}
                    onChange={(e) => setDayEvent(e.target.value)}
                    placeholder="Ex: la cabane au parc, le dessin de fusée, une dent qui bouge..."
                    className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 text-base ${
                      isVeilleuseMode
                        ? 'bg-[#171008] border-[#523415] text-[#fde68a]'
                        : isDarkMode
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-[#FAF6F0] border-[#D8CBB8] text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold mb-1.5">Durée de lecture</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['3 min', '5 min'] as const).map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setStoryDuration(dur)}
                        aria-pressed={storyDuration === dur}
                        className={`min-h-[46px] rounded-xl border font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
                          storyDuration === dur
                            ? isVeilleuseMode
                              ? 'bg-[#d97706] text-[#050403] border-[#fbbf24]'
                              : 'bg-amber-500 text-slate-950 border-amber-600'
                            : subtleCardBg
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        <span>{dur}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={storyLoading}
                  className={`w-full min-h-[52px] rounded-2xl px-5 py-3 flex items-center justify-center gap-2 text-base transition-all cursor-pointer disabled:opacity-60 ${primaryBtn}`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>
                    {storyLoading
                      ? 'Écriture du conte apaisant...'
                      : 'Commencer une nouvelle histoire'}
                  </span>
                </button>
              </form>

              {storyError && (
                <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs sm:text-sm">
                  {storyError}
                </div>
              )}
            </div>

            {/* Right Column: Interactive Bedtime Story Reader with Mid-Story Branching */}
            <div className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 space-y-6 ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/10">
                <div>
                  <div className="text-xs font-semibold opacity-75">
                    Conte du soir pour <strong>{activeStory.childName}</strong> &{' '}
                    <strong>{activeStory.companion}</strong> · {storyDuration}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold mt-1">{activeStory.title}</h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${activeStory.title}. ${activeStory.part1} ${
                        activeStory.part2
                          ? `${activeStory.part2} ${activeStory.goodnightWhisper || ''}`
                          : ''
                      }`,
                      'story-reader'
                    )
                  }
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer ${subtleCardBg}`}
                >
                  {isSpeaking && speakingSection === 'story-reader' ? (
                    <>
                      <VolumeX className="w-4 h-4 shrink-0" />
                      <span>Pause vocale</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>Écouter (voix douce)</span>
                    </>
                  )}
                </button>
              </div>

              {/* First Half of the Story */}
              <div className="space-y-4 text-base sm:text-lg leading-relaxed whitespace-pre-line prose-scale">
                {activeStory.part1}
              </div>

              {/* MID-STORY INTERACTIVE DECISION FOR THE CHILD */}
              <div className={`rounded-2xl border p-5 space-y-4 ${subtleCardBg}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">
                    À mi-parcours : demande à {activeStory.childName} de choisir la suite
                  </span>
                  {activeStory.chosenOption && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStory((prev) => ({
                          ...prev,
                          chosenOption: null,
                          part2: null,
                          goodnightWhisper: null,
                        }))
                      }
                      className="text-xs underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Changer de choix</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={endingLoading}
                    onClick={() => handleChooseStoryBranch(activeStory.choiceA, 'A')}
                    className={`min-h-[60px] p-4 rounded-xl border text-left font-bold text-sm sm:text-base transition-all flex items-start gap-3 cursor-pointer ${
                      activeStory.chosenOption === activeStory.choiceA
                        ? isVeilleuseMode
                          ? 'bg-[#d97706] text-[#050403] border-[#fbbf24]'
                          : 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                        : isVeilleuseMode
                        ? 'bg-[#0e0a05] border-[#523415] hover:border-[#f59e0b]'
                        : isDarkMode
                        ? 'bg-slate-900 border-slate-700 hover:border-amber-500'
                        : 'bg-white border-[#D8CBB8] hover:border-amber-500'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5">
                      1
                    </span>
                    <span>{activeStory.choiceA}</span>
                  </button>

                  <button
                    type="button"
                    disabled={endingLoading}
                    onClick={() => handleChooseStoryBranch(activeStory.choiceB, 'B')}
                    className={`min-h-[60px] p-4 rounded-xl border text-left font-bold text-sm sm:text-base transition-all flex items-start gap-3 cursor-pointer ${
                      activeStory.chosenOption === activeStory.choiceB
                        ? isVeilleuseMode
                          ? 'bg-[#d97706] text-[#050403] border-[#fbbf24]'
                          : 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                        : isVeilleuseMode
                        ? 'bg-[#0e0a05] border-[#523415] hover:border-[#f59e0b]'
                        : isDarkMode
                        ? 'bg-slate-900 border-slate-700 hover:border-amber-500'
                        : 'bg-white border-[#D8CBB8] hover:border-amber-500'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5">
                      2
                    </span>
                    <span>{activeStory.choiceB}</span>
                  </button>
                </div>
              </div>

              {/* Loading state for Part 2 */}
              {endingLoading && (
                <div className="p-5 rounded-2xl border border-current/15 text-center text-sm font-medium animate-pulse">
                  La suite apaisante de l’histoire s’écrit tout doucement...
                </div>
              )}

              {/* Second Half & Calming Bedtime Ending */}
              {activeStory.part2 && (
                <div className="space-y-5 pt-4 border-t border-current/10">
                  <div className="text-xs font-bold uppercase tracking-wider opacity-75">
                    Fin apaisante · Choix retenu : « {activeStory.chosenOption} »
                  </div>
                  <div className="space-y-4 text-base sm:text-lg leading-relaxed whitespace-pre-line prose-scale">
                    {activeStory.part2}
                  </div>

                  {activeStory.goodnightWhisper && (
                    <div
                      className={`p-5 rounded-2xl border text-center italic font-medium text-base sm:text-lg ${subtleCardBg}`}
                    >
                      « {activeStory.goodnightWhisper} »
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================
            ONGLET 3 : BOÎTE "ANTI-CRISES" PAR LE JEU
           =================================================================== */}
        {activeTab === 'anticrise' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: 4 Instant One-Tap Crisis Buttons + Free Input */}
            <div className={`lg:col-span-5 rounded-3xl border p-5 sm:p-6 space-y-6 ${cardBg}`}>
              <div>
                <h2 className="text-base sm:text-lg font-bold mb-1">
                  Urgence : cliquez sur la situation tendue
                </h2>
                <p className="text-xs sm:text-sm opacity-75 mb-4">
                  Accès immédiat d’une seule main, même hors-ligne :
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {ANTICRISE_PRESETS.map((preset) => {
                    const isSelected = selectedCriseId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectCrisePreset(preset.id)}
                        className={`w-full min-h-[56px] p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? isVeilleuseMode
                              ? 'bg-[#d97706] text-[#050403] border-[#fbbf24] font-bold shadow-sm'
                              : 'bg-amber-500 text-slate-950 border-amber-600 font-bold shadow-sm'
                            : `${subtleCardBg} hover:border-amber-500/50 font-semibold`
                        }`}
                      >
                        <span className="text-sm sm:text-base">{preset.situation}</span>
                        <span className="text-xs opacity-75 shrink-0">{preset.contextTag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Situation Form */}
              <form
                onSubmit={handleGenerateCustomCrise}
                className="space-y-3 pt-4 border-t border-current/10"
              >
                <label htmlFor="custom-crise-input" className="block text-sm font-bold">
                  Ou décrivez une autre situation :
                </label>
                <input
                  id="custom-crise-input"
                  type="text"
                  value={customCriseInput}
                  onChange={(e) => setCustomCriseInput(e.target.value)}
                  placeholder="Ex: Refuse de sortir du bain, dispute pour un jouet..."
                  className={`w-full min-h-[48px] rounded-xl border px-3.5 py-2.5 text-base ${
                    isVeilleuseMode
                      ? 'bg-[#171008] border-[#523415] text-[#fde68a]'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-700 text-white'
                      : 'bg-[#FAF6F0] border-[#D8CBB8] text-slate-900'
                  }`}
                />
                <button
                  type="submit"
                  disabled={criseLoading}
                  className={`w-full min-h-[52px] rounded-2xl px-5 py-3 flex items-center justify-center gap-2 text-base transition-all cursor-pointer disabled:opacity-60 ${primaryBtn}`}
                >
                  <Gamepad2 className="w-5 h-5 shrink-0" />
                  <span>
                    {criseLoading
                      ? 'Recherche de 2 jeux rapides...'
                      : 'Trouver 2 approches ludiques'}
                  </span>
                </button>
              </form>

              {criseError && (
                <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs sm:text-sm">
                  {criseError}
                </div>
              )}
            </div>

            {/* Right Column: Instant 2 Playful Approaches (Mini-Challenge + Roleplay) */}
            <div className="lg:col-span-7 space-y-5">
              <div className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/10">
                  <div>
                    <div className="text-xs font-semibold opacity-75">
                      Désamorçage en 30 secondes sans crier
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                      « {activeCriseSituation} »
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${criseResult.calmingBreath}. Approche 1 : ${criseResult.challengeTitle}. ${criseResult.challengeScript}. Approche 2 : ${criseResult.roleplayTitle}. ${criseResult.roleplayScript}`,
                        'crise-card'
                      )
                    }
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer ${subtleCardBg}`}
                  >
                    {isSpeaking && speakingSection === 'crise-card' ? (
                      <>
                        <VolumeX className="w-4 h-4 shrink-0" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 shrink-0" />
                        <span>Écouter les 2 idées</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Flash Parent Breath */}
                <div className="flex items-start gap-3 text-sm sm:text-base opacity-90">
                  <HeartHandshake className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="font-medium prose-scale">{criseResult.calmingBreath}</p>
                </div>

                {/* APPROCHE 1: Le Mini-Défi de 30 secondes */}
                <div className={`rounded-2xl border p-5 space-y-2.5 ${subtleCardBg}`}>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Approche 1 · Le Mini-Défi Chrono (30 secondes)
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold">{criseResult.challengeTitle}</h3>
                  <p className="text-base sm:text-lg leading-relaxed prose-scale">
                    {criseResult.challengeScript}
                  </p>
                </div>

                {/* APPROCHE 2: Le Jeu de Rôle / Inversion */}
                <div className={`rounded-2xl border p-5 space-y-2.5 ${subtleCardBg}`}>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Approche 2 · Le Jeu de Rôle & Humour Complice
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold">{criseResult.roleplayTitle}</h3>
                  <p className="text-base sm:text-lg leading-relaxed prose-scale">
                    {criseResult.roleplayScript}
                  </p>
                </div>

                {/* Why it works psychologically */}
                <div className="pt-2 border-t border-current/10 flex items-start gap-2.5 text-xs sm:text-sm opacity-80">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <p>
                    <strong>Pourquoi ça marche :</strong> {criseResult.whyItWorks}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* DISCREET FOOTER REQUIRED BY USER PROMPT */}
      <footer
        className={`w-full border-t py-5 px-4 text-center text-xs sm:text-sm transition-colors no-print ${
          isVeilleuseMode
            ? 'bg-[#050403] border-[#291d0e] text-[#d97706]'
            : isDarkMode
            ? 'bg-[#0b1220] border-slate-800 text-slate-400'
            : 'bg-[#F4EFE6] border-[#E4D9C8] text-slate-600'
        }`}
      >
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-1.5">
          <span>Une appli Tech for Good d’</span>
          <a
            href="https://alphabette.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline hover:text-amber-500"
          >
            Alphabette
          </a>
          <span>— Découvre aussi l’entraide locale sur</span>
          <a
            href="https://alphabette.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline inline-flex items-center gap-1 hover:text-amber-500"
          >
            <span>ProxiLien</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <span>.</span>
        </div>
      </footer>
    </div>
  );
}
