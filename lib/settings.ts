import type { Lang } from './i18n';

const API_KEY_KEY = 'novel-characters-apikey';
const ENDPOINT_KEY = 'novel-characters-endpoint';
const MODEL_KEY = 'novel-characters-model';
const LANG_KEY = 'novel-characters-lang';

export interface AppSettings {
  apiKey: string;
  apiEndpoint: string;
  apiModel: string;
  lang: Lang;
}

const DEFAULT_ENDPOINT = 'https://api.openai.com/v1';
const DEFAULT_MODEL = 'gpt-4o-mini';

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return { apiKey: '', apiEndpoint: DEFAULT_ENDPOINT, apiModel: DEFAULT_MODEL, lang: 'zh' };
  try {
    const apiKey = localStorage.getItem(API_KEY_KEY) || '';
    const apiEndpoint = localStorage.getItem(ENDPOINT_KEY) || DEFAULT_ENDPOINT;
    const apiModel = localStorage.getItem(MODEL_KEY) || DEFAULT_MODEL;
    const lang = (localStorage.getItem(LANG_KEY) || 'zh') as Lang;
    return { apiKey, apiEndpoint, apiModel, lang };
  } catch {
    return { apiKey: '', apiEndpoint: DEFAULT_ENDPOINT, apiModel: DEFAULT_MODEL, lang: 'zh' };
  }
}

export function saveApiKey(apiKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (apiKey) localStorage.setItem(API_KEY_KEY, apiKey);
    else localStorage.removeItem(API_KEY_KEY);
  } catch (e) { console.error('保存 API Key 失败:', e); }
}

export function saveEndpoint(endpoint: string): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(ENDPOINT_KEY, endpoint); } catch (e) { console.error('保存 Endpoint 失败:', e); }
}

export function saveModel(model: string): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(MODEL_KEY, model); } catch (e) { console.error('保存 Model 失败:', e); }
}

export function saveLang(lang: Lang): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { console.error('保存语言设置失败:', e); }
}
