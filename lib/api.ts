export interface LLMConfig {
  endpoint: string;
  apiKey: string;
  model: string;
}

export class LLMError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'LLMError';
  }
}

export async function callLLM(config: LLMConfig, systemPrompt: string, userPrompt: string): Promise<string> {
  const url = `${config.endpoint.replace(/\/+$/, '')}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.85,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => 'unknown error');
    throw new LLMError(`API 错误 (${res.status}): ${text}`, res.status);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

const NAME_SYSTEM_PROMPT = '你是一个小说创作助手。请生成一个中文小说角色名。只返回名字本身，不要任何解释或标点。';

export async function generateRandomName(config: LLMConfig, lang: string): Promise<string> {
  const prompt = lang === 'en'
    ? 'Generate one random fantasy character name. Return only the name.'
    : '生成一个随机的小说角色名，可以是古风、现代或奇幻风格。只返回名字。';
  return callLLM(config, NAME_SYSTEM_PROMPT, prompt);
}

const GENERATE_SYSTEM_PROMPT = `你是一个专业的小说人物设定助手。根据用户提供的关键词或描述，生成完整的人物设定。

请严格按以下格式输出（使用对应语言）：

# 基本信息
（年龄、性别、职业、身份、背景等）

# 外貌
（身高、体型、发型、眼睛、衣着风格、特征等）

# 性格
（性格描述、行为模式、习惯等）

# 背景故事
（成长经历、重要事件、动机等）

# 人际关系
（与其他人物的关系、社交状态等）

注意：
- 每个部分要充实详细，至少2-3段
- 内容要前后呼应，逻辑自洽
- 性格特征会单独列出，请在性格部分不要重复列出标签
- 如有【特质:】标记，在性格描述中融入这些特质`;

const GENERATE_EN_SYSTEM_PROMPT = `You are a professional novel character creator. Based on the user's keywords or descriptions, generate a complete character profile.

Output strictly in the following format (use English):

# Basic Info
(Age, gender, occupation, identity, background, etc.)

# Appearance
(Height, body type, hairstyle, eyes, clothing style, features, etc.)

# Personality
(Personality description, behavior patterns, habits, etc.)

# Background
(Growth experience, important events, motivations, etc.)

# Relationships
(Relations with other characters, social status, etc.)

Notes:
- Each section should be detailed, at least 2-3 paragraphs
- Content should be consistent and logical
- Personality traits are listed separately; don't repeat them as labels in the personality section`;

const POLISH_SYSTEM_PROMPT = `你是一个小说人物设定编辑助手。用户会提供当前的人物设定和修改要求。

请根据修改要求更新相关部分，保持其他部分不变。
输出格式与输入格式一致，使用 # 标题分隔各个部分。

要求：
- 只修改用户要求改动的部分
- 未修改的部分保持原样
- 保持整体风格一致`;

const POLISH_EN_SYSTEM_PROMPT = `You are a character profile editing assistant. The user will provide current character settings and modification requests.

Update the relevant sections based on the modification requests, keeping other sections unchanged.
Output format should match the input format, using # headers to separate sections.

Requirements:
- Only modify the sections the user requests
- Keep unchanged sections as-is
- Maintain consistent style`;

const PORTRAIT_SYSTEM_PROMPT = `你是一个角色立绘提示词生成专家。根据角色设定，生成一段英文的 AI 图像生成提示词。

要求：
- 使用英文
- 包含角色外貌、服装、气质、姿势、背景等细节
- 适合 Stable Diffusion / Midjourney / DALL-E 等模型
- 格式清晰，包含风格关键词（如 anime style, realistic, digital painting 等）
- 输出纯文本提示词，不要解释`;

export interface GenerateParams {
  lang: string;
  basicInfo: string;
  appearance: string;
  personality: string;
  personalityTraits: string[];
  personalityType: number | null;
  background: string;
  relationships: string;
  userInput: string;
}

function buildGeneratePrompt(params: GenerateParams): string {
  const isEn = params.lang === 'en';
  const sections: string[] = [];
  if (params.basicInfo) sections.push(`${isEn ? 'Current Basic Info' : '当前基本信息'}:\n${params.basicInfo}`);
  if (params.appearance) sections.push(`${isEn ? 'Current Appearance' : '当前外貌'}:\n${params.appearance}`);
  if (params.personality) sections.push(`${isEn ? 'Current Personality' : '当前性格'}:\n${params.personality}`);
  if (params.background) sections.push(`${isEn ? 'Current Background' : '当前背景故事'}:\n${params.background}`);
  if (params.relationships) sections.push(`${isEn ? 'Current Relationships' : '当前人际关系'}:\n${params.relationships}`);
  if (params.personalityTraits.length > 0) {
    sections.push(`${isEn ? 'Personality Traits (selected)' : '性格特征（已选）'}:\n${params.personalityTraits.join(', ')}`);
  }
  if (params.personalityType) {
    sections.push(`${isEn ? 'Personality Type' : '人格类型'}:\n${params.personalityType}`);
  }
  sections.push(`\n${isEn ? 'User description/requirements' : '用户描述/要求'}:\n${params.userInput}`);
  return sections.join('\n\n');
}

export async function generateCharacter(config: LLMConfig, params: GenerateParams): Promise<string> {
  const systemPrompt = params.lang === 'en' ? GENERATE_EN_SYSTEM_PROMPT : GENERATE_SYSTEM_PROMPT;
  const userPrompt = buildGeneratePrompt(params);
  return callLLM(config, systemPrompt, userPrompt);
}

export async function polishCharacter(config: LLMConfig, lang: string, currentContent: string, userRequest: string): Promise<string> {
  const systemPrompt = lang === 'en' ? POLISH_EN_SYSTEM_PROMPT : POLISH_SYSTEM_PROMPT;
  const userPrompt = `${lang === 'en' ? 'Current character settings' : '当前人物设定'}:\n${currentContent}\n\n${lang === 'en' ? 'Modification request' : '修改要求'}:\n${userRequest}`;
  return callLLM(config, systemPrompt, userPrompt);
}

export async function generatePortraitPrompt(config: LLMConfig, lang: string, characterContent: string): Promise<string> {
  const userPrompt = `${lang === 'en' ? 'Character settings' : '角色设定'}:\n${characterContent}`;
  return callLLM(config, PORTRAIT_SYSTEM_PROMPT, userPrompt);
}
