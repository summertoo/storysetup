export type Lang = 'zh' | 'en';

type Messages = Record<string, string>;

const zh: Messages = {
  'app.title': '小说人物设定编辑器',
  'app.desc': '小说人物设定编辑工具',

  'cover.title': 'Story Forge',
  'cover.desc': '小说创作工具集 · 构建你的世界观',
  'cover.start': '开始使用',
  'cover.module.character': '人物设定',

  'search': '搜索',
  'search.placeholder': '搜索角色...',
  'no.match': '无匹配结果',
  'no.characters': '暂无角色',
  'unnamed': '未命名角色',

  'btn.new': '新建',
  'btn.delete': '删除',
  'btn.save': '保存',
  'btn.export': '导出',
  'btn.import': '导入',
  'btn.settings': '设置',
  'btn.toggleList': '切换角色列表',

  'char.name': '角色名',
  'char.name.placeholder': '输入角色名称...',
  'char.gender': '性别',
  'char.gender.male': '男',
  'char.gender.female': '女',
  'char.empty': '请新建或选择一个角色',

  'section.basicInfo': '基本信息',
  'section.appearance': '外貌',
  'section.personality': '性格',
  'section.personalityType': '人格类型',
  'section.personalityType.hint': '选择人格类型',
  'section.personalityType.category': '人格体系',
  'section.personalityType.enneagram': '九型人格',
  'section.personalityType.mbti': 'MBTI',
  'section.background': '背景故事',
  'section.relationships': '人际关系',
  'section.traits': '性格特征',
  'section.traits.hint': '选择性格特征（最多 3 个）',
  'section.traits.max': '最多只能选择 3 个性格特征',
  'section.traits.random': '随机',

  'nav.title': '章节导航',

  'status.ready': '就绪',
  'status.saved': '已保存',
  'status.loaded': '已加载角色',
  'status.created': '新角色已创建',
  'status.deleted': '角色已删除',
  'status.no.undo': '无法撤销',
  'status.no.redo': '无法重做',
  'status.undo': '撤销',
  'status.undo.fmt': '撤销 ({0}/{1})',
  'status.redo': '重做',
  'status.redo.fmt': '重做 ({0}/{1})',

  'modal.delete.title': '确定要删除角色',
  'modal.delete.confirm': '确定删除',
  'modal.cancel': '取消',

  'settings.title': '设置',
  'settings.apikey': 'API 密钥',
  'settings.apikey.placeholder': '输入 API Key...',
  'settings.endpoint': 'API 地址',
  'settings.endpoint.placeholder': 'https://api.openai.com/v1',
  'settings.model': '模型名称',
  'settings.model.placeholder': 'gpt-4o-mini',
  'settings.language': '语言',
  'settings.lang.zh': '中文',
  'settings.lang.en': 'English',
  'settings.close': '关闭',
  'settings.saved': '已保存设置',
  'settings.cleared': '已清除 API Key',

  'toolbar.randomName': '随机名字',
  'toolbar.generate': '智能生成',
  'toolbar.polish': '润色',
  'toolbar.portrait': '立绘提示词',

  'generate.title': '智能生成人物设定',
  'generate.hint': '描述你想要的人物形象、关键词或完整设定要求',
  'generate.placeholder': '例如：一个25岁的冷面剑客，出身寒门，性格孤傲但重情义，在江湖中历练成长...',
  'generate.btn': '开始生成',
  'generate.loading': '正在生成中...',
  'generate.success': '人物设定已生成',
  'generate.error': '生成失败',

  'polish.title': '润色人物设定',
  'polish.hint': '描述你想要修改或补充的内容',
  'polish.placeholder': '例如：给主角增加一段童年经历，让他性格更加复杂...',
  'polish.btn': '开始润色',
  'polish.loading': '正在润色中...',
  'polish.success': '人物设定已更新',
  'polish.error': '润色失败',

  'portrait.title': '角色立绘提示词',
  'portrait.btn': '生成提示词',
  'portrait.loading': '正在生成提示词...',
  'portrait.success': '提示词已生成',
  'portrait.error': '生成失败',
  'portrait.copy': '复制',
  'portrait.copied': '已复制',

  'api.test': '测试连接',
  'api.testing': '测试中...',
  'api.test.success': '连接成功',
  'api.test.error': '连接失败',
};

