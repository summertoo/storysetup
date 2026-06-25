'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Character, CharacterSections, DEFAULT_SECTIONS, loadCharacters, saveCharacters, sectionsToContent, parseContentToSections, STORAGE_KEY } from '@/lib/storage';
import { Lang, t, SECTION_KEYS, SectionKey } from '@/lib/i18n';
import { loadSettings, saveApiKey, saveEndpoint, saveModel, saveLang, AppSettings } from '@/lib/settings';
import { getTraits, normalizeTrait, getPersonalityTypes, getPersonalityTypeLabel, getRandomTraits, getMBTITypes, getMBTILabel } from '@/lib/traits';
import { callLLM, generateRandomName, generateCharacter, polishCharacter, generatePortraitPrompt, LLMError, LLMConfig } from '@/lib/api';

function formatTime(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

let idCounter = Date.now();
function genId(): string {
  return String(++idCounter);
}

interface HistoryEntry {
  name: string;
  sections: CharacterSections;
}

const SECTION_KEYS_ARR: SectionKey[] = ['basicInfo', 'appearance', 'personality', 'personalityType', 'background', 'relationships'];

export default function Home() {
  // 设置
  const [settings, setSettings] = useState<AppSettings>({ apiKey: '', apiEndpoint: 'https://api.openai.com/v1', apiModel: 'gpt-4o-mini', lang: 'zh' });
  const [showSettings, setShowSettings] = useState(false);
  const [editApiKey, setEditApiKey] = useState('');
  const [editEndpoint, setEditEndpoint] = useState('');
  const [editModel, setEditModel] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiTesting, setApiTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const settingsInit = useRef(false);

  // 生成相关
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPolishModal, setShowPolishModal] = useState(false);
  const [showPortraitModal, setShowPortraitModal] = useState(false);
  const [generateInput, setGenerateInput] = useState('');
  const [polishInput, setPolishInput] = useState('');
  const [portraitResult, setPortraitResult] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isPortraitLoading, setIsPortraitLoading] = useState(false);
  const [portraitCopied, setPortraitCopied] = useState(false);

  useEffect(() => {
    if (settingsInit.current) return;
    settingsInit.current = true;
    const s = loadSettings();
    setSettings(s);
    setEditApiKey(s.apiKey);
    setEditEndpoint(s.apiEndpoint);
    setEditModel(s.apiModel);
    setLang(s.lang);
  }, []);

  const [lang, setLang] = useState<Lang>('zh');
  const T = useCallback((key: string, ...args: (string | number)[]) => t(lang, key, ...args), [lang]);

  const [characters, setCharacters] = useState<Character[]>([]);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [searchText, setSearchText] = useState('');
  const [statusKey, setStatusKey] = useState('status.ready');
  const [statusArgs, setStatusArgs] = useState<(string | number)[]>([]);
  const statusText = useMemo(() => T(statusKey, ...statusArgs), [T, statusKey, statusArgs]);

  const [editName, setEditName] = useState('');
  const [editSections, setEditSections] = useState<CharacterSections>({ ...DEFAULT_SECTIONS });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [showCover, setShowCover] = useState(true);
  const [coverModule, setCoverModule] = useState('character');

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLoadingRef = useRef(false);
  const currentIdxRef = useRef(-1);

  const historyRef = useRef<Record<number, HistoryEntry[]>>({});
  const historyPosRef = useRef<Record<number, number>>({});
  const [, forceUpdate] = useState(0);

  const sectionRefs = useRef<Record<SectionKey, HTMLDivElement | null>>({
    basicInfo: null, appearance: null, personality: null, personalityType: null, background: null, relationships: null,
  });
  const importFileRef = useRef<HTMLInputElement>(null);

  const initDone = useRef(false);

  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;
    const data = loadCharacters();
    setCharacters(data);
    setTimeout(() => {
      if (data.length > 0) {
        currentIdxRef.current = 0;
        selectCharacter(data, 0);
      } else {
        doNewCharacter(data);
      }
    }, 0);
  }, []);

  const setStatus = useCallback((key: string, ...args: (string | number)[]) => {
    setStatusKey(key);
    setStatusArgs(args);
  }, []);

  const triggerSave = useCallback((chars: Character[]) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveCharacters(chars);
      setStatus('status.saved');
    }, 1000);
  }, [setStatus]);

  const filteredIndices = useMemo(() => {
    const keyword = searchText.toLowerCase();
    return characters
      .map((c, i) => ({ char: c, idx: i }))
      .filter(({ char }) => {
        if (!keyword) return true;
        return (
          char.name.toLowerCase().includes(keyword) ||
          char.content.toLowerCase().includes(keyword)
        );
      })
      .map(({ idx }) => idx);
  }, [characters, searchText]);

  const selectCharacter = useCallback((chars: Character[], idx: number) => {
    if (idx < 0 || idx >= chars.length) return;
    isLoadingRef.current = true;
    currentIdxRef.current = idx;
    setCurrentIdx(idx);
    setEditName(chars[idx].name);
    setEditSections(chars[idx].sections || { ...DEFAULT_SECTIONS });
    setStatus('status.loaded');
    setTimeout(() => { isLoadingRef.current = false; }, 0);
  }, [setStatus]);

  const doNewCharacter = useCallback((chars: Character[]) => {
    const newChar: Character = {
      id: genId(),
      name: '',
      content: '',
      sections: { ...DEFAULT_SECTIONS },
      created: formatTime(),
      updated: formatTime(),
    };
    const updated = [...chars, newChar];
    setCharacters(updated);
    currentIdxRef.current = updated.length - 1;
    setCurrentIdx(updated.length - 1);
    isLoadingRef.current = true;
    setEditName(newChar.name);
    setEditSections({ ...DEFAULT_SECTIONS });
    setStatus('status.created');
    setTimeout(() => { isLoadingRef.current = false; }, 0);
    saveCharacters(updated);
  }, [setStatus]);

  const newCharacter = useCallback(() => {
    doNewCharacter(characters);
  }, [characters, doNewCharacter]);

  const syncCurrentSections = useCallback((chars: Character[], idx: number, name: string, sections: CharacterSections, save: boolean): Character[] => {
    if (idx < 0 || idx >= chars.length) return chars;
    const updated = [...chars];
    const content = sectionsToContent(sections, lang);
    updated[idx] = { ...updated[idx], name, sections, content, updated: formatTime() };
    if (save) triggerSave(updated);
    return updated;
  }, [triggerSave, lang]);

  const historyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushHistory = useCallback((idx: number, name: string, sections: CharacterSections) => {
    if (idx < 0) return;
    const hist = historyRef.current;
    const pos = historyPosRef.current;
    if (!hist[idx]) { hist[idx] = []; pos[idx] = -1; }
    let arr = hist[idx];
    let p = pos[idx] ?? -1;
    if (p < arr.length - 1) {
      arr = arr.slice(0, p + 1);
      hist[idx] = arr;
    }
    arr.push({ name, sections: { ...sections } });
    if (arr.length > 50) arr.splice(0, arr.length - 50);
    pos[idx] = arr.length - 1;
  }, []);

  const scheduleHistory = useCallback((name: string, sections: CharacterSections) => {
    if (historyTimer.current) clearTimeout(historyTimer.current);
    historyTimer.current = setTimeout(() => {
      pushHistory(currentIdxRef.current, name, sections);
    }, 300);
  }, [pushHistory]);

  const handleNameChange = useCallback((val: string) => {
    if (isLoadingRef.current) return;
    setEditName(val);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, val, editSections, true));
  }, [editSections, syncCurrentSections]);

  const handleSectionChange = useCallback((key: SectionKey, val: string) => {
    if (isLoadingRef.current) return;
    const newSections = { ...editSections, [key]: val };
    setEditSections(newSections);
    scheduleHistory(editName, newSections);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
  }, [editSections, editName, syncCurrentSections, scheduleHistory]);

  const handleTraitToggle = useCallback((trait: string) => {
    if (isLoadingRef.current) return;
    const normalized = normalizeTrait(trait);
    const current = editSections.personalityTraits;
    let newTraits: string[];
    if (current.includes(normalized)) {
      newTraits = current.filter(t => t !== normalized);
    } else {
      if (current.length >= 3) {
        setStatus('section.traits.max');
        return;
      }
      newTraits = [...current, normalized];
    }
    const newSections = { ...editSections, personalityTraits: newTraits };
    setEditSections(newSections);
    scheduleHistory(editName, newSections);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
  }, [editSections, editName, syncCurrentSections, scheduleHistory, setStatus]);

  const handleRandomTraits = useCallback(() => {
    if (isLoadingRef.current) return;
    const newTraits = getRandomTraits(3);
    const newSections = { ...editSections, personalityTraits: newTraits };
    setEditSections(newSections);
    scheduleHistory(editName, newSections);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
  }, [editSections, editName, syncCurrentSections, scheduleHistory]);

  const deleteCurrent = useCallback(() => {
    const idx = currentIdxRef.current;
    if (idx < 0) return;
    const updated = [...characters];
    updated.splice(idx, 1);
    setCharacters(updated);
    saveCharacters(updated);
    if (updated.length > 0) {
      selectCharacter(updated, Math.min(idx, updated.length - 1));
    } else {
      doNewCharacter(updated);
    }
    setStatus('status.deleted');
    setShowDeleteModal(false);
  }, [characters, selectCharacter, doNewCharacter, setStatus]);

  const saveCurrent = useCallback(() => {
    const idx = currentIdxRef.current;
    if (idx < 0) return;
    setCharacters(prev => {
      const updated = syncCurrentSections(prev, idx, editName, editSections, false);
      saveCharacters(updated);
      return updated;
    });
    setStatus('status.saved');
  }, [editName, editSections, syncCurrentSections, setStatus]);

  const handleExport = useCallback(() => {
    const data = JSON.stringify(characters, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `characters_${formatTime().replace(/[: ]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('settings.saved');
  }, [characters, setStatus]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (Array.isArray(data)) {
          const merged = [...characters, ...data];
          setCharacters(merged);
          saveCharacters(merged);
          setStatus('settings.saved');
        } else {
          setStatus('settings.cleared');
        }
      } catch {
        setStatus('settings.cleared');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [characters, setStatus]);

  const undo = useCallback(() => {
    const idx = currentIdxRef.current;
    if (idx < 0) return;
    const hist = historyRef.current[idx];
    const pos = historyPosRef.current;
    if (!hist || hist.length <= 1) { setStatus('status.no.undo'); return; }
    let p = pos[idx] ?? hist.length - 1;
    if (p <= 0) { setStatus('status.no.undo'); return; }
    p -= 1;
    pos[idx] = p;
    const state = hist[p];
    isLoadingRef.current = true;
    setEditName(state.name);
    setEditSections(state.sections);
    setCharacters(prev => syncCurrentSections(prev, idx, state.name, state.sections, true));
    setStatusKey('status.undo.fmt');
    setStatusArgs([p + 1, hist.length]);
    forceUpdate(n => n + 1);
    setTimeout(() => { isLoadingRef.current = false; }, 0);
  }, [syncCurrentSections, setStatus]);

  const redo = useCallback(() => {
    const idx = currentIdxRef.current;
    if (idx < 0) return;
    const hist = historyRef.current[idx];
    const pos = historyPosRef.current;
    if (!hist || hist.length <= 1) { setStatus('status.no.redo'); return; }
    let p = pos[idx] ?? hist.length - 1;
    if (p >= hist.length - 1) { setStatus('status.no.redo'); return; }
    p += 1;
    pos[idx] = p;
    const state = hist[p];
    isLoadingRef.current = true;
    setEditName(state.name);
    setEditSections(state.sections);
    setCharacters(prev => syncCurrentSections(prev, idx, state.name, state.sections, true));
    setStatusKey('status.redo.fmt');
    setStatusArgs([p + 1, hist.length]);
    forceUpdate(n => n + 1);
    setTimeout(() => { isLoadingRef.current = false; }, 0);
  }, [syncCurrentSections, setStatus]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') { e.preventDefault(); newCharacter(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveCurrent(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [newCharacter, saveCurrent, undo, redo]);

  const getLLMConfig = useCallback((): LLMConfig => ({
    endpoint: settings.apiEndpoint,
    apiKey: settings.apiKey,
    model: settings.apiModel,
  }), [settings.apiEndpoint, settings.apiKey, settings.apiModel]);

  const parseGeneratedContent = useCallback((text: string): CharacterSections | null => {
    const sec: CharacterSections = { ...DEFAULT_SECTIONS };
    const headerMap: Record<string, keyof CharacterSections> = {
      '基本信息': 'basicInfo', 'Basic Info': 'basicInfo',
      '外貌': 'appearance', 'Appearance': 'appearance',
      '性格': 'personality', 'Personality': 'personality',
      '背景故事': 'background', 'Background': 'background',
      '人际关系': 'relationships', 'Relationships': 'relationships',
    };
    const lines = text.split('\n');
    let currentKey: keyof CharacterSections | null = null;
    let buf: string[] = [];
    for (const line of lines) {
      const h = line.match(/^#{1,3}\s+(.+)/);
      if (h) {
        if (currentKey) (sec as any)[currentKey] = buf.join('\n').trim();
        buf = [];
        currentKey = headerMap[h[1].trim()] || null;
        continue;
      }
      const tm = line.match(/【特质:([^】]+)】/);
      if (tm) { sec.personalityTraits = tm[1].split(',').map(t => t.trim()); continue; }
      const pm = line.match(/【人格:(\d+)】/);
      if (pm) { sec.personalityType = parseInt(pm[1], 10); continue; }
      const mm = line.match(/【MBTI:([A-Z]{4})】/);
      if (mm) { sec.personalityCategory = 'mbti'; sec.mbtiType = mm[1]; continue; }
      buf.push(line);
    }
    if (currentKey) (sec as any)[currentKey] = buf.join('\n').trim();
    const hasContent = sec.basicInfo || sec.appearance || sec.personality || sec.background || sec.relationships;
    return hasContent ? sec : null;
  }, []);

  const handleRandomName = useCallback(async () => {
    if (!settings.apiKey) { setStatus('settings.saved'); setShowSettings(true); return; }
    try {
      setStatus('generate.loading');
      const name = await generateRandomName(getLLMConfig(), lang);
      if (name) handleNameChange(name.trim());
      setStatus('generate.success');
    } catch (e) {
      setStatus('generate.error');
    }
  }, [settings.apiKey, getLLMConfig, lang, handleNameChange, setStatus]);

  const handleGenerate = useCallback(async () => {
    if (!settings.apiKey) { setShowSettings(true); return; }
    if (!generateInput.trim()) return;
    setIsGenerating(true);
    setStatus('generate.loading');
    try {
      const result = await generateCharacter(getLLMConfig(), {
        lang,
        basicInfo: editSections.basicInfo,
        appearance: editSections.appearance,
        personality: editSections.personality,
        personalityTraits: editSections.personalityTraits,
        personalityType: editSections.personalityType,
        background: editSections.background,
        relationships: editSections.relationships,
        userInput: generateInput,
      });
      const sec = parseGeneratedContent(result);
      if (sec) {
        const newSections = {
          ...editSections,
          basicInfo: sec.basicInfo || editSections.basicInfo,
          appearance: sec.appearance || editSections.appearance,
          personality: sec.personality || editSections.personality,
          background: sec.background || editSections.background,
          relationships: sec.relationships || editSections.relationships,
        };
        setEditSections(newSections);
        scheduleHistory(editName, newSections);
        setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
        setStatus('generate.success');
      } else {
        setStatus('generate.error');
      }
      setShowGenerateModal(false);
      setGenerateInput('');
    } catch (e) {
      setStatus('generate.error');
    } finally {
      setIsGenerating(false);
    }
  }, [settings.apiKey, generateInput, getLLMConfig, lang, editSections, editName, scheduleHistory, syncCurrentSections, setStatus, parseGeneratedContent]);

  const handlePolish = useCallback(async () => {
    if (!settings.apiKey) { setShowSettings(true); return; }
    if (!polishInput.trim()) return;
    setIsPolishing(true);
    setStatus('polish.loading');
    try {
      const currentContent = sectionsToContent(editSections, lang);
      const result = await polishCharacter(getLLMConfig(), lang, currentContent, polishInput);
      const sec = parseGeneratedContent(result);
      if (sec) {
        const newSections = {
          ...editSections,
          ...(sec.basicInfo ? { basicInfo: sec.basicInfo } : {}),
          ...(sec.appearance ? { appearance: sec.appearance } : {}),
          ...(sec.personality ? { personality: sec.personality } : {}),
          ...(sec.background ? { background: sec.background } : {}),
          ...(sec.relationships ? { relationships: sec.relationships } : {}),
        };
        setEditSections(newSections);
        scheduleHistory(editName, newSections);
        setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
        setStatus('polish.success');
      } else {
        setStatus('polish.error');
      }
      setShowPolishModal(false);
      setPolishInput('');
    } catch (e) {
      setStatus('polish.error');
    } finally {
      setIsPolishing(false);
    }
  }, [settings.apiKey, polishInput, getLLMConfig, lang, editSections, editName, scheduleHistory, syncCurrentSections, setStatus, parseGeneratedContent]);

  const handlePortraitPrompt = useCallback(async () => {
    if (!settings.apiKey) { setShowSettings(true); return; }
    setIsPortraitLoading(true);
    setStatus('portrait.loading');
    setPortraitResult('');
    setShowPortraitModal(true);
    try {
      const content = sectionsToContent(editSections, lang);
      const result = await generatePortraitPrompt(getLLMConfig(), lang, content);
      setPortraitResult(result);
      setStatus('portrait.success');
    } catch (e) {
      setPortraitResult(T('portrait.error'));
      setStatus('portrait.error');
    } finally {
      setIsPortraitLoading(false);
    }
  }, [settings.apiKey, getLLMConfig, lang, editSections, T, setStatus]);

  const handleCopyPortrait = useCallback(() => {
    navigator.clipboard.writeText(portraitResult).then(() => {
      setPortraitCopied(true);
      setTimeout(() => setPortraitCopied(false), 2000);
    });
  }, [portraitResult]);

  const handleSaveSettings = useCallback(() => {
    saveApiKey(editApiKey);
    saveEndpoint(editEndpoint);
    saveModel(editModel);
    setSettings(prev => ({ ...prev, apiKey: editApiKey, apiEndpoint: editEndpoint, apiModel: editModel }));
    setStatus('settings.saved');
  }, [editApiKey, editEndpoint, editModel, setStatus]);

  const handleClearApiKey = useCallback(() => {
    setEditApiKey('');
    saveApiKey('');
    setSettings(prev => ({ ...prev, apiKey: '' }));
    setStatus('settings.cleared');
  }, [setStatus]);

  const handleTestConnection = useCallback(async () => {
    if (!editApiKey) { setTestResult('error'); return; }
    setApiTesting(true);
    setTestResult(null);
    try {
      await callLLM({ endpoint: editEndpoint, apiKey: editApiKey, model: editModel },
        'You are a helpful assistant.', 'Say "ok" and nothing else.');
      setTestResult('success');
      setStatus('api.test.success');
    } catch {
      setTestResult('error');
      setStatus('api.test.error');
    } finally {
      setApiTesting(false);
    }
  }, [editApiKey, editEndpoint, editModel, setStatus]);

  const handleChangeLang = useCallback((newLang: Lang) => {
    setLang(newLang);
    setSettings(prev => ({ ...prev, lang: newLang }));
    saveLang(newLang);
    setCharacters(prev => {
      const idx = currentIdxRef.current;
      if (idx < 0) return prev;
      const updated = [...prev];
      const content = sectionsToContent(editSections, newLang);
      updated[idx] = { ...updated[idx], content };
      return updated;
    });
    setStatus('settings.saved');
  }, [editSections, setStatus]);

  const currentChar = currentIdx >= 0 && currentIdx < characters.length ? characters[currentIdx] : null;

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  }, [lang]);

  const scrollToSection = useCallback((key: SectionKey) => {
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const allTraits = useMemo(() => getTraits(lang), [lang]);
  const selectedTraits = editSections.personalityTraits;
  const activeTraitSet = useMemo(() => new Set(selectedTraits.map(normalizeTrait)), [selectedTraits]);

  const personalityTypes = useMemo(() => getPersonalityTypes(lang), [lang]);
  const mbtiTypes = useMemo(() => getMBTITypes(lang), [lang]);
  const typeCategory = editSections.personalityCategory || 'enneagram';

  const handleTypeSelect = useCallback((id: number | null) => {
    if (isLoadingRef.current) return;
    const newSections: CharacterSections = { ...editSections, personalityType: id, personalityCategory: id !== null ? 'enneagram' : null, mbtiType: null };
    setEditSections(newSections);
    scheduleHistory(editName, newSections);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
  }, [editSections, editName, syncCurrentSections, scheduleHistory]);

  const handleMBTISelect = useCallback((code: string | null) => {
    if (isLoadingRef.current) return;
    const newSections: CharacterSections = { ...editSections, mbtiType: code, personalityCategory: code ? 'mbti' : null, personalityType: null };
    setEditSections(newSections);
    scheduleHistory(editName, newSections);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
  }, [editSections, editName, syncCurrentSections, scheduleHistory]);

  const handleCategoryChange = useCallback((cat: 'enneagram' | 'mbti') => {
    if (isLoadingRef.current) return;
    const newSections: CharacterSections = { ...editSections, personalityCategory: cat, personalityType: null, mbtiType: null };
    setEditSections(newSections);
    scheduleHistory(editName, newSections);
    setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, newSections, true));
  }, [editSections, editName, syncCurrentSections, scheduleHistory]);

  const sectionNavItems: { key: SectionKey; label: string }[] = useMemo(() =>
    SECTION_KEYS_ARR.map(key => ({ key, label: T(`section.${key}`) })), [T]);

  if (showCover) {
    return (
      <div className="cover-page">
        <div className="cover-lang">
          <span className={`cover-lang-item${lang === 'zh' ? ' active' : ''}`} onClick={() => handleChangeLang('zh')}>中</span>
          <span className="cover-lang-sep">|</span>
          <span className={`cover-lang-item${lang === 'en' ? ' active' : ''}`} onClick={() => handleChangeLang('en')}>EN</span>
        </div>
        <div className="cover-container">
          <div className="cover-icon">📖</div>
          <h1 className="cover-title">{T('cover.title')}</h1>
          <p className="cover-desc">{T('cover.desc')}</p>
          <div className="cover-modules">
            <label className={`cover-option${coverModule === 'character' ? ' cover-option-active' : ''}`}>
              <input
                type="radio"
                name="coverModule"
                value="character"
                checked={coverModule === 'character'}
                onChange={() => setCoverModule('character')}
              />
              <span className="cover-option-icon">🧑</span>
              <span className="cover-option-text">{T('cover.module.character')}</span>
            </label>
          </div>
          <button className="cover-start-btn" onClick={() => setShowCover(false)}>
            {T('cover.start')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="main-content">
        {/* 左面板 */}
        {mobileListOpen && <div className="mobile-backdrop" onClick={() => setMobileListOpen(false)} />}
        <div className={`left-panel${mobileListOpen ? ' mobile-open' : ''}`}>
          <div className="search-box">
            <label>{T('search')}</label>
            <input
              type="text"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              placeholder={T('search.placeholder')}
            />
          </div>
          <div className="character-list-wrap">
            {filteredIndices.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', color: '#999' }}>
                {searchText ? T('no.match') : T('no.characters')}
              </div>
            ) : (
              <ul className="character-list">
                {filteredIndices.map(origIdx => (
                  <li
                    key={characters[origIdx].id}
                    className={`character-item ${origIdx === currentIdx ? 'selected' : ''}`}
                    onClick={() => {
                      if (isLoadingRef.current) return;
                      selectCharacter(characters, origIdx);
                      setMobileListOpen(false);
                    }}
                  >
                    {characters[origIdx].name || `${T('unnamed')} ${origIdx + 1}`}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={newCharacter}>{T('btn.new')}</button>
            <button className="btn btn-danger" onClick={() => { if (currentIdx >= 0) setShowDeleteModal(true); }}>{T('btn.delete')}</button>
            <button className="btn" onClick={saveCurrent}>{T('btn.save')}</button>
            <button className="btn" onClick={handleExport}>{T('btn.export')}</button>
            <button className="btn" onClick={() => importFileRef.current?.click()}>{T('btn.import')}</button>
            <input ref={importFileRef} type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </div>
        </div>

        {/* 中间面板 - 分节卡片编辑区 */}
        <div className="center-panel">
          {currentChar ? (
            <>
              <div className="editor-header">
                <div className="editor-header-row">
                  <button className="mobile-menu-btn" onClick={() => setMobileListOpen(v => !v)} title={T('btn.toggleList')}>☰</button>
                  <div className="editor-header-main">
                    <div className="editor-header-top">
                      <label>{T('char.name')}</label>
                      <div className="lang-badge">
                        <span className={`lang-badge-item${lang === 'zh' ? ' active' : ''}`} onClick={() => handleChangeLang('zh')}>中</span>
                        <span className="lang-badge-sep">|</span>
                        <span className={`lang-badge-item${lang === 'en' ? ' active' : ''}`} onClick={() => handleChangeLang('en')}>EN</span>
                      </div>
                    </div>
                    <div className="name-row">
                      <input
                        className="name-input"
                        value={editName}
                        onChange={e => handleNameChange(e.target.value)}
                        placeholder={T('char.name.placeholder')}
                      />
                      <div className="gender-toggle">
                        <button
                          className={`gender-btn${editSections.gender === 'male' ? ' active-male' : ''}`}
                          onClick={() => {
                            const g: '' | 'male' | 'female' = editSections.gender === 'male' ? '' : 'male';
                            const ns = { ...editSections, gender: g };
                            setEditSections(ns); scheduleHistory(editName, ns);
                            setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, ns, true));
                          }}
                          title={T('char.gender.male')}
                        >♂</button>
                        <button
                          className={`gender-btn${editSections.gender === 'female' ? ' active-female' : ''}`}
                          onClick={() => {
                            const g: '' | 'male' | 'female' = editSections.gender === 'female' ? '' : 'female';
                            const ns = { ...editSections, gender: g };
                            setEditSections(ns); scheduleHistory(editName, ns);
                            setCharacters(prev => syncCurrentSections(prev, currentIdxRef.current, editName, ns, true));
                          }}
                          title={T('char.gender.female')}
                        >♀</button>
                      </div>
                    </div>
                    <div className="toolbar">
                      <button className="toolbar-btn" onClick={handleRandomName} title={T('toolbar.randomName')}>🎲 {T('toolbar.randomName')}</button>
                      <button className="toolbar-btn" onClick={() => setShowGenerateModal(true)} title={T('toolbar.generate')}>✨ {T('toolbar.generate')}</button>
                      <button className="toolbar-btn" onClick={() => setShowPolishModal(true)} title={T('toolbar.polish')}>✏️ {T('toolbar.polish')}</button>
                      <button className="toolbar-btn" onClick={handlePortraitPrompt} title={T('toolbar.portrait')}>🖼 {T('toolbar.portrait')}</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="section-cards">
                {/* 基本信息卡片 */}
                <div className="section-card" ref={el => { sectionRefs.current.basicInfo = el; }} data-section="basicInfo">
                  <div className="section-card-header">{T('section.basicInfo')}</div>
                  <div className="section-card-body">
                    <textarea
                      className="section-textarea"
                      value={editSections.basicInfo}
                      onChange={e => handleSectionChange('basicInfo', e.target.value)}
                      placeholder={T('section.basicInfo')}
                      rows={6}
                    />
                  </div>
                </div>

                {/* 外貌卡片 */}
                <div className="section-card" ref={el => { sectionRefs.current.appearance = el; }} data-section="appearance">
                  <div className="section-card-header">{T('section.appearance')}</div>
                  <div className="section-card-body">
                    <textarea
                      className="section-textarea"
                      value={editSections.appearance}
                      onChange={e => handleSectionChange('appearance', e.target.value)}
                      placeholder={T('section.appearance')}
                      rows={6}
                    />
                  </div>
                </div>

                {/* 性格卡片（含特征选择器） */}
                <div className="section-card" ref={el => { sectionRefs.current.personality = el; }} data-section="personality">
                  <div className="section-card-header">{T('section.personality')}</div>
                  <div className="section-card-body">
                    <div className="traits-section">
                      <div className="traits-label">{T('section.traits')}</div>
                      <div className="traits-hint">{T('section.traits.hint')}</div>
                      <div className="traits-actions">
                        <button className="traits-random-btn" onClick={handleRandomTraits}>🎲 {T('section.traits.random')}</button>
                      </div>
                      <div className="traits-grid">
                        {allTraits.map(trait => {
                          const normalized = normalizeTrait(trait);
                          const isActive = activeTraitSet.has(normalized);
                          return (
                            <button
                              key={normalized}
                              className={`trait-btn${isActive ? ' trait-btn-active' : ''}`}
                              onClick={() => handleTraitToggle(trait)}
                            >
                              {trait}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <textarea
                      className="section-textarea"
                      value={editSections.personality}
                      onChange={e => handleSectionChange('personality', e.target.value)}
                      placeholder={lang === 'en' ? 'Detailed personality description...' : '详细性格描述...'}
                      rows={6}
                    />
                  </div>
                </div>

                {/* 人格类型卡片 */}
                <div className="section-card" ref={el => { sectionRefs.current.personalityType = el; }} data-section="personalityType">
                  <div className="section-card-header">{T('section.personalityType')}</div>
                  <div className="section-card-body">
                    <div className="type-hint">{T('section.personalityType.hint')}</div>
                    <div className="type-category-toggle">
                      <span className="type-category-label">{T('section.personalityType.category')}:</span>
                      <button
                        className={`type-cat-btn${typeCategory === 'enneagram' ? ' type-cat-btn-active' : ''}`}
                        onClick={() => handleCategoryChange('enneagram')}
                      >{T('section.personalityType.enneagram')}</button>
                      <button
                        className={`type-cat-btn${typeCategory === 'mbti' ? ' type-cat-btn-active' : ''}`}
                        onClick={() => handleCategoryChange('mbti')}
                      >{T('section.personalityType.mbti')}</button>
                    </div>
                    {typeCategory === 'enneagram' ? (
                      <div className="type-grid">
                        {personalityTypes.map(pt => {
                          const isActive = editSections.personalityType === pt.id;
                          return (
                            <button
                              key={pt.id}
                              className={`type-btn${isActive ? ' type-btn-active' : ''}`}
                              onClick={() => handleTypeSelect(isActive ? null : pt.id)}
                              title={pt.desc}
                            >
                              <span className="type-btn-label">{pt.label}</span>
                              <span className="type-btn-desc">{pt.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="mbti-grid">
                        {mbtiTypes.map(mt => {
                          const isActive = editSections.mbtiType === mt.code;
                          return (
                            <button
                              key={mt.code}
                              className={`mbti-btn${isActive ? ' mbti-btn-active' : ''}`}
                              onClick={() => handleMBTISelect(isActive ? null : mt.code)}
                              title={mt.desc}
                            >
                              <span className="mbti-btn-code">{mt.code}</span>
                              <span className="mbti-btn-label">{mt.label.slice(5)}</span>
                              <span className="mbti-btn-desc">{mt.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* 背景故事卡片 */}
                <div className="section-card" ref={el => { sectionRefs.current.background = el; }} data-section="background">
                  <div className="section-card-header">{T('section.background')}</div>
                  <div className="section-card-body">
                    <textarea
                      className="section-textarea"
                      value={editSections.background}
                      onChange={e => handleSectionChange('background', e.target.value)}
                      placeholder={T('section.background')}
                      rows={8}
                    />
                  </div>
                </div>

                {/* 人际关系卡片 */}
                <div className="section-card" ref={el => { sectionRefs.current.relationships = el; }} data-section="relationships">
                  <div className="section-card-header">{T('section.relationships')}</div>
                  <div className="section-card-body">
                    <textarea
                      className="section-textarea"
                      value={editSections.relationships}
                      onChange={e => handleSectionChange('relationships', e.target.value)}
                      placeholder={T('section.relationships')}
                      rows={6}
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">{T('char.empty')}</div>
          )}
        </div>

        {/* 右面板 - 章节导航 */}
        <div className="right-panel">
          <div className="tag-header">{T('nav.title')}</div>
          <div className="tag-list">
            {currentChar ? (
              sectionNavItems.map(item => (
                <div
                  key={item.key}
                  className="nav-item"
                  onClick={() => scrollToSection(item.key)}
                >
                  {item.label}
                </div>
              ))
            ) : (
              <div style={{ padding: 10, color: '#999', fontSize: 12 }}>{T('char.empty')}</div>
            )}
          </div>
        </div>
      </div>

      {/* 状态栏 */}
      <div className="status-bar">
        <span>{statusText}</span>
        <button className="btn btn-settings" onClick={() => setShowSettings(true)} title={T('btn.settings')}>⚙</button>
      </div>

      {/* 删除确认 */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <p>{T('modal.delete.title')}「{currentChar?.name || T('unnamed')}」吗？</p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setShowDeleteModal(false)}>{T('modal.cancel')}</button>
              <button className="btn btn-danger" onClick={deleteCurrent}>{T('modal.delete.confirm')}</button>
            </div>
          </div>
        </div>
      )}

      {/* 设置弹窗 */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal-box modal-settings">
            <h3 className="settings-heading">{T('settings.title')}</h3>

            <div className="settings-section">
              <label className="settings-label">{T('settings.language')}</label>
              <div className="lang-toggle">
                <button className={`lang-btn ${lang === 'zh' ? 'lang-btn-active' : ''}`} onClick={() => handleChangeLang('zh')}>{T('settings.lang.zh')}</button>
                <button className={`lang-btn ${lang === 'en' ? 'lang-btn-active' : ''}`} onClick={() => handleChangeLang('en')}>{T('settings.lang.en')}</button>
              </div>
            </div>

            <div className="settings-section">
              <label className="settings-label">{T('settings.endpoint')}</label>
              <input
                className="apikey-input"
                value={editEndpoint}
                onChange={e => setEditEndpoint(e.target.value)}
                placeholder={T('settings.endpoint.placeholder')}
              />
            </div>

            <div className="settings-section">
              <label className="settings-label">{T('settings.model')}</label>
              <input
                className="apikey-input"
                value={editModel}
                onChange={e => setEditModel(e.target.value)}
                placeholder={T('settings.model.placeholder')}
              />
            </div>

            <div className="settings-section">
              <label className="settings-label">{T('settings.apikey')}</label>
              <div className="apikey-row">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  className="apikey-input"
                  value={editApiKey}
                  onChange={e => setEditApiKey(e.target.value)}
                  placeholder={T('settings.apikey.placeholder')}
                />
                <button className="btn" onClick={() => setShowApiKey(v => !v)}>{showApiKey ? '🙈' : '👁'}</button>
                {editApiKey && <button className="btn btn-danger" onClick={handleClearApiKey}>×</button>}
              </div>
            </div>

            <div className="test-result-row">
              <button className="btn" onClick={handleTestConnection} disabled={apiTesting}>
                {apiTesting ? T('api.testing') : T('api.test')}
              </button>
              {testResult === 'success' && <span className="test-result test-ok">{T('api.test.success')}</span>}
              {testResult === 'error' && <span className="test-result test-fail">{T('api.test.error')}</span>}
            </div>

            <div className="modal-actions" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={handleSaveSettings}>{T('btn.save')}</button>
              <button className="btn" onClick={() => { setShowSettings(false); setTestResult(null); }}>{T('settings.close')}</button>
            </div>
          </div>
        </div>
      )}

      {/* 智能生成弹窗 */}
      {showGenerateModal && (
        <div className="modal-overlay" onClick={() => { if (!isGenerating) { setShowGenerateModal(false); setGenerateInput(''); }}}>
          <div className="modal-box modal-gen" onClick={e => e.stopPropagation()}>
            <h3 className="settings-heading">{T('generate.title')}</h3>
            <p className="gen-hint">{T('generate.hint')}</p>
            <textarea
              className="gen-textarea"
              value={generateInput}
              onChange={e => setGenerateInput(e.target.value)}
              placeholder={T('generate.placeholder')}
              rows={6}
              disabled={isGenerating}
            />
            <div className="modal-actions">
              <button className="btn" onClick={() => { setShowGenerateModal(false); setGenerateInput(''); }}>{T('modal.cancel')}</button>
              <button className="btn btn-primary" onClick={handleGenerate} disabled={isGenerating || !generateInput.trim()}>
                {isGenerating ? T('generate.loading') : T('generate.btn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 润色弹窗 */}
      {showPolishModal && (
        <div className="modal-overlay" onClick={() => { if (!isPolishing) { setShowPolishModal(false); setPolishInput(''); }}}>
          <div className="modal-box modal-gen" onClick={e => e.stopPropagation()}>
            <h3 className="settings-heading">{T('polish.title')}</h3>
            <p className="gen-hint">{T('polish.hint')}</p>
            <textarea
              className="gen-textarea"
              value={polishInput}
              onChange={e => setPolishInput(e.target.value)}
              placeholder={T('polish.placeholder')}
              rows={6}
              disabled={isPolishing}
            />
            <div className="modal-actions">
              <button className="btn" onClick={() => { setShowPolishModal(false); setPolishInput(''); }}>{T('modal.cancel')}</button>
              <button className="btn btn-primary" onClick={handlePolish} disabled={isPolishing || !polishInput.trim()}>
                {isPolishing ? T('polish.loading') : T('polish.btn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 立绘提示词弹窗 */}
      {showPortraitModal && (
        <div className="modal-overlay" onClick={() => { setShowPortraitModal(false); setPortraitResult(''); }}>
          <div className="modal-box modal-gen" onClick={e => e.stopPropagation()}>
            <h3 className="settings-heading">{T('portrait.title')}</h3>
            {isPortraitLoading ? (
              <p style={{ padding: '20px 0', textAlign: 'center', color: '#999' }}>{T('portrait.loading')}</p>
            ) : (
              <>
                <textarea
                  className="gen-textarea gen-result"
                  value={portraitResult}
                  readOnly
                  rows={10}
                />
                <div className="modal-actions">
                  <button className="btn btn-primary" onClick={handleCopyPortrait}>
                    {portraitCopied ? T('portrait.copied') : T('portrait.copy')}
                  </button>
                  <button className="btn" onClick={() => { setShowPortraitModal(false); setPortraitResult(''); }}>{T('settings.close')}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
