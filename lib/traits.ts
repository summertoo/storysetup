import type { Lang } from './i18n';

interface TraitDef {
  zh: string;
  en: string;
}

const ALL_TRAITS: TraitDef[] = [
  { zh: '勇敢', en: 'Brave' },
  { zh: '善良', en: 'Kind' },
  { zh: '狡猾', en: 'Cunning' },
  { zh: '正直', en: 'Righteous' },
  { zh: '冷静', en: 'Calm' },
  { zh: '热情', en: 'Passionate' },
  { zh: '暴躁', en: 'Irritable' },
  { zh: '温和', en: 'Gentle' },
  { zh: '无私', en: 'Selfless' },
  { zh: '自私', en: 'Selfish' },
  { zh: '果断', en: 'Decisive' },
  { zh: '谨慎', en: 'Cautious' },
  { zh: '乐观', en: 'Optimistic' },
  { zh: '悲观', en: 'Pessimistic' },
  { zh: '忠诚', en: 'Loyal' },
  { zh: '叛逆', en: 'Rebellious' },
  { zh: '聪慧', en: 'Intelligent' },
  { zh: '纯朴', en: 'Naive' },
  { zh: '高傲', en: 'Proud' },
  { zh: '谦逊', en: 'Humble' },
  { zh: '幽默', en: 'Humorous' },
  { zh: '严肃', en: 'Serious' },
  { zh: '浪漫', en: 'Romantic' },
  { zh: '务实', en: 'Pragmatic' },
  { zh: '好战', en: 'Aggressive' },
  { zh: '友善', en: 'Friendly' },
  { zh: '孤僻', en: 'Solitary' },
  { zh: '开朗', en: 'Outgoing' },
  { zh: '细腻', en: 'Sensitive' },
  { zh: '豪爽', en: 'Bold' },
];

export function getTraits(lang: Lang): string[] {
  return ALL_TRAITS.map(t => lang === 'en' ? t.en : t.zh);
}

export function getTraitValue(traitZh: string, lang: Lang): string {
  const found = ALL_TRAITS.find(t => t.zh === traitZh || t.en === traitZh);
  if (!found) return traitZh;
  return lang === 'en' ? found.en : found.zh;
}

export function normalizeTrait(trait: string): string {
  for (const t of ALL_TRAITS) {
    if (t.zh === trait || t.en === trait) return t.zh;
  }
  return trait;
}

const CONFLICTING_PAIRS: [string, string][] = [
  ['勇敢', '谨慎'],
  ['善良', '自私'],
  ['善良', '狡猾'],
  ['狡猾', '正直'],
  ['冷静', '热情'],
  ['冷静', '暴躁'],
  ['暴躁', '温和'],
  ['无私', '自私'],
  ['果断', '谨慎'],
  ['乐观', '悲观'],
  ['忠诚', '叛逆'],
  ['聪慧', '纯朴'],
  ['高傲', '谦逊'],
  ['幽默', '严肃'],
  ['浪漫', '务实'],
  ['好战', '友善'],
  ['孤僻', '开朗'],
  ['细腻', '豪爽'],
];

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getRandomTraits(count: number = 3): string[] {
  const all = ALL_TRAITS.map(t => t.zh);
  const conflicts: Record<string, Set<string>> = {};
  for (const t of all) conflicts[t] = new Set();
  for (const [a, b] of CONFLICTING_PAIRS) {
    conflicts[a]?.add(b);
    conflicts[b]?.add(a);
  }

  const shuffled = shuffleArray(all);
  const selected: string[] = [];
  for (const trait of shuffled) {
    if (selected.some(s => conflicts[s]?.has(trait))) continue;
    selected.push(trait);
    if (selected.length >= count) break;
  }

  while (selected.length < count) {
    const remaining = shuffleArray(all.filter(t => !selected.includes(t)));
    if (remaining.length === 0) break;
    selected.push(remaining[0]);
  }

  return selected.slice(0, count);
}

// 九型人格
interface PersonalityTypeDef {
  id: number;
  zh: string;
  en: string;
  descZh: string;
  descEn: string;
}

const PERSONALITY_TYPES: PersonalityTypeDef[] = [
  { id: 1, zh: '完美型', en: 'Reformer', descZh: '完美主义者，追求秩序与正确性，注重原则', descEn: 'Perfectionist, pursues order and correctness, values principles' },
  { id: 2, zh: '助人型', en: 'Helper', descZh: '乐于助人，渴望被爱与被需要，善于体察他人', descEn: 'Caring, desires to be loved and needed, empathetic' },
  { id: 3, zh: '成就型', en: 'Achiever', descZh: '追求成功与认可，目标明确，注重形象', descEn: 'Driven by success and recognition, goal-oriented, image-conscious' },
  { id: 4, zh: '自我型', en: 'Individualist', descZh: '独特浪漫，情感丰富，追求自我认同', descEn: 'Unique and romantic, emotionally rich, seeks self-identity' },
  { id: 5, zh: '理智型', en: 'Investigator', descZh: '理性客观，热衷知识与思考，注重隐私', descEn: 'Rational and objective, loves knowledge and thinking, values privacy' },
  { id: 6, zh: '忠诚型', en: 'Loyalist', descZh: '忠诚谨慎，寻求安全感，有责任感', descEn: 'Loyal and cautious, seeks security, responsible' },
  { id: 7, zh: '活跃型', en: 'Enthusiast', descZh: '乐观开朗，追求新鲜与快乐，害怕痛苦', descEn: 'Optimistic and outgoing, seeks novelty and joy, avoids pain' },
  { id: 8, zh: '挑战型', en: 'Challenger', descZh: '强势果断，追求掌控，保护弱者', descEn: 'Assertive and decisive, seeks control, protects the weak' },
  { id: 9, zh: '和平型', en: 'Peacemaker', descZh: '温和包容，追求和谐，回避冲突', descEn: 'Gentle and accepting, pursues harmony, avoids conflict' },
];