const en: Messages = {
  'app.title': 'Novel Character Editor',
  'app.desc': 'Novel Character Setting Tool',

  'cover.title': 'Story Forge',
  'cover.desc': 'World-building toolkit for novel creators',
  'cover.start': 'Get Started',
  'cover.module.character': 'Character Settings',

  'search': 'Search',
  'search.placeholder': 'Search characters...',
  'no.match': 'No results',
  'no.characters': 'No characters',
  'unnamed': 'Unnamed Character',

  'btn.new': 'New',
  'btn.delete': 'Delete',
  'btn.save': 'Save',
  'btn.export': 'Export',
  'btn.import': 'Import',
  'btn.settings': 'Settings',
  'btn.toggleList': 'Toggle character list',

  'char.name': 'Character Name',
  'char.name.placeholder': 'Enter character name...',
  'char.gender': 'Gender',
  'char.gender.male': 'Male',
  'char.gender.female': 'Female',
  'char.empty': 'Create or select a character',

  'section.basicInfo': 'Basic Info',
  'section.appearance': 'Appearance',
  'section.personality': 'Personality',
  'section.personalityType': 'Personality Type',
  'section.personalityType.hint': 'Select personality type',
  'section.personalityType.category': 'System',
  'section.personalityType.enneagram': 'Enneagram',
  'section.personalityType.mbti': 'MBTI',
  'section.background': 'Background',
  'section.relationships': 'Relationships',
  'section.traits': 'Personality Traits',
  'section.traits.hint': 'Select personality traits (max 3)',
  'section.traits.max': 'You can select up to 3 traits',
  'section.traits.random': 'Random',

  'nav.title': 'Section Navigation',

  'status.ready': 'Ready',
  'status.saved': 'Saved',
  'status.loaded': 'Character loaded',
  'status.created': 'New character created',
  'status.deleted': 'Character deleted',
  'status.no.undo': 'Cannot undo',
  'status.no.redo': 'Cannot redo',
  'status.undo': 'Undo',
  'status.undo.fmt': 'Undo ({0}/{1})',
  'status.redo': 'Redo',
  'status.redo.fmt': 'Redo ({0}/{1})',

  'modal.delete.title': 'Are you sure you want to delete',
  'modal.delete.confirm': 'Delete',
  'modal.cancel': 'Cancel',

  'settings.title': 'Settings',
  'settings.apikey': 'API Key',
  'settings.apikey.placeholder': 'Enter API Key...',
  'settings.endpoint': 'API Endpoint',
  'settings.endpoint.placeholder': 'https://api.openai.com/v1',
  'settings.model': 'Model Name',
  'settings.model.placeholder': 'gpt-4o-mini',
  'settings.language': 'Language',
  'settings.lang.zh': '中文',
  'settings.lang.en': 'English',
  'settings.close': 'Close',
  'settings.saved': 'Settings saved',
  'settings.cleared': 'API Key cleared',

  'toolbar.randomName': 'Random Name',
  'toolbar.generate': 'Generate',
  'toolbar.polish': 'Polish',
  'toolbar.portrait': 'Portrait Prompt',

  'generate.title': 'AI Character Generation',
  'generate.hint': 'Describe your character idea, keywords, or full requirements',
  'generate.placeholder': 'e.g., A 25-year-old cold swordsman from a humble background, proud but loyal...',
  'generate.btn': 'Generate',
  'generate.loading': 'Generating...',
  'generate.success': 'Character generated successfully',
  'generate.error': 'Generation failed',

  'polish.title': 'Polish Character Settings',
  'polish.hint': 'Describe what you want to change or add',
  'polish.placeholder': 'e.g., Add a childhood experience that makes his personality more complex...',
  'polish.btn': 'Polish',
  'polish.loading': 'Polishing...',
  'polish.success': 'Character updated successfully',
  'polish.error': 'Polish failed',

  'portrait.title': 'Character Portrait Prompt',
  'portrait.btn': 'Generate Prompt',
  'portrait.loading': 'Generating prompt...',
  'portrait.success': 'Prompt generated',
  'portrait.error': 'Generation failed',
  'portrait.copy': 'Copy',
  'portrait.copied': 'Copied',

  'api.test': 'Test Connection',
  'api.testing': 'Testing...',
  'api.test.success': 'Connection successful',
  'api.test.error': 'Connection failed',
};

const messages: Record<Lang, Messages> = { zh, en };

export function t(lang: Lang, key: string, ...args: (string | number)[]): string {
  let msg = messages[lang]?.[key];
  if (!msg) msg = messages['zh']?.[key] ?? key;
  if (args.length > 0) {
    args.forEach((arg, i) => {
      msg = msg.replace(`{${i}}`, String(arg));
    });
  }
  return msg;
}

export const SECTION_KEYS = ['basicInfo', 'appearance', 'personality', 'personalityType', 'background', 'relationships'] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
