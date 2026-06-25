export type PersonalityCategory = 'enneagram' | 'mbti';

export interface CharacterSections {
  basicInfo: string;
  appearance: string;
  personality: string;
  personalityTraits: string[];
  personalityType: number | null;
  personalityCategory: PersonalityCategory | null;
  mbtiType: string | null;
  gender: '' | 'male' | 'female';
  background: string;
  relationships: string;
}

export interface Character {
  id: string;
  name: string;
  content: string;
  sections?: CharacterSections;
  avatar?: string;
  created: string;
  updated: string;
}

export const DEFAULT_SECTIONS: CharacterSections = {
  basicInfo: '',
  appearance: '',
  personality: '',
  personalityTraits: [],
  personalityType: null,
  personalityCategory: null,
  mbtiType: null,
  gender: '',
  background: '',
  relationships: '',
};

export function sectionsToContent(sections: CharacterSections, lang: 'zh' | 'en'): string {
  const h1 = (t: string) => `# ${t}`;
  const sep = '\n\n';
  const traitsStr = sections.personalityTraits.length > 0
    ? `【特质:${sections.personalityTraits.join(',')}】\n`
    : '';
  let typeStr = '';
  if (sections.personalityCategory === 'mbti' && sections.mbtiType) {
    typeStr = `【MBTI:${sections.mbtiType}】\n`;
  } else if (sections.personalityType) {
    typeStr = `【人格:${sections.personalityType}】\n`;
  }
  const genderLabel = sections.gender
    ? (lang === 'en' ? (sections.gender === 'male' ? '[Male]' : '[Female]') : (sections.gender === 'male' ? '[男]' : '[女]'))
    : '';
  const basicPrefix = genderLabel ? `${genderLabel}\n` : '';
  if (lang === 'en') {
    return [
      `${h1('Basic Info')}${sep}${basicPrefix}${sections.basicInfo}`,
      `${h1('Appearance')}${sep}${sections.appearance}`,
      `${h1('Personality')}${sep}${traitsStr}${typeStr}${sections.personality}`,
      `${h1('Background')}${sep}${sections.background}`,
      `${h1('Relationships')}${sep}${sections.relationships}`,
    ].join(`\n\n`);
  }
  return [
    `${h1('基本信息')}${sep}${basicPrefix}${sections.basicInfo}`,
    `${h1('外貌')}${sep}${sections.appearance}`,
    `${h1('性格')}${sep}${traitsStr}${typeStr}${sections.personality}`,
    `${h1('背景故事')}${sep}${sections.background}`,
    `${h1('人际关系')}${sep}${sections.relationships}`,
  ].join(`\n\n`);
}

export function parseContentToSections(content: string): CharacterSections {
  const sec: CharacterSections = { ...DEFAULT_SECTIONS };
  const headerMap: Record<string, keyof CharacterSections> = {
    '基本信息': 'basicInfo', 'Basic Info': 'basicInfo',
    '外貌': 'appearance', 'Appearance': 'appearance',
    '性格': 'personality', 'Personality': 'personality',
    '背景故事': 'background', 'Background': 'background',
    '人际关系': 'relationships', 'Relationships': 'relationships',
  };
  const lines = content.split('\n');
  let currentKey: keyof CharacterSections | null = null;
  let buf: string[] = [];

  for (const line of lines) {
    const headerMatch = line.match(/^#{1,3}\s+(.+)/);
    if (headerMatch) {
      if (currentKey && currentKey !== 'personalityTraits' && currentKey !== 'personalityType') {
        (sec as any)[currentKey] = buf.join('\n').trim();
      }
      buf = [];
      const headerText = headerMatch[1].trim();
      currentKey = headerMap[headerText] || null;
      continue;
    }
    const traitMatch = line.match(/【特质:([^】]+)】/);
    if (traitMatch) {
      sec.personalityTraits = traitMatch[1].split(',').map((t: string) => t.trim());
      continue;
    }
    const typeMatch = line.match(/【人格:(\d+)】/);
    if (typeMatch) {
      sec.personalityType = parseInt(typeMatch[1], 10);
      continue;
    }
    const mbtiMatch = line.match(/【MBTI:([A-Z]{4})】/);
    if (mbtiMatch) {
      sec.personalityCategory = 'mbti';
      sec.mbtiType = mbtiMatch[1];
      continue;
    }
    buf.push(line);
  }
  if (currentKey && currentKey !== 'personalityTraits' && currentKey !== 'personalityType') {
    (sec as any)[currentKey] = buf.join('\n').trim();
  }
  return sec;
}

function migrateCharacter(char: Character): Character {
  if (char.sections) return char;
  return { ...char, sections: parseContentToSections(char.content || '') };
}

export const STORAGE_KEY = 'novel-characters';

export function loadCharacters(): Character[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const chars: Character[] = data ? JSON.parse(data) : [];
    return chars.map(migrateCharacter);
  } catch {
    return [];
  }
}

export function saveCharacters(characters: Character[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
  } catch (e) {
    console.error('保存失败:', e);
  }
}