export function getPersonalityTypes(lang: Lang): { id: number; label: string; desc: string }[] {
  return PERSONALITY_TYPES.map(t => ({
    id: t.id,
    label: `${t.id}. ${lang === 'en' ? t.en : t.zh}`,
    desc: lang === 'en' ? t.descEn : t.descZh,
  }));
}

export function getPersonalityTypeLabel(id: number, lang: Lang): string {
  const t = PERSONALITY_TYPES.find(p => p.id === id);
  if (!t) return '';
  return lang === 'en' ? t.en : t.zh;
}

// MBTI 16型人格
interface MBTIDef {
  code: string;
  zh: string;
  en: string;
  descZh: string;
  descEn: string;
}

const MBTI_TYPES: MBTIDef[] = [
  { code: 'ISTJ', zh: '检查员', en: 'Inspector', descZh: '安静严肃，逻辑性强，可靠有条理', descEn: 'Quiet, serious, logical, reliable and organized' },
  { code: 'ISFJ', zh: '守卫者', en: 'Protector', descZh: '安静友善，负责细致，温暖体贴', descEn: 'Quiet, friendly, responsible, warm and considerate' },
  { code: 'INFJ', zh: '提倡者', en: 'Advocate', descZh: '有洞察力，理想主义，有远见', descEn: 'Insightful, idealistic, visionary and creative' },
  { code: 'INTJ', zh: '建筑师', en: 'Architect', descZh: '独立理性，战略性强，追求卓越', descEn: 'Independent, strategic, rational, pursues excellence' },
  { code: 'ISTP', zh: '鉴赏家', en: 'Crafter', descZh: '灵活冷静，善于动手，务实求真', descEn: 'Flexible, calm, hands-on, practical and realistic' },
  { code: 'ISFP', zh: '探险家', en: 'Artist', descZh: '敏感随和，审美力强，温和安静', descEn: 'Sensitive, easygoing, aesthetic, gentle and quiet' },
  { code: 'INFP', zh: '调停者', en: 'Mediator', descZh: '理想主义，富有同情心，创造力丰富', descEn: 'Idealistic, empathetic, creative and open-minded' },
  { code: 'INTP', zh: '逻辑学家', en: 'Thinker', descZh: '分析力强，创新思维，客观理性', descEn: 'Analytical, innovative, objective and rational' },
  { code: 'ESTP', zh: '企业家', en: 'Entrepreneur', descZh: '精力充沛，务实灵活，善于社交', descEn: 'Energetic, practical, flexible and sociable' },
  { code: 'ESFP', zh: '表演者', en: 'Performer', descZh: '热情开朗，喜欢关注，乐于助人', descEn: 'Enthusiastic, outgoing, enjoys attention, helpful' },
  { code: 'ENFP', zh: '竞选者', en: 'Champion', descZh: '热情创意，善于沟通，感染力强', descEn: 'Passionate, creative, communicative and inspiring' },
  { code: 'ENTP', zh: '辩论家', en: 'Debater', descZh: '聪明好辩，创新思维，善于应变', descEn: 'Clever, argumentative, innovative and adaptable' },
  { code: 'ESTJ', zh: '总经理', en: 'Supervisor', descZh: '高效有序，果断务实，领导力强', descEn: 'Efficient, organized, decisive, practical leader' },
  { code: 'ESFJ', zh: '执政官', en: 'Provider', descZh: '友善负责，乐于助人，和谐团结', descEn: 'Friendly, responsible, helpful, harmony-seeking' },
  { code: 'ENFJ', zh: '主人公', en: 'Teacher', descZh: '有魅力，鼓舞人心，善于引导他人', descEn: 'Charismatic, inspiring, good at guiding others' },
  { code: 'ENTJ', zh: '指挥官', en: 'Commander', descZh: '果断坚定，领导力强，战略眼光', descEn: 'Decisive, strong leadership, strategic vision' },
];

export function getMBTITypes(lang: Lang): { code: string; label: string; desc: string }[] {
  return MBTI_TYPES.map(t => ({
    code: t.code,
    label: lang === 'en' ? `${t.code} ${t.en}` : `${t.code} ${t.zh}`,
    desc: lang === 'en' ? t.descEn : t.descZh,
  }));
}

export function getMBTILabel(code: string, lang: Lang): string {
  const t = MBTI_TYPES.find(p => p.code === code);
  if (!t) return code;
  return lang === 'en' ? t.en : t.zh;
}
