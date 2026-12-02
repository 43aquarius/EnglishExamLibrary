import type {
  ExamPaper,
  ExamCategory,
  ListeningPassage,
  ReadingPassage,
  BankedClozeSection,
  MatchingSection,
  TranslationSection,
  WritingSection,
  Question,
  CategoryMeta,
  VocabularyItem,
  GoodSentence,
} from './types'

// 分类元信息
// 注意：本站「真题」仅指听力部分（2016-06 → 2026-06 的原卷音频与逐句原文）；
// 阅读/选词/匹配/翻译/写作均为专项题库（非某年真题），页面上会明确标注。
export const categoryMeta: Record<ExamCategory, CategoryMeta> = {
  cet4: {
    id: 'cet4',
    title: '大学英语四级',
    shortTitle: 'CET-4',
    subtitle: 'College English Test Band 4',
    description: '面向非英语专业本科生的全国统一考试，词汇量约 4500。本站收录 2016–2026 年四级听力真题原卷（含真实音频、逐句原文与答案解析），并配套阅读、选词填空、长篇阅读、翻译、写作专项训练。',
    difficulty: '基础',
    tags: ['听力真题', '逐句原文', '阅读', '翻译', '写作'],
    prerequisites: [],
    startYear: 2016,
    listeningRange: '2016–2026',
    accent: 'text-emerald-700 dark:text-emerald-400',
    bgGradient: 'from-emerald-500 to-teal-600',
  },
  cet6: {
    id: 'cet6',
    title: '大学英语六级',
    shortTitle: 'CET-6',
    subtitle: 'College English Test Band 6',
    description: '四级之后的高级阶段认证，词汇量约 6000，听力语速更快、阅读篇幅更长。本站收录 2016–2026 年六级听力真题原卷（真实音频 + 逐句原文），并提供 2015–2026 年六级真题与解析 PDF 在线阅读。',
    difficulty: '进阶',
    tags: ['听力真题', '逐句原文', '真题 PDF', '阅读', '翻译', '写作'],
    prerequisites: ['cet4'],
    startYear: 2016,
    listeningRange: '2016–2026',
    accent: 'text-amber-700 dark:text-amber-400',
    bgGradient: 'from-amber-500 to-orange-600',
  },
  kaoyan1: {
    id: 'kaoyan1',
    title: '考研英语（一）',
    shortTitle: '英语一',
    subtitle: 'National Graduate Entrance Exam English I',
    description: '学术型硕士入学考试英语科目，难度最高。含完形填空、阅读理解 A/B、翻译与写作。本站提供按题型组织的专项训练题库（非某年真题原卷），用于分项突破。',
    difficulty: '高级',
    tags: ['完形填空', '阅读A', '阅读B', '翻译', '写作'],
    prerequisites: ['cet6'],
    startYear: null,
    listeningRange: null,
    accent: 'text-rose-700 dark:text-rose-400',
    bgGradient: 'from-rose-500 to-pink-600',
  },
  kaoyan2: {
    id: 'kaoyan2',
    title: '考研英语（二）',
    shortTitle: '英语二',
    subtitle: 'National Graduate Entrance Exam English II',
    description: '专业型硕士入学考试英语科目，难度略低于英语一，侧重应用文写作与图表作文。本站提供按题型组织的专项训练题库（非某年真题原卷）。',
    difficulty: '高级',
    tags: ['完形填空', '阅读A', '阅读B', '翻译', '写作'],
    prerequisites: ['cet6'],
    startYear: null,
    listeningRange: null,
    accent: 'text-violet-700 dark:text-violet-400',
    bgGradient: 'from-violet-500 to-purple-600',
  },
}

// ============================================================
// 听力音频 URL 池（仅供 exam-data 内置的「模板听力」兜底使用；
// 页面上展示的真题听力全部来自 nangua-data 的真实篇章，不走这个池）
// ============================================================

// CET-4 和 CET-6 分开音频池，避免 CET-6 用了 CET-4 的音频
const AUDIO_POOL_CET4: string[] = [
  'https://nanguaenglish.top/static/cet4/cet4_2024_06_set1_news.m4a',
  'https://nanguaenglish.top/static/cet4/cet4_2024_06_set1_long_dialogue.m4a',
  'https://nanguaenglish.top/static/cet4/cet4_2024_06_set1_passage.m4a',
  'https://nanguaenglish.top/static/cet4/cet4_2023_06_set1_news.m4a',
  'https://nanguaenglish.top/static/cet4/cet4_2023_12_set1_passage.m4a',
]

const AUDIO_POOL_CET6: string[] = [
  'https://nanguaenglish.top/static/cet6/cet6_2024_06_set1_long_dialogue.m4a',
  'https://nanguaenglish.top/static/cet6/cet6_2024_06_set1_lecture.m4a',
  'https://nanguaenglish.top/static/cet6/cet6_2023_06_set1_passage.m4a',
  'https://nanguaenglish.top/static/cet6/cet6_2023_12_set1_lecture.m4a',
]

function getAudioUrl(category: ExamCategory, index: number): string {
  const pool = category === 'cet6' ? AUDIO_POOL_CET6 : AUDIO_POOL_CET4
  return pool[index % pool.length]
}

// ============================================================
// 听力素材库 —— 含排版优化的原文 + 详细解析 + 好词好句
// ============================================================

interface ListeningItem {
  title: string
  transcript: string       // 已排版：段落用 \n\n 分隔，对话用 M: / F: 标识
  qs: Array<{ q: string; o: string[]; a: string; ex: string; kw?: string[] }>
  vocab: VocabularyItem[]
  good: GoodSentence[]
}

const listeningBank: { news: ListeningItem[]; conversations: ListeningItem[]; passages: ListeningItem[] } = {
  news: [
    {
      title: 'News Report 1',
      transcript: `A massive wildfire in southern California has forced over 5,000 residents to evacuate their homes. Firefighters have been battling the blaze for three days, but strong winds are making it difficult to contain.

Local authorities have set up emergency shelters at community centers and schools. The Red Cross is providing food and supplies to those affected.

Officials say the fire has already consumed more than 10,000 acres of land. Investigators believe it may have been started by a campfire that was not properly extinguished.`,
      qs: [
        { q: 'What happened in southern California?', o: ['A flood destroyed many homes', 'A wildfire forced residents to evacuate', 'An earthquake hit the area', 'A storm caused power outages'], a: 'B', ex: '【答案】B。原文首句明确指出 "A massive wildfire in southern California has forced over 5,000 residents to evacuate their homes"，wildfire 对应选项 B 的 wildfire，evacuate 对应 forced residents to evacuate。选项 A（洪水）和 C（地震）原文完全未提及，属于无中生有。选项 D（暴风雨停电）虽然也涉及自然灾害，但与原文说的野火不符。关键词：wildfire（野火）、evacuate（撤离）。', kw: ['wildfire', 'evacuate', 'blaze'] },
        { q: 'How many acres of land has the fire consumed?', o: ['About 5,000 acres', 'About 8,000 acres', 'About 10,000 acres', 'About 15,000 acres'], a: 'C', ex: '【答案】C。原文第三段第一句 "the fire has already consumed more than 10,000 acres of land" 直接给出数字 10,000 acres，对应选项 C。选项 A 的 5,000 是第一句中居民撤离人数（residents），不是土地面积，属于数字干扰。选项 B 和 D 原文均未提及。关键词：consumed（吞噬）、acres（英亩）。', kw: ['consumed', 'acres'] },
        { q: 'What do investigators believe caused the fire?', o: ['Lightning', 'A campfire', 'Arson', 'Power lines'], a: 'B', ex: '【答案】B。原文末句 "Investigators believe it may have been started by a campfire that was not properly extinguished" 明确指出调查人员认为火灾是由篝火（campfire）未完全熄灭引起的，对应选项 B。选项 A（闪电）和 D（电线）原文未提及，是常见的火灾原因干扰项。选项 C（纵火）原文未提及。关键词：investigators（调查人员）、campfire（篝火）、extinguished（熄灭）。', kw: ['investigators', 'campfire', 'extinguished'] },
      ],
      vocab: [
        { word: 'massive', phonetic: '/ˈmæsɪv/', pos: 'adj.', meaning: '大规模的；巨大的', example: 'A massive wildfire has destroyed forests.' },
        { word: 'evacuate', phonetic: '/ɪˈvækjueɪt/', pos: 'v.', meaning: '撤离；疏散', example: 'Residents were forced to evacuate their homes.' },
        { word: 'blaze', phonetic: '/bleɪz/', pos: 'n.', meaning: '大火；烈火', example: 'Firefighters battled the blaze for three days.' },
        { word: 'contain', phonetic: '/kənˈteɪn/', pos: 'v.', meaning: '控制；遏制', example: 'Strong winds made it difficult to contain the fire.' },
        { word: 'consume', phonetic: '/kənˈsjuːm/', pos: 'v.', meaning: '吞噬；毁灭', example: 'The fire consumed more than 10,000 acres.' },
        { word: 'extinguish', phonetic: '/ɪkˈstɪŋɡwɪʃ/', pos: 'v.', meaning: '熄灭；扑灭', example: 'Make sure the campfire is properly extinguished.' },
      ],
      good: [
        { en: 'A massive wildfire in southern California has forced over 5,000 residents to evacuate their homes.', cn: '南加州的一场大规模野火迫使5000多名居民撤离家园。', analysis: 'force sb. to do sth.（迫使某人做某事）是高频句型；massive 修饰 wildfire 展现了火势之大。' },
        { en: 'Firefighters have been battling the blaze for three days, but strong winds are making it difficult to contain.', cn: '消防员们已经与大火搏斗了三天，但强风使得控制火势变得困难。', analysis: '现在完成进行时 have been battling 强调动作的持续性；make it difficult to contain 中 it 是形式宾语，真正的宾语是 to contain。' },
      ],
    },
    {
      title: 'News Report 2',
      transcript: `Scientists have discovered a new species of frog in the rainforests of Ecuador. The frog, which measures only 2 centimeters in length, has a distinctive blue coloration that helps it blend in with the flowers it lives near.

Researchers from the University of Quito made the discovery during a biodiversity survey last month. The team has named the species after its striking blue appearance.

Conservationists are concerned about the species survival, as its habitat is threatened by deforestation.`,
      qs: [
        { q: 'Where was the new frog species discovered?', o: ['In Brazil', 'In Ecuador', 'In Colombia', 'In Peru'], a: 'B', ex: '【答案】B。原文首句 "Scientists have discovered a new species of frog in the rainforests of Ecuador" 明确指出发现地点是 Ecuador（厄瓜多尔）的热带雨林，对应选项 B。选项 A（巴西）、C（哥伦比亚）、D（秘鲁）都是南美洲国家，属于地理干扰项，原文均未提及。关键词：rainforests（热带雨林）、Ecuador（厄瓜多尔）。', kw: ['rainforests', 'Ecuador'] },
        { q: 'What is distinctive about the new frog species?', o: ['Its size of 5 cm', 'Its blue coloration', 'Its loud call', 'Its poisonous skin'], a: 'B', ex: '【答案】B。原文第一段 "has a distinctive blue coloration that helps it blend in with the flowers" 明确指出其独特之处是蓝色体色（blue coloration），对应选项 B。选项 A（5厘米）与原文 "measures only 2 centimeters" 不符，数字被篡改。选项 C（叫声大）和 D（有毒皮肤）原文未提及。关键词：distinctive（独特的）、coloration（体色）、blend in（融入）。', kw: ['distinctive', 'coloration', 'blend in'] },
        { q: 'Why are conservationists concerned about the species?', o: ['It has few natural predators', 'Its habitat is threatened by deforestation', 'It reproduces slowly', 'It is hunted for food'], a: 'B', ex: '【答案】B。原文末句 "Conservationists are concerned about the species survival, as its habitat is threatened by deforestation" 明确指出环保人士担忧的原因是其栖息地受到森林砍伐（deforestation）的威胁，对应选项 B。选项 A（天敌少）、C（繁殖慢）、D（被捕猎为食）原文均未提及，属于合理但无据的干扰项。关键词：conservationists（环保人士）、habitat（栖息地）、deforestation（森林砍伐）。', kw: ['conservationists', 'habitat', 'deforestation'] },
      ],
      vocab: [
        { word: 'species', phonetic: '/ˈspiːʃiːz/', pos: 'n.', meaning: '物种', example: 'Scientists discovered a new species of frog.' },
        { word: 'distinctive', phonetic: '/dɪˈstɪŋktɪv/', pos: 'adj.', meaning: '独特的；与众不同的', example: 'The frog has a distinctive blue coloration.' },
        { word: 'blend in', phonetic: '/blend ɪn/', pos: 'phr.v.', meaning: '融入；融入环境', example: 'Its color helps it blend in with flowers.' },
        { word: 'biodiversity', phonetic: '/ˌbaɪoʊdaɪˈvɜːrsəti/', pos: 'n.', meaning: '生物多样性', example: 'The survey studied biodiversity in the rainforest.' },
        { word: 'conservationist', phonetic: '/ˌkɒnsəˈveɪʃənɪst/', pos: 'n.', meaning: '环保主义者', example: 'Conservationists are concerned about the species.' },
        { word: 'deforestation', phonetic: '/diːˌfɒrɪˈsteɪʃən/', pos: 'n.', meaning: '森林砍伐', example: 'Deforestation threatens the habitat of many species.' },
      ],
      good: [
        { en: 'The frog, which measures only 2 centimeters in length, has a distinctive blue coloration that helps it blend in with the flowers it lives near.', cn: '这种青蛙体长仅2厘米，拥有独特的蓝色体色，帮助它融入附近的 Flowers。', analysis: '非限制性定语从句 which measures... 补充说明青蛙体型；that helps it blend in 是定语从句修饰 coloration；blend in with（与…融入）是高频短语。' },
        { en: 'Conservationists are concerned about the species survival, as its habitat is threatened by deforestation.', cn: '环保人士担忧该物种的存续，因为其栖息地正受到森林砍伐的威胁。', analysis: 'as 引导原因状语从句；be concerned about（担忧）是高频搭配；be threatened by（受到…威胁）是被动语态。' },
      ],
    },
    {
      title: 'News Report 3',
      transcript: `The World Health Organization has announced a new initiative to combat childhood obesity. The program, which will be launched in 30 countries, aims to promote healthy eating habits and physical activity among children aged 5 to 12.

WHO officials say childhood obesity has reached alarming levels, with over 40 million children under five being overweight globally.

The initiative will work with schools to provide nutritious meals and encourage at least one hour of exercise daily.`,
      qs: [
        { q: 'What has the World Health Organization announced?', o: ['A new vaccine', 'An initiative to combat childhood obesity', 'A study on nutrition', 'A campaign against smoking'], a: 'B', ex: '【答案】B。原文首句 "The World Health Organization has announced a new initiative to combat childhood obesity" 明确指出 WHO 宣布了一项对抗儿童肥胖的新倡议，对应选项 B。选项 A（新疫苗）、C（营养研究）、D（禁烟运动）原文均未提及，虽然都与 WHO 职责相关，但属于无中生有。关键词：initiative（倡议）、combat（对抗）、childhood obesity（儿童肥胖）。', kw: ['initiative', 'combat', 'childhood obesity'] },
        { q: 'How many children under five are overweight globally?', o: ['About 20 million', 'About 30 million', 'About 40 million', 'About 50 million'], a: 'C', ex: '【答案】C。原文第二段 "with over 40 million children under five being overweight globally" 直接给出数字 40 million，对应选项 C。选项 A（2000万）、B（3000万）、D（5000万）均与原文数字不符，属于数字干扰。注意题目问的是 5 岁以下（under five）的儿童，不是所有儿童。关键词：overweight（超重）、globally（全球范围内）。', kw: ['overweight', 'globally'] },
        { q: 'How much daily exercise does the initiative encourage?', o: ['30 minutes', '45 minutes', '1 hour', '2 hours'], a: 'C', ex: '【答案】C。原文末句 "encourage at least one hour of exercise daily" 明确鼓励每天至少一小时运动，one hour 对应选项 C。选项 A（30分钟）、B（45分钟）、D（2小时）均与原文不符。关键词：at least（至少）、daily（每天）。', kw: ['at least', 'daily'] },
      ],
      vocab: [
        { word: 'initiative', phonetic: '/ɪˈnɪʃətɪv/', pos: 'n.', meaning: '倡议；新方案', example: 'WHO announced a new initiative to combat obesity.' },
        { word: 'combat', phonetic: '/ˈkɒmbæt/', pos: 'v.', meaning: '对抗；打击', example: 'The program aims to combat childhood obesity.' },
        { word: 'alarming', phonetic: '/əˈlɑːmɪŋ/', pos: 'adj.', meaning: '令人担忧的', example: 'Obesity has reached alarming levels.' },
        { word: 'nutritious', phonetic: '/njuˈtrɪʃəs/', pos: 'adj.', meaning: '有营养的', example: 'Schools should provide nutritious meals.' },
      ],
      good: [
        { en: 'The program, which will be launched in 30 countries, aims to promote healthy eating habits and physical activity among children aged 5 to 12.', cn: '该项目将在30个国家启动，旨在促进5至12岁儿童养成健康饮食习惯和体育锻炼。', analysis: '非限制性定语从句 which will be launched... 修饰 program；aim to do sth.（旨在做某事）是高频句型；aged 5 to 12 是后置定语修饰 children。' },
      ],
    },
    {
      title: 'News Report 1',
      transcript: `A new study published in the journal Nature suggests that drinking coffee may reduce the risk of developing type 2 diabetes. Researchers followed over 100,000 participants for 20 years and found that those who drank four or more cups of coffee per day had a 25% lower risk of the disease.

However, experts caution that the study does not prove cause and effect, and excessive caffeine consumption can have negative side effects including insomnia and increased heart rate.`,
      qs: [
        { q: 'What does the new study published in Nature suggest?', o: ['Coffee causes diabetes', 'Coffee may reduce risk of type 2 diabetes', 'Coffee has no effect on health', 'Coffee increases heart disease risk'], a: 'B', ex: '【答案】B。原文首句 "drinking coffee may reduce the risk of developing type 2 diabetes" 明确指出喝咖啡可能降低患2型糖尿病的风险，may reduce 对应选项 B。选项 A（咖啡导致糖尿病）与原文结论相反；选项 C（对健康无影响）与原文不符；选项 D（增加心脏病风险）原文未提及。关键词：reduce the risk（降低风险）、type 2 diabetes（2型糖尿病）。', kw: ['reduce the risk', 'type 2 diabetes'] },
        { q: 'How many participants did the study follow?', o: ['About 50,000', 'About 80,000', 'About 100,000', 'About 150,000'], a: 'C', ex: '【答案】C。原文 "Researchers followed over 100,000 participants for 20 years" 明确指出研究对象超过10万人，对应选项 C。选项 A（5万）、B（8万）、D（15万）均与原文数字不符。关键词：participants（参与者）、followed（跟踪研究）。', kw: ['participants', 'followed'] },
        { q: 'What negative side effect of excessive caffeine is mentioned?', o: ['Headache', 'Insomnia', 'Stomach pain', 'Hair loss'], a: 'B', ex: '【答案】B。原文末句 "excessive caffeine consumption can have negative side effects including insomnia and increased heart rate" 明确提到失眠（insomnia）是过量咖啡因的副作用之一，对应选项 B。选项 A（头痛）、C（胃痛）、D（脱发）原文均未提及。关键词：excessive（过量的）、insomnia（失眠）、side effects（副作用）。', kw: ['excessive', 'insomnia', 'side effects'] },
      ],
      vocab: [
        { word: 'journal', phonetic: '/ˈdʒɜːnl/', pos: 'n.', meaning: '期刊；学术杂志', example: 'The study was published in the journal Nature.' },
        { word: 'participant', phonetic: '/pɑːˈtɪsɪpənt/', pos: 'n.', meaning: '参与者', example: 'Over 100,000 participants were followed for 20 years.' },
        { word: 'excessive', phonetic: '/ɪkˈsesɪv/', pos: 'adj.', meaning: '过量的；过度的', example: 'Excessive caffeine consumption can cause insomnia.' },
        { word: 'insomnia', phonetic: '/ɪnˈsɒmniə/', pos: 'n.', meaning: '失眠', example: 'Side effects include insomnia and increased heart rate.' },
      ],
      good: [
        { en: 'Researchers followed over 100,000 participants for 20 years and found that those who drank four or more cups of coffee per day had a 25% lower risk of the disease.', cn: '研究人员对超过10万名参与者进行了20年的跟踪调查，发现每天喝四杯或以上咖啡的人患病风险低25%。', analysis: 'follow sb. for 20 years 表示跟踪研究20年；those who drank... 是定语从句修饰 those；a 25% lower risk 用百分比表达比较级。' },
      ],
    },
    {
      title: 'News Report 2',
      transcript: `The European Union has passed a new law banning single-use plastics starting from 2025. The legislation targets items such as plastic straws, cutlery, and cotton buds, which make up a significant portion of ocean pollution.

Environmental groups have welcomed the move, calling it a crucial step in protecting marine ecosystems.

Manufacturers will need to transition to sustainable alternatives, with the EU providing funding to support small businesses during the transition period.`,
      qs: [
        { q: 'What has the European Union passed?', o: ['A trade agreement', 'A law banning single-use plastics', 'A climate treaty', 'A fishing regulation'], a: 'B', ex: '【答案】B。原文首句 "The European Union has passed a new law banning single-use plastics" 明确指出欧盟通过了一项禁止一次性塑料的法律，对应选项 B。选项 A（贸易协定）、C（气候条约）、D（渔业法规）均与原文内容不符。关键词：banning（禁止）、single-use plastics（一次性塑料）。', kw: ['banning', 'single-use plastics'] },
        { q: 'When does the ban take effect?', o: ['Starting in 2024', 'Starting in 2025', 'Starting in 2026', 'Starting in 2027'], a: 'B', ex: '【答案】B。原文首句 "starting from 2025" 明确指出禁令从2025年开始实施，对应选项 B。选项 A（2024年）、C（2026年）、D（2027年）均与原文年份不符，属于年份干扰。关键词：starting from（从…开始）。', kw: ['starting from'] },
        { q: 'What will the EU provide to small businesses?', o: ['Tax breaks', 'Funding', 'New equipment', 'Training programs'], a: 'B', ex: '【答案】B。原文末句 "with the EU providing funding to support small businesses during the transition period" 明确指出欧盟将提供资金（funding）支持小企业，对应选项 B。选项 A（减税）、C（新设备）、D（培训项目）原文均未提及。关键词：funding（资金）、transition period（过渡期）。', kw: ['funding', 'transition period'] },
      ],
      vocab: [
        { word: 'ban', phonetic: '/bæn/', pos: 'v.', meaning: '禁止', example: 'The EU passed a law banning single-use plastics.' },
        { word: 'legislation', phonetic: '/ˌledʒɪsˈleɪʃən/', pos: 'n.', meaning: '立法；法律', example: 'The legislation targets plastic straws and cutlery.' },
        { word: 'sustainable', phonetic: '/səˈsteɪnəbl/', pos: 'adj.', meaning: '可持续的', example: 'Manufacturers must transition to sustainable alternatives.' },
        { word: 'marine', phonetic: '/məˈriːn/', pos: 'adj.', meaning: '海洋的', example: 'The law protects marine ecosystems.' },
      ],
      good: [
        { en: 'The legislation targets items such as plastic straws, cutlery, and cotton buds, which make up a significant portion of ocean pollution.', cn: '该法律针对塑料吸管、餐具和棉签等物品，这些物品构成了海洋污染的很大一部分。', analysis: 'such as 用于举例说明 items；which make up... 是非限制性定语从句修饰前面的 items；make up（构成）是高频短语；a significant portion of（很大一部分）。' },
      ],
    },
    {
      title: 'News Report 3',
      transcript: `Archaeologists in Egypt have uncovered a 3,000-year-old tomb belonging to a high-ranking official. The tomb, located near the city of Luxor, contains well-preserved wall paintings depicting daily life in ancient Egypt.

The team also found statues, pottery, and a sarcophagus with the mummy of the official inside.

Experts say the discovery provides valuable insights into the burial practices and social structure of the New Kingdom period.`,
      qs: [
        { q: 'What have archaeologists in Egypt uncovered?', o: ['A pyramid', 'A 3,000-year-old tomb', 'A temple', 'A hidden treasure'], a: 'B', ex: '【答案】B。原文首句 "Archaeologists in Egypt have uncovered a 3,000-year-old tomb" 明确指出考古学家发现了一座3000年历史的古墓，对应选项 B。选项 A（金字塔）、C（神庙）、D（隐藏宝藏）虽然都与埃及考古相关，但原文明确说的是 tomb（墓），故排除。关键词：uncovered（发掘）、tomb（墓）。', kw: ['uncovered', 'tomb'] },
        { q: 'Where is the tomb located?', o: ['Near Cairo', 'Near Luxor', 'Near Alexandria', 'Near Giza'], a: 'B', ex: '【答案】B。原文 "The tomb, located near the city of Luxor" 明确指出古墓位于卢克索（Luxor）附近，对应选项 B。选项 A（开罗附近）、C（亚历山大附近）、D（吉萨附近）都是埃及城市，属于地理干扰项，原文均未提及。关键词：located（位于）、Luxor（卢克索）。', kw: ['located', 'Luxor'] },
        { q: 'What does the discovery provide insights into?', o: ['Ancient trade routes', 'Burial practices and social structure', 'Military strategies', 'Agricultural techniques'], a: 'B', ex: '【答案】B。原文末句 "the discovery provides valuable insights into the burial practices and social structure of the New Kingdom period" 明确指出该发现为了解丧葬习俗（burial practices）和社会结构（social structure）提供了宝贵见解，对应选项 B。选项 A（古代贸易路线）、C（军事战略）、D（农业技术）原文均未提及。关键词：insights into（对…的深入了解）、burial practices（丧葬习俗）。', kw: ['insights into', 'burial practices', 'social structure'] },
      ],
      vocab: [
        { word: 'uncover', phonetic: '/ʌnˈkʌvə/', pos: 'v.', meaning: '发掘；揭露', example: 'Archaeologists uncovered a 3,000-year-old tomb.' },
        { word: 'well-preserved', phonetic: '/wel prɪˈzɜːvd/', pos: 'adj.', meaning: '保存完好的', example: 'The tomb contains well-preserved wall paintings.' },
        { word: 'depict', phonetic: '/dɪˈpɪkt/', pos: 'v.', meaning: '描绘；描述', example: 'The paintings depict daily life in ancient Egypt.' },
        { word: 'sarcophagus', phonetic: '/sɑːˈkɒfəɡəs/', pos: 'n.', meaning: '石棺', example: 'A sarcophagus with a mummy was found inside.' },
        { word: 'insight', phonetic: '/ˈɪnsaɪt/', pos: 'n.', meaning: '见解；洞察', example: 'The discovery provides insights into burial practices.' },
      ],
      good: [
        { en: 'The tomb, located near the city of Luxor, contains well-preserved wall paintings depicting daily life in ancient Egypt.', cn: '这座位于卢克索市附近的古墓内含保存完好的壁画，描绘了古埃及的日常生活。', analysis: '过去分词短语 located near... 作后置定语修饰 tomb；现在分词 depicting... 作后置定语修饰 wall paintings；well-preserved 是复合形容词。' },
      ],
    },
    {
      title: 'News Report 1',
      transcript: `A major technology company has announced plans to invest 5 billion dollars in artificial intelligence research over the next five years. The investment will fund a new research center in Silicon Valley and create over 2,000 jobs for AI engineers and researchers.

The CEO stated that AI represents the most significant technological shift since the internet, and the company intends to be at the forefront of this revolution.

Critics have raised concerns about the ethical implications and potential job losses.`,
      qs: [
        { q: 'What has the technology company announced?', o: ['A new product launch', 'Plans to invest 5 billion in AI research', 'A merger with a competitor', 'A stock buyback'], a: 'B', ex: '【答案】B。原文首句 "A major technology company has announced plans to invest 5 billion dollars in artificial intelligence research" 明确指出该公司宣布了在AI研究上投资50亿美元的计划，对应选项 B。选项 A（新产品发布）、C（与竞争对手合并）、D（股票回购）原文均未提及。关键词：invest（投资）、artificial intelligence（人工智能）。', kw: ['invest', 'artificial intelligence'] },
        { q: 'How many jobs will the investment create?', o: ['About 1,000', 'About 1,500', 'About 2,000', 'About 3,000'], a: 'C', ex: '【答案】C。原文 "create over 2,000 jobs for AI engineers and researchers" 明确指出将创造超过2000个工作岗位，对应选项 C。选项 A（1000）、B（1500）、D（3000）均与原文数字不符。关键词：create（创造）、jobs（工作岗位）。', kw: ['create', 'jobs'] },
        { q: 'What have critics raised concerns about?', o: ['The cost of the project', 'Ethical implications and job losses', 'The location of the center', 'The timeline'], a: 'B', ex: '【答案】B。原文末句 "Critics have raised concerns about the ethical implications and potential job losses" 明确指出批评者担忧的是伦理影响（ethical implications）和潜在的失业（job losses），对应选项 B。选项 A（项目成本）、C（中心位置）、D（时间线）原文均未提及。关键词：critics（批评者）、ethical implications（伦理影响）、job losses（失业）。', kw: ['critics', 'ethical implications', 'job losses'] },
      ],
      vocab: [
        { word: 'invest', phonetic: '/ɪnˈvest/', pos: 'v.', meaning: '投资', example: 'The company will invest 5 billion in AI research.' },
        { word: 'forefront', phonetic: '/ˈfɔːfrʌnt/', pos: 'n.', meaning: '前沿；最前列', example: 'The company intends to be at the forefront of the revolution.' },
        { word: 'ethical', phonetic: '/ˈeθɪkl/', pos: 'adj.', meaning: '伦理的；道德的', example: 'Critics raised concerns about ethical implications.' },
        { word: 'implication', phonetic: '/ˌɪmplɪˈkeɪʃən/', pos: 'n.', meaning: '影响；含义', example: 'What are the ethical implications of AI?' },
      ],
      good: [
        { en: 'The CEO stated that AI represents the most significant technological shift since the internet, and the company intends to be at the forefront of this revolution.', cn: 'CEO表示，AI是自互联网以来最重大的技术变革，公司 intends to be at the forefront of this revolution。', analysis: 'stated that 后接宾语从句；the most significant... since... 用最高级+since表达历史定位；at the forefront of（在…前沿）是高级短语。' },
      ],
    },
    {
      title: 'News Report 2',
      transcript: `Researchers at MIT have developed a new type of battery that can charge in just 30 seconds. The battery uses a novel material called graphene oxide, which allows electrons to flow much faster than in traditional lithium-ion batteries.

The team says the technology could revolutionize electric vehicles and smartphones, eliminating the need for overnight charging.

However, commercial production is still at least five years away, as the manufacturing process needs to be scaled up.`,
      qs: [
        { q: 'What have researchers at MIT developed?', o: ['A new type of solar panel', 'A battery that charges in 30 seconds', 'A faster computer chip', 'A new electric vehicle'], a: 'B', ex: '【答案】B。原文首句 "Researchers at MIT have developed a new type of battery that can charge in just 30 seconds" 明确指出MIT研究人员开发出了一种30秒即可充满的电池，对应选项 B。选项 A（新型太阳能板）、C（更快的电脑芯片）、D（新型电动车）均与原文内容不符。关键词：battery（电池）、charge（充电）。', kw: ['battery', 'charge'] },
        { q: 'What material does the new battery use?', o: ['Lithium', 'Graphene oxide', 'Silicon', 'Copper'], a: 'B', ex: '【答案】B。原文 "The battery uses a novel material called graphene oxide" 明确指出新电池使用了一种名为氧化石墨烯（graphene oxide）的材料，对应选项 B。选项 A（锂）是传统锂电池的材料，不是新电池用的；选项 C（硅）和 D（铜）原文未提及。关键词：novel（新颖的）、graphene oxide（氧化石墨烯）。', kw: ['novel', 'graphene oxide'] },
        { q: 'How long until commercial production?', o: ['About 2 years', 'About 3 years', 'About 5 years', 'About 10 years'], a: 'C', ex: '【答案】C。原文末句 "commercial production is still at least five years away" 明确指出商业化生产至少还需要5年，对应选项 C。选项 A（2年）、B（3年）、D（10年）均与原文不符。关键词：commercial production（商业化生产）、at least（至少）。', kw: ['commercial production', 'at least'] },
      ],
      vocab: [
        { word: 'novel', phonetic: '/ˈnɒvl/', pos: 'adj.', meaning: '新颖的；创新的', example: 'The battery uses a novel material called graphene oxide.' },
        { word: 'revolutionize', phonetic: '/ˌrevəˈluːʃənaɪz/', pos: 'v.', meaning: '彻底改变；革命性改变', example: 'The technology could revolutionize electric vehicles.' },
        { word: 'eliminate', phonetic: '/ɪˈlɪmɪneɪt/', pos: 'v.', meaning: '消除；根除', example: 'It eliminates the need for overnight charging.' },
        { word: 'scale up', phonetic: '/skeɪl ʌp/', pos: 'phr.v.', meaning: '扩大规模', example: 'The manufacturing process needs to be scaled up.' },
      ],
      good: [
        { en: 'The battery uses a novel material called graphene oxide, which allows electrons to flow much faster than in traditional lithium-ion batteries.', cn: '这种电池使用了一种名为氧化石墨烯的新材料，使电子流动速度远快于传统锂电池。', analysis: '过去分词短语 called graphene oxide 作后置定语修饰 material；which 引导非限制性定语从句；allow sb/sth to do sth（允许…做…）是高频句型。' },
      ],
    },
    {
      title: 'News Report 3',
      transcript: `The United Nations has reported that global literacy rates have reached their highest level in history. According to the latest data, 86% of adults worldwide can now read and write, compared to just 68% fifty years ago.

The most significant improvements have been in sub-Saharan Africa and South Asia, where governments have invested heavily in primary education.

However, the UN warns that progress has been uneven, with girls in some regions still facing barriers to education.`,
      qs: [
        { q: 'What has the United Nations reported?', o: ['A decline in education', 'Global literacy rates at their highest level', 'A shortage of teachers', 'A new education initiative'], a: 'B', ex: '【答案】B。原文首句 "The United Nations has reported that global literacy rates have reached their highest level in history" 明确指出联合国报告称全球识字率已达到历史最高水平，对应选项 B。选项 A（教育衰退）与原文相反；选项 C（教师短缺）和 D（新教育倡议）原文未提及。关键词：literacy rates（识字率）、highest level（最高水平）。', kw: ['literacy rates', 'highest level'] },
        { q: 'What percentage of adults worldwide can now read and write?', o: ['68%', '76%', '86%', '92%'], a: 'C', ex: '【答案】C。原文 "86% of adults worldwide can now read and write" 明确指出全球86%的成年人能读写，对应选项 C。选项 A（68%）是50年前的数字（compared to just 68% fifty years ago），不是现在的数据，属于时间干扰。选项 B（76%）和 D（92%）原文未提及。关键词：adults（成年人）、worldwide（全球）。', kw: ['adults', 'worldwide'] },
        { q: 'Where have the most significant improvements been?', o: ['In Europe', 'In East Asia', 'In sub-Saharan Africa and South Asia', 'In Latin America'], a: 'C', ex: '【答案】C。原文 "The most significant improvements have been in sub-Saharan Africa and South Asia" 明确指出改善最显著的地区是撒哈拉以南非洲和南亚，对应选项 C。选项 A（欧洲）、B（东亚）、D（拉丁美洲）原文均未提及，属于地理干扰项。关键词：significant improvements（显著改善）、sub-Saharan Africa（撒哈拉以南非洲）。', kw: ['significant improvements', 'sub-Saharan Africa'] },
      ],
      vocab: [
        { word: 'literacy', phonetic: '/ˈlɪtərəsi/', pos: 'n.', meaning: '识字；读写能力', example: 'Global literacy rates have reached their highest level.' },
        { word: 'uneven', phonetic: '/ʌnˈiːvən/', pos: 'adj.', meaning: '不均衡的', example: 'Progress has been uneven across regions.' },
        { word: 'barrier', phonetic: '/ˈbæriə/', pos: 'n.', meaning: '障碍', example: 'Girls still face barriers to education.' },
        { word: 'invest', phonetic: '/ɪnˈvest/', pos: 'v.', meaning: '投资', example: 'Governments have invested heavily in education.' },
      ],
      good: [
        { en: 'According to the latest data, 86% of adults worldwide can now read and write, compared to just 68% fifty years ago.', cn: '根据最新数据，全球86%的成年人现在能读写，而50年前仅为68%。', analysis: 'according to（根据）是高频介词短语；compared to（与…相比）引导比较状语；just 68% 中的 just 强调差距之大。' },
      ],
    },
  ],
  conversations: [
    {
      title: 'Long Conversation 1',
      transcript: `M: Hi Sarah, I heard you just came back from your study abroad program in Spain. How was it?

F: It was amazing, Mark. I spent six months in Barcelona and it completely changed my perspective on life.

M: Six months? That sounds wonderful. What was the most memorable part of your experience?

F: I would say the people. Spanish people are so warm and welcoming. My host family treated me like their own daughter. They invited me to family gatherings and even took me to a traditional flamenco show.

M: That sounds incredible. Did you face any language barriers when you first arrived?

F: Definitely. Although I had studied Spanish for two years before going, the locals spoke so fast that I could barely understand them. But after about a month, I started picking up the rhythm and vocabulary. By the end, I was conversing fluently.

M: What about the academic side? Were the classes difficult?

F: The classes were challenging but manageable. I took courses in Spanish literature and art history. The professors were very supportive and offered extra office hours for international students.

M: Would you recommend the program to other students?

F: Absolutely. Studying abroad is the best decision I have ever made. It broadens your horizons and helps you grow as a person.`,
      qs: [
        { q: 'How long did Sarah study in Spain?', o: ['Three months', 'Six months', 'One year', 'Two years'], a: 'B', ex: '【答案】B。对话中 Sarah 明确说 "I spent six months in Barcelona"，她在巴塞罗那待了六个月，对应选项 B。选项 A（三个月）、C（一年）、D（两年）均与原文不符。关键词：spent（度过）、six months（六个月）。', kw: ['spent', 'six months'] },
        { q: 'What was the most memorable part of Sarah\'s experience?', o: ['The food', 'The classes', 'The people', 'The travel'], a: 'C', ex: '【答案】C。当 Mark 问到最难忘的部分时，Sarah 回答 "I would say the people"，明确指出是那里的人，对应选项 C。选项 A（食物）、B（课程）、D（旅行）她虽然提到了课程，但说的最难忘的是人。关键词：memorable（难忘的）、the people（人）。', kw: ['memorable', 'the people'] },
        { q: 'What courses did Sarah take in Spain?', o: ['History and politics', 'Spanish literature and art history', 'Business and economics', 'Science and mathematics'], a: 'B', ex: '【答案】B。Sarah 明确说 "I took courses in Spanish literature and art history"（我选了西班牙文学和艺术史课程），对应选项 B。选项 A（历史和政治）、C（商业和经济）、D（科学和数学）均与原文不符。关键词：courses（课程）、Spanish literature（西班牙文学）、art history（艺术史）。', kw: ['courses', 'Spanish literature', 'art history'] },
        { q: 'How long did it take Sarah to start understanding the locals?', o: ['One week', 'Two weeks', 'One month', 'Three months'], a: 'C', ex: '【答案】C。Sarah 说 "after about a month, I started picking up the rhythm and vocabulary"（大约一个月后，我开始跟上语调和词汇），对应选项 C。选项 A（一周）、B（两周）、D（三个月）均与原文不符。关键词：picking up（逐渐掌握）、rhythm（语调节奏）。', kw: ['picking up', 'rhythm'] },
      ],
      vocab: [
        { word: 'perspective', phonetic: '/pəˈspektɪv/', pos: 'n.', meaning: '视角；观点', example: 'It changed my perspective on life.' },
        { word: 'memorable', phonetic: '/ˈmemərəbl/', pos: 'adj.', meaning: '难忘的', example: 'What was the most memorable part?' },
        { word: 'welcoming', phonetic: '/ˈwelkəmɪŋ/', pos: 'adj.', meaning: '热情友好的', example: 'Spanish people are warm and welcoming.' },
        { word: 'flamenco', phonetic: '/fləˈmeŋkəʊ/', pos: 'n.', meaning: '弗拉门戈舞', example: 'They took me to a flamenco show.' },
        { word: 'barrier', phonetic: '/ˈbæriə/', pos: 'n.', meaning: '障碍', example: 'Did you face any language barriers?' },
        { word: 'broaden horizons', phonetic: '/ˈbrɔːdn həˈraɪznz/', pos: 'phrase', meaning: '开阔眼界', example: 'Studying abroad broadens your horizons.' },
      ],
      good: [
        { en: 'Although I had studied Spanish for two years before going, the locals spoke so fast that I could barely understand them.', cn: '虽然去之前我学了两年的西班牙语，但当地人说话太快了，我几乎听不懂。', analysis: 'Although 引导让步状语从句；so fast that... 是 so...that... 句型（如此…以至于…）；barely（几乎不）是半否定词。' },
        { en: 'Studying abroad is the best decision I have ever made. It broadens your horizons and helps you grow as a person.', cn: '出国留学是我做过的最好的决定。它能开阔你的眼界，帮助你成长。', analysis: '动名词短语 Studying abroad 作主语；I have ever made 是定语从句修饰 decision（省略了 that/which）；broaden one\'s horizons（开阔眼界）是高频搭配。' },
      ],
    },
    {
      title: 'Long Conversation 2',
      transcript: `F: Professor Johnson, I wanted to talk to you about my research paper on renewable energy.

M: Of course, Emily. Please come in and have a seat. What would you like to discuss?

F: I have been researching solar energy adoption in rural communities, and I have found some interesting patterns. But I am struggling with the methodology section.

M: That is a fascinating topic. Tell me, what research methods have you considered so far?

F: I was thinking of conducting interviews with residents in three rural villages. I also want to analyze government data on solar panel installations over the past five years.

M: Those are solid approaches. For the interviews, I recommend using a semi-structured format. This allows you to follow up on interesting points while keeping the conversation focused. Have you prepared an interview guide?

F: Not yet. I was hoping you could give me some guidance on what questions to include.

M: Certainly. You should ask about their awareness of solar energy, the barriers they face in adopting it, and the benefits they have experienced. Also, include questions about government subsidies and whether they have accessed them.

F: That is very helpful. How many interviews should I conduct?

M: For a master\'s thesis, I would recommend at least 30 interviews across the three villages. That gives you a sample size large enough for meaningful analysis.`,
      qs: [
        { q: 'What is Emily researching?', o: ['Wind energy in cities', 'Solar energy in rural communities', 'Hydroelectric power', 'Nuclear energy policies'], a: 'B', ex: '【答案】B。Emily 明确说 "I have been researching solar energy adoption in rural communities"（我一直在研究农村社区的太阳能采用情况），对应选项 B。选项 A（城市风能）、C（水电）、D（核能政策）均与原文不符。关键词：solar energy（太阳能）、rural communities（农村社区）、adoption（采用）。', kw: ['solar energy', 'rural communities', 'adoption'] },
        { q: 'What research method does Professor Johnson recommend for interviews?', o: ['Structured interviews', 'Semi-structured interviews', 'Unstructured interviews', 'Surveys only'], a: 'B', ex: '【答案】B。教授明确说 "I recommend using a semi-structured format"（我建议使用半结构化形式），对应选项 B。他还解释了原因：This allows you to follow up on interesting points while keeping the conversation focused（这样既能追问有趣的点，又能保持对话聚焦）。选项 A（结构化）、C（非结构化）、D（仅问卷）均与教授的建议不符。关键词：semi-structured（半结构化的）、format（形式）。', kw: ['semi-structured', 'format'] },
        { q: 'How many interviews does the professor recommend?', o: ['At least 10', 'At least 20', 'At least 30', 'At least 50'], a: 'C', ex: '【答案】C。教授明确说 "I would recommend at least 30 interviews across the three villages"（我建议在三个村庄至少做30个访谈），对应选项 C。选项 A（至少10）、B（至少20）、D（至少50）均与原文数字不符。关键词：at least（至少）、interviews（访谈）。', kw: ['at least', 'interviews'] },
        { q: 'How many villages is Emily studying?', o: ['Two', 'Three', 'Four', 'Five'], a: 'B', ex: '【答案】B。Emily 说 "conducting interviews with residents in three rural villages"（在三个农村村庄进行访谈），对应选项 B。选项 A（两个）、C（四个）、D（五个）均与原文不符。关键词：three rural villages（三个农村村庄）。', kw: ['three rural villages'] },
      ],
      vocab: [
        { word: 'adoption', phonetic: '/əˈdɒpʃən/', pos: 'n.', meaning: '采用；采纳', example: 'Solar energy adoption in rural communities.' },
        { word: 'methodology', phonetic: '/ˌmeθəˈdɒlədʒi/', pos: 'n.', meaning: '方法论；研究方法', example: 'I am struggling with the methodology section.' },
        { word: 'fascinating', phonetic: '/ˈfæsɪneɪtɪŋ/', pos: 'adj.', meaning: '极有趣的；迷人的', example: 'That is a fascinating topic.' },
        { word: 'semi-structured', phonetic: '/ˌsemiˈstrʌktʃəd/', pos: 'adj.', meaning: '半结构化的', example: 'I recommend using a semi-structured format.' },
        { word: 'subsidy', phonetic: '/ˈsʌbsədi/', pos: 'n.', meaning: '补贴；补助金', example: 'Include questions about government subsidies.' },
        { word: 'sample size', phonetic: '/ˈsɑːmpl saɪz/', pos: 'n.', meaning: '样本量', example: 'That gives you a sample size large enough.' },
      ],
      good: [
        { en: 'This allows you to follow up on interesting points while keeping the conversation focused.', cn: '这让你既能追问有趣的点，又能保持对话聚焦。', analysis: 'allow sb to do sth（允许某人做某事）；follow up on（跟进/追问）是高频短语；while keeping... 是 while 引导的状语，keeping 与主语 you 构成主动关系用现在分词。' },
        { en: 'For a master\'s thesis, I would recommend at least 30 interviews across the three villages.', cn: '对于硕士论文，我建议在三个村庄至少进行30次访谈。', analysis: 'I would recommend（我会建议）用虚拟语气表示委婉建议；across（遍及/跨越）表示范围；at least 30 是数量建议。' },
      ],
    },
    {
      title: 'Long Conversation 1',
      transcript: `M: Hi Lisa, have you decided what classes to take next semester?

F: Not yet, Tom. I am torn between an advanced mathematics course and a creative writing workshop. Both seem interesting but very different.

M: What are you majoring in again?

F: I am double majoring in computer science and English literature. So both courses would fulfill requirements.

M: That is impressive. Maybe you should consider what you want to do after graduation. If you are leaning toward tech, advanced math might be more useful. If you are thinking about writing or publishing, the creative writing workshop could open doors.

F: That is a good point. I actually had an internship at a tech company last summer, and I really enjoyed it. But I have also been working on a novel in my spare time.

M: Have you talked to your academic advisor about this?

F: I have an appointment with her next Tuesday. I am hoping she can help me weigh the options.

M: Let me know what you decide. I am taking the advanced math course, so it would be great to have a study partner if you choose that one.

F: I will definitely let you know. Thanks for the advice, Tom.`,
      qs: [
        { q: 'What is Lisa trying to decide?', o: ['Which university to attend', 'Which classes to take next semester', 'Which major to choose', 'Which internship to apply for'], a: 'B', ex: '【答案】B。对话开头 Tom 问 "have you decided what classes to take next semester?"（你决定下学期选什么课了吗？），Lisa 说还没决定，在高等数学和创意写作之间犹豫，对应选项 B。选项 A（上哪所大学）、C（选什么专业）、D（申请什么实习）均与对话内容不符。关键词：classes（课程）、next semester（下学期）。', kw: ['classes', 'next semester'] },
        { q: 'What is Lisa double majoring in?', o: ['Math and physics', 'Computer science and English literature', 'Biology and chemistry', 'History and economics'], a: 'B', ex: '【答案】B。Lisa 明确说 "I am double majoring in computer science and English literature"（我双修计算机科学和英国文学），对应选项 B。选项 A（数学和物理）、C（生物和化学）、D（历史和经济）均与原文不符。关键词：double majoring（双修）、computer science（计算机科学）、English literature（英国文学）。', kw: ['double majoring', 'computer science', 'English literature'] },
        { q: 'Where did Lisa have an internship last summer?', o: ['At a publishing house', 'At a tech company', 'At a research lab', 'At a newspaper'], a: 'B', ex: '【答案】B。Lisa 说 "I actually had an internship at a tech company last summer, and I really enjoyed it"（去年暑假我在一家科技公司实习，我很享受），对应选项 B。选项 A（出版社）、C（研究实验室）、D（报社）均与原文不符。关键词：internship（实习）、tech company（科技公司）。', kw: ['internship', 'tech company'] },
        { q: 'When is Lisa meeting her academic advisor?', o: ['On Monday', 'On Tuesday', 'On Wednesday', 'On Thursday'], a: 'B', ex: '【答案】B。Lisa 说 "I have an appointment with her next Tuesday"（我下周二和她有约），对应选项 B。选项 A（周一）、C（周三）、D（周四）均与原文不符。关键词：appointment（预约）、next Tuesday（下周二）。', kw: ['appointment', 'next Tuesday'] },
      ],
      vocab: [
        { word: 'torn between', phonetic: '/tɔːn bɪˈtwiːn/', pos: 'phrase', meaning: '在…之间犹豫不决', example: 'I am torn between math and creative writing.' },
        { word: 'workshop', phonetic: '/ˈwɜːkʃɒp/', pos: 'n.', meaning: '研讨班；工作坊', example: 'A creative writing workshop.' },
        { word: 'fulfill', phonetic: '/fʊlˈfɪl/', pos: 'v.', meaning: '满足；完成', example: 'Both courses would fulfill requirements.' },
        { word: 'lean toward', phonetic: '/liːn təˈwɔːd/', pos: 'phr.v.', meaning: '倾向于', example: 'If you are leaning toward tech...' },
        { word: 'advisor', phonetic: '/ədˈvaɪzə/', pos: 'n.', meaning: '导师；顾问', example: 'I have an appointment with my academic advisor.' },
        { word: 'weigh', phonetic: '/weɪ/', pos: 'v.', meaning: '权衡；斟酌', example: 'She can help me weigh the options.' },
      ],
      good: [
        { en: 'I am torn between an advanced mathematics course and a creative writing workshop.', cn: '我在高等数学课和创意写作研讨班之间犹豫不决。', analysis: 'be torn between A and B（在A和B之间犹豫不决）是高频表达；torn 是 tear 的过去分词，用被动表示被撕裂/纠结的状态。' },
        { en: 'If you are leaning toward tech, advanced math might be more useful.', cn: '如果你倾向于科技方向，高等数学可能更有用。', analysis: 'lean toward（倾向于）是高频短语；might be more useful 用情态动词+比较级表示委婉建议。' },
      ],
    },
    {
      title: 'Long Conversation 2',
      transcript: `F: David, I heard you are planning a trip to Japan. When are you leaving?

M: Yes, I am. I am flying out next month, on the 15th. I will be there for two weeks.

F: That sounds amazing. Is this your first time visiting Japan?

M: Yes, it is. I have always wanted to go, and I finally saved up enough money and vacation time. I am planning to visit Tokyo, Kyoto, and Osaka.

F: Those are great choices. Have you booked your accommodations yet?

M: I have booked a hotel in Tokyo for the first five nights. For Kyoto and Osaka, I am thinking of staying in traditional ryokans to experience Japanese culture. But I am still researching options.

F: That sounds wonderful. Do you speak any Japanese?

M: I have been studying with an app for about six months. I can have basic conversations now, but I am definitely not fluent. I am a bit nervous about navigating rural areas.

F: I would not worry too much. Most major cities have English signs, and Japanese people are generally very helpful to tourists. Have you tried any Japanese cuisine?

M: I love sushi and ramen, but I have not tried many other dishes. I am planning to be adventurous and try everything.

F: You should try okonomiyaki in Osaka. It is a savory pancake and it is delicious.

M: I will definitely add that to my list. Thanks for the recommendation!`,
      qs: [
        { q: 'When is David flying to Japan?', o: ['Next week', 'Next month on the 15th', 'In two months', 'In three months'], a: 'B', ex: '【答案】B。David 明确说 "I am flying out next month, on the 15th"（我下个月15号飞过去），对应选项 B。选项 A（下周）、C（两个月后）、D（三个月后）均与原文不符。关键词：flying out（出发）、next month（下个月）、on the 15th（15号）。', kw: ['flying out', 'next month', 'on the 15th'] },
        { q: 'How long will David stay in Japan?', o: ['One week', 'Two weeks', 'Three weeks', 'One month'], a: 'B', ex: '【答案】B。David 说 "I will be there for two weeks"（我会在那里待两周），对应选项 B。选项 A（一周）、C（三周）、D（一个月）均与原文不符。关键词：two weeks（两周）。', kw: ['two weeks'] },
        { q: 'Which cities is David planning to visit?', o: ['Tokyo and Kyoto only', 'Tokyo, Kyoto, and Osaka', 'Tokyo, Osaka, and Hokkaido', 'Kyoto, Osaka, and Nagoya'], a: 'B', ex: '【答案】B。David 说 "I am planning to visit Tokyo, Kyoto, and Osaka"（我计划去东京、京都和大阪），对应选项 B。选项 A（只有东京和京都）少了大阪；选项 C（东京、大阪和北海道）用北海道替换了京都；选项 D（京都、大阪和名古屋）用名古屋替换了东京。关键词：Tokyo（东京）、Kyoto（京都）、Osaka（大阪）。', kw: ['Tokyo', 'Kyoto', 'Osaka'] },
        { q: 'How long has David been studying Japanese?', o: ['Three months', 'Six months', 'One year', 'Two years'], a: 'B', ex: '【答案】B。David 说 "I have been studying with an app for about six months"（我用一个APP学了大约六个月），对应选项 B。选项 A（三个月）、C（一年）、D（两年）均与原文不符。现在完成进行时 have been studying 强调从过去持续到现在。关键词：studying（学习）、six months（六个月）。', kw: ['studying', 'six months'] },
      ],
      vocab: [
        { word: 'accommodation', phonetic: '/əˌkɒməˈdeɪʃən/', pos: 'n.', meaning: '住宿', example: 'Have you booked your accommodations yet?' },
        { word: 'ryokan', phonetic: '/ˈrjəʊkæn/', pos: 'n.', meaning: '日式旅馆', example: 'I am thinking of staying in traditional ryokans.' },
        { word: 'fluent', phonetic: '/ˈfluːənt/', pos: 'adj.', meaning: '流利的', example: 'I am definitely not fluent in Japanese.' },
        { word: 'navigate', phonetic: '/ˈnævɪɡeɪt/', pos: 'v.', meaning: '导航；穿行', example: 'I am nervous about navigating rural areas.' },
        { word: 'cuisine', phonetic: '/kwɪˈziːn/', pos: 'n.', meaning: '菜肴；烹饪', example: 'Have you tried any Japanese cuisine?' },
        { word: 'adventurous', phonetic: '/ədˈventʃərəs/', pos: 'adj.', meaning: '大胆尝试的；爱冒险的', example: 'I am planning to be adventurous and try everything.' },
        { word: 'savory', phonetic: '/ˈseɪvəri/', pos: 'adj.', meaning: '咸味的；可口的', example: 'Okonomiyaki is a savory pancake.' },
      ],
      good: [
        { en: 'I have always wanted to go, and I finally saved up enough money and vacation time.', cn: '我一直想去，终于攒够了钱和假期时间。', analysis: 'have always wanted 现在完成时+always表示长期愿望；finally（终于）表示经过努力后达成；save up（攒钱）是高频短语。' },
        { en: 'I have been studying with an app for about six months. I can have basic conversations now, but I am definitely not fluent.', cn: '我用一个APP学了大约六个月了。我现在能进行基本对话，但绝对不算流利。', analysis: 'have been studying 现在完成进行时强调持续性；definitely not 中的 definitely 加强否定语气；fluent（流利的）是语言能力描述的高频词。' },
      ],
    },
    {
      title: 'Long Conversation 1',
      transcript: `M: Dr. Chen, thank you for agreeing to talk with me about the internship program at your hospital.

F: My pleasure, James. I am happy to share what I know. What would you like to know?

M: First, can you tell me about the application process? When does it typically open?

F: Applications open in early October each year and close at the end of November. We receive around 500 applications for only 20 positions, so the competition is quite intense. We look for students with strong academic backgrounds, relevant volunteer experience, and genuine passion for medicine.

M: That is very competitive. What kind of volunteer experience do you consider most valuable?

F: Working directly with patients is ideal. This could be at hospitals, nursing homes, community health clinics, or even crisis hotlines. We want to see that you have spent meaningful time understanding what it means to care for people.

M: I have been volunteering at a community clinic for the past year. Will that count?

F: Absolutely, that is exactly the kind of experience we value. Make sure to get a strong letter of recommendation from your supervisor there.

M: I will do that. What about the interview process?

F: After we review applications, we invite about 60 candidates for interviews in early January. The interview is a half-day process, including a panel interview, a writing exercise, and a tour of the facility. We make our final decisions by the end of February.`,
      qs: [
        { q: 'When do internship applications open?', o: ['In early September', 'In early October', 'In early November', 'In early December'], a: 'B', ex: '【答案】B。Dr. Chen 明确说 "Applications open in early October each year and close at the end of November"（申请每年10月初开放，11月底截止），对应选项 B。选项 A（9月初）太早；选项 C（11月初）是接近截止的时间；选项 D（12月初）已经截止。关键词：Applications open（申请开放）、early October（10月初）。', kw: ['Applications open', 'early October'] },
        { q: 'How many positions are available?', o: ['About 10', 'About 15', 'About 20', 'About 25'], a: 'C', ex: '【答案】C。Dr. Chen 说 "We receive around 500 applications for only 20 positions"（我们收到约500份申请，但只有20个名额），对应选项 C。选项 A（10个）、B（15个）、D（25个）均与原文数字不符。关键词：positions（名额/职位）、only 20（仅20个）。', kw: ['positions', 'only 20'] },
        { q: 'What kind of volunteer experience does Dr. Chen value most?', o: ['Working in labs', 'Working directly with patients', 'Administrative work', 'Research projects'], a: 'B', ex: '【答案】B。Dr. Chen 明确说 "Working directly with patients is ideal"（直接与患者接触的工作是最理想的），对应选项 B。选项 A（实验室工作）、C（行政工作）、D（研究项目）她都没有提到，虽然这些也是常见的志愿工作类型。关键词：directly（直接地）、patients（患者）、ideal（理想的）。', kw: ['directly', 'patients', 'ideal'] },
        { q: 'When are candidates invited for interviews?', o: ['In early December', 'In early January', 'In early February', 'In early March'], a: 'B', ex: '【答案】B。Dr. Chen 说 "we invite about 60 candidates for interviews in early January"（我们在1月初邀请约60名候选人面试），对应选项 B。选项 A（12月初）、C（2月初）、D（3月初）均与原文不符。关键词：invite（邀请）、candidates（候选人）、early January（1月初）。', kw: ['invite', 'candidates', 'early January'] },
      ],
      vocab: [
        { word: 'internship', phonetic: '/ˈɪntɜːnʃɪp/', pos: 'n.', meaning: '实习', example: 'Tell me about the internship program at your hospital.' },
        { word: 'competitive', phonetic: '/kəmˈpetətɪv/', pos: 'adj.', meaning: '竞争激烈的', example: 'The competition is quite intense and competitive.' },
        { word: 'genuine', phonetic: '/ˈdʒenjuɪn/', pos: 'adj.', meaning: '真正的；真诚的', example: 'We look for genuine passion for medicine.' },
        { word: 'recommendation', phonetic: '/ˌrekəmenˈdeɪʃən/', pos: 'n.', meaning: '推荐', example: 'Get a strong letter of recommendation from your supervisor.' },
        { word: 'panel', phonetic: '/ˈpænl/', pos: 'n.', meaning: '小组；评审团', example: 'The interview includes a panel interview.' },
      ],
      good: [
        { en: 'We receive around 500 applications for only 20 positions, so the competition is quite intense.', cn: '我们收到大约500份申请，但只有20个名额，所以竞争非常激烈。', analysis: 'around 500（大约500）用 around 表示约数；for only 20 positions 中的 only 强调名额之少；so 引导结果状语从句。' },
        { en: 'We want to see that you have spent meaningful time understanding what it means to care for people.', cn: '我们想看到你花了有意义的时间去理解关心他人意味着什么。', analysis: 'spend time doing sth.（花时间做某事）是高频句型；what it means to... 是宾语从句，it 是形式主语；care for（关心/照顾）是高频短语。' },
      ],
    },
    {
      title: 'Long Conversation 2',
      transcript: `F: Mike, I noticed you have been going to the gym a lot lately. Have you started a new fitness program?

M: Yes, I have. I signed up for a personal trainer three months ago, and it has completely changed my routine.

F: That is great. What made you decide to start?

M: I had my annual physical in January, and my doctor told me my blood pressure was slightly elevated. She recommended that I start exercising regularly. I knew I needed professional guidance because I had never been athletic.

F: How often do you work out?

M: Three times a week, for about an hour each session. My trainer has me doing a mix of cardio and strength training. On days I do not see her, I try to walk at least 10,000 steps.

F: Have you noticed any changes?

M: Definitely. I have lost about 8 pounds, but more importantly, I have so much more energy. I sleep better at night and I am more focused at work. My recent blood pressure reading was completely normal.

F: That is really inspiring. I have been thinking about getting a trainer too. Can you recommend yours?

M: Her name is Anna, and she is excellent. I can give you her contact information if you want.

F: That would be wonderful. Thanks, Mike!`,
      qs: [
        { q: 'Why did Mike decide to start exercising?', o: ['To lose weight', 'His blood pressure was elevated', 'For a marathon', 'His friend recommended it'], a: 'B', ex: '【答案】B。Mike 说 "my doctor told me my blood pressure was slightly elevated. She recommended that I start exercising regularly"（医生告诉我血压偏高，建议我开始规律运动），对应选项 B。选项 A（减肥）虽然是运动的结果，但不是开始的初衷；选项 C（马拉松）和 D（朋友推荐）原文未提及。关键词：blood pressure（血压）、elevated（偏高的）、recommended（建议）。', kw: ['blood pressure', 'elevated', 'recommended'] },
        { q: 'How often does Mike work out with his trainer?', o: ['Once a week', 'Twice a week', 'Three times a week', 'Five times a week'], a: 'C', ex: '【答案】C。Mike 说 "Three times a week, for about an hour each session"（每周三次，每次大约一小时），对应选项 C。选项 A（每周一次）、B（每周两次）、D（每周五次）均与原文不符。关键词：Three times a week（每周三次）、each session（每次）。', kw: ['Three times a week', 'each session'] },
        { q: 'How much weight has Mike lost?', o: ['About 5 pounds', 'About 8 pounds', 'About 12 pounds', 'About 15 pounds'], a: 'B', ex: '【答案】B。Mike 说 "I have lost about 8 pounds"（我减了大约8磅），对应选项 B。选项 A（5磅）、C（12磅）、D（15磅）均与原文数字不符。关键词：lost（减掉）、about 8 pounds（约8磅）。', kw: ['lost', 'about 8 pounds'] },
        { q: 'What is the name of Mike\'s trainer?', o: ['Anna', 'Maria', 'Sarah', 'Lisa'], a: 'A', ex: '【答案】A。Mike 说 "Her name is Anna, and she is excellent"（她叫Anna，非常棒），对应选项 A。选项 B（Maria）、C（Sarah）、D（Lisa）均与原文不符。关键词：name（名字）、Anna。', kw: ['name', 'Anna'] },
      ],
      vocab: [
        { word: 'fitness', phonetic: '/ˈfɪtnəs/', pos: 'n.', meaning: '健身；体能', example: 'Have you started a new fitness program?' },
        { word: 'elevated', phonetic: '/ˈelɪveɪtɪd/', pos: 'adj.', meaning: '偏高的；升高的', example: 'My blood pressure was slightly elevated.' },
        { word: 'athletic', phonetic: '/æθˈletɪk/', pos: 'adj.', meaning: '运动型的；健壮的', example: 'I had never been athletic.' },
        { word: 'cardio', phonetic: '/ˈkɑːdiəʊ/', pos: 'n.', meaning: '有氧运动', example: 'A mix of cardio and strength training.' },
        { word: 'inspiring', phonetic: '/ɪnˈspaɪərɪŋ/', pos: 'adj.', meaning: '令人鼓舞的', example: 'That is really inspiring.' },
      ],
      good: [
        { en: 'I had my annual physical in January, and my doctor told me my blood pressure was slightly elevated.', cn: '一月份我做年度体检时，医生告诉我血压有点偏高。', analysis: 'annual physical（年度体检）是美式英语常用搭配；slightly elevated 中的 slightly 表示程度轻微，是委婉表达。' },
        { en: 'I have lost about 8 pounds, but more importantly, I have so much more energy.', cn: '我减了大约8磅，但更重要的是，我精力充沛多了。', analysis: 'but more importantly（但更重要的是）用于强调更重要的方面；so much more energy 中的 so much 加强比较级。' },
      ],
    },
  ],
  passages: [
    {
      title: 'Passage 1',
      transcript: `Today I would like to talk about the importance of sleep for our physical and mental health. Many people underestimate the role that sleep plays in our daily lives. Research shows that adults need between seven and nine hours of sleep each night to function optimally. However, surveys indicate that nearly one-third of adults regularly get less than seven hours.

Lack of sleep has been linked to numerous health problems, including obesity, heart disease, and weakened immune function. It also affects our cognitive abilities. Studies have shown that sleep-deprived individuals perform worse on memory tests and have slower reaction times than well-rested individuals.

To improve sleep quality, experts recommend establishing a consistent sleep schedule, avoiding caffeine in the afternoon, and creating a comfortable sleep environment. It is also important to limit screen time before bed, as the blue light emitted by phones and computers can interfere with the production of melatonin, the hormone that regulates sleep.

In conclusion, prioritizing sleep is one of the best things you can do for your overall health. If you are having trouble sleeping, consider consulting a healthcare professional.`,
      qs: [
        { q: 'How many hours of sleep do adults need each night?', o: ['5-7 hours', '7-9 hours', '8-10 hours', '6-8 hours'], a: 'B', ex: '【答案】B。原文 "adults need between seven and nine hours of sleep each night" 明确指出成年人每晚需要7到9小时的睡眠，对应选项 B。选项 A（5-7小时）低于推荐值；选项 C（8-10小时）上限偏高；选项 D（6-8小时）下限偏低。关键词：between seven and nine hours（7到9小时之间）。', kw: ['seven and nine hours'] },
        { q: 'What percentage of adults regularly get less than seven hours of sleep?', o: ['About one-fifth', 'About one-fourth', 'About one-third', 'About one-half'], a: 'C', ex: '【答案】C。原文 "nearly one-third of adults regularly get less than seven hours" 明确指出近三分之一的成年人经常睡眠不足7小时，对应选项 C。选项 A（五分之一）、B（四分之一）、D（二分之一）均与原文比例不符。关键词：nearly one-third（近三分之一）、regularly（经常地）。', kw: ['one-third', 'regularly'] },
        { q: 'What can interfere with the production of melatonin?', o: ['Reading books', 'Blue light from screens', 'Exercise', 'Hot showers'], a: 'B', ex: '【答案】B。原文 "the blue light emitted by phones and computers can interfere with the production of melatonin" 明确指出手机和电脑发出的蓝光会干扰褪黑素的产生，对应选项 B。选项 A（看书）、C（运动）、D（热水澡）原文均未提及。关键词：blue light（蓝光）、interfere with（干扰）、melatonin（褪黑素）。', kw: ['blue light', 'interfere with', 'melatonin'] },
        { q: 'What does the speaker recommend for improving sleep?', o: ['Taking sleeping pills', 'Drinking coffee', 'Establishing a consistent sleep schedule', 'Exercising before bed'], a: 'C', ex: '【答案】C。原文 "experts recommend establishing a consistent sleep schedule" 明确推荐建立规律的作息时间，对应选项 C。选项 A（吃安眠药）原文未推荐；选项 B（喝咖啡）原文反而建议避免咖啡因；选项 D（睡前运动）原文未提及。关键词：establishing（建立）、consistent sleep schedule（规律的作息时间）。', kw: ['establishing', 'consistent sleep schedule'] },
      ],
      vocab: [
        { word: 'underestimate', phonetic: '/ˌʌndərˈestɪmeɪt/', pos: 'v.', meaning: '低估', example: 'Many people underestimate the role of sleep.' },
        { word: 'optimally', phonetic: '/ˈɒptɪməli/', pos: 'adv.', meaning: '最佳地；最优地', example: 'Adults need 7-9 hours to function optimally.' },
        { word: 'cognitive', phonetic: '/ˈkɒɡnɪtɪv/', pos: 'adj.', meaning: '认知的', example: 'Lack of sleep affects cognitive abilities.' },
        { word: 'deprive', phonetic: '/dɪˈpraɪv/', pos: 'v.', meaning: '剥夺', example: 'Sleep-deprived individuals perform worse.' },
        { word: 'interfere with', phonetic: '/ˌɪntəˈfɪə wɪð/', pos: 'phr.v.', meaning: '干扰', example: 'Blue light can interfere with melatonin production.' },
        { word: 'prioritize', phonetic: '/praɪˈɒrətaɪz/', pos: 'v.', meaning: '优先考虑', example: 'Prioritizing sleep is one of the best things you can do.' },
      ],
      good: [
        { en: 'Research shows that adults need between seven and nine hours of sleep each night to function optimally.', cn: '研究表明，成年人每晚需要7到9小时的睡眠才能达到最佳状态。', analysis: 'to function optimally 是不定式作目的状语；optimally（最佳地）是高级副词。' },
        { en: 'It is also important to limit screen time before bed, as the blue light emitted by phones and computers can interfere with the production of melatonin.', cn: '睡前限制看屏幕的时间也很重要，因为手机和电脑发出的蓝光会干扰褪黑素的分泌。', analysis: 'It is important to... 中 It 是形式主语，真正的主语是 to limit...；as 引导原因状语从句；emitted by... 是过去分词作后置定语修饰 blue light。' },
      ],
    },
    {
      title: 'Passage 1',
      transcript: `The concept of emotional intelligence has gained significant attention in recent years. First introduced by psychologist Daniel Goleman in 1995, emotional intelligence refers to the ability to recognize, understand, and manage our own emotions, as well as the emotions of others. Research has shown that emotional intelligence can be more important than IQ in determining success in life and work.

Emotional intelligence consists of five key components. The first is self-awareness, the ability to recognize your own emotions and their effect on your behavior. The second is self-regulation, the ability to control impulsive feelings and behaviors. The third is motivation, which includes being driven to achieve for internal reasons rather than external rewards. The fourth is empathy, the ability to understand the emotions of others. Finally, social skills involve managing relationships and building networks.

Unlike IQ, which is largely fixed from birth, emotional intelligence can be developed and improved throughout life. Techniques such as mindfulness meditation, journaling, and seeking feedback from others can all help enhance emotional intelligence. Many companies now offer emotional intelligence training as part of their leadership development programs.

In conclusion, developing emotional intelligence is a lifelong journey that can significantly improve both personal and professional relationships.`,
      qs: [
        { q: 'When was the concept of emotional intelligence first introduced by Daniel Goleman?', o: ['In 1985', 'In 1990', 'In 1995', 'In 2000'], a: 'C', ex: '【答案】C。原文 "First introduced by psychologist Daniel Goleman in 1995" 明确指出情商概念由 Daniel Goleman 于1995年首次提出，对应选项 C。选项 A（1985年）、B（1990年）、D（2000年）均与原文年份不符。关键词：introduced（提出）、in 1995（1995年）。', kw: ['introduced', 'in 1995'] },
        { q: 'How many key components does emotional intelligence consist of?', o: ['Three', 'Four', 'Five', 'Six'], a: 'C', ex: '【答案】C。原文 "Emotional intelligence consists of five key components" 明确指出情商由五个核心要素组成，对应选项 C。选项 A（三个）、B（四个）、D（六个）均与原文不符。关键词：consists of（由…组成）、five key components（五个核心要素）。', kw: ['consists of', 'five key components'] },
        { q: 'Which of the following is NOT a component of emotional intelligence?', o: ['Self-awareness', 'Self-regulation', 'Logical reasoning', 'Empathy'], a: 'C', ex: '【答案】C。原文列举了五个要素：self-awareness（自我意识）、self-regulation（自我调节）、motivation（动机）、empathy（同理心）、social skills（社交技能），选项 C（逻辑推理）不在其中，故选 C。选项 A、B、D 都是原文提到的要素。关键词：components（要素）、NOT（不是）。', kw: ['components', 'NOT'] },
        { q: 'What technique is mentioned as a way to enhance emotional intelligence?', o: ['Memory training', 'Mindfulness meditation', 'Speed reading', 'Public speaking'], a: 'B', ex: '【答案】B。原文 "Techniques such as mindfulness meditation, journaling, and seeking feedback from others can all help enhance emotional intelligence" 明确提到正念冥想（mindfulness meditation）可以提升情商，对应选项 B。选项 A（记忆训练）、C（速读）、D（演讲）原文均未提及。关键词：mindfulness meditation（正念冥想）、enhance（提升）。', kw: ['mindfulness meditation', 'enhance'] },
      ],
      vocab: [
        { word: 'emotional intelligence', phonetic: '/ɪˈməʊʃənl ɪnˈtelɪdʒəns/', pos: 'n.', meaning: '情商', example: 'Emotional intelligence can be more important than IQ.' },
        { word: 'self-awareness', phonetic: '/self əˈweənəs/', pos: 'n.', meaning: '自我意识', example: 'Self-awareness is the ability to recognize your own emotions.' },
        { word: 'self-regulation', phonetic: '/self ˌreɡjuˈleɪʃən/', pos: 'n.', meaning: '自我调节', example: 'Self-regulation is the ability to control impulsive feelings.' },
        { word: 'empathy', phonetic: '/ˈempəθi/', pos: 'n.', meaning: '同理心；共情', example: 'Empathy is the ability to understand others\' emotions.' },
        { word: 'mindfulness', phonetic: '/ˈmaɪndflnəs/', pos: 'n.', meaning: '正念', example: 'Mindfulness meditation can enhance emotional intelligence.' },
      ],
      good: [
        { en: 'Unlike IQ, which is largely fixed from birth, emotional intelligence can be developed and improved throughout life.', cn: '与智商不同——智商很大程度上是天生固定的——情商可以在一生中不断发展和提升。', analysis: 'Unlike IQ... 介词短语作比较状语；which is largely fixed from birth 是非限制性定语从句修饰 IQ；throughout life（一生中）表示持续时间。' },
        { en: 'Developing emotional intelligence is a lifelong journey that can significantly improve both personal and professional relationships.', cn: '培养情商是一段终身旅程，能显著改善个人和职业关系。', analysis: '动名词短语 Developing emotional intelligence 作主语；that can significantly improve... 是定语从句修饰 journey；both...and... 连接两个并列形容词。' },
      ],
    },
    {
      title: 'Passage 1',
      transcript: `The sharing economy has transformed the way people consume goods and services over the past decade. Companies like Uber, Airbnb, and TaskRabbit have created platforms that allow individuals to share their underutilized assets, from cars and homes to skills and time. By 2025, the global sharing economy is projected to reach 335 billion dollars in value.

Several factors have contributed to the rise of the sharing economy. The widespread adoption of smartphones has made it easier than ever to connect buyers and sellers in real time. Additionally, the 2008 financial crisis led many people to seek alternative sources of income, while also making consumers more price-sensitive. Environmental concerns have also played a role, as sharing goods reduces overall consumption and waste.

However, the sharing economy has faced significant challenges and criticisms. Traditional industries, such as taxi companies and hotels, have protested what they see as unfair competition from unregulated platforms. Workers in the gig economy often lack benefits and job security. Governments around the world are still grappling with how to regulate these new business models while protecting both consumers and workers.

Looking ahead, experts predict that the sharing economy will continue to evolve, with greater regulation and integration with traditional industries.`,
      qs: [
        { q: 'What is the projected value of the global sharing economy by 2025?', o: ['About 215 billion dollars', 'About 285 billion dollars', 'About 335 billion dollars', 'About 415 billion dollars'], a: 'C', ex: '【答案】C。原文 "the global sharing economy is projected to reach 335 billion dollars in value" 明确指出到2025年全球共享经济预计将达到3350亿美元，对应选项 C。选项 A（2150亿）、B（2850亿）、D（4150亿）均与原文数字不符。关键词：projected（预计）、reach（达到）、335 billion（3350亿）。', kw: ['projected', '335 billion'] },
        { q: 'What event led many people to seek alternative sources of income?', o: ['The dot-com crash', 'The 2008 financial crisis', 'The COVID-19 pandemic', 'The housing bubble'], a: 'B', ex: '【答案】B。原文 "the 2008 financial crisis led many people to seek alternative sources of income" 明确指出2008年金融危机促使人们寻找替代收入来源，对应选项 B。选项 A（互联网泡沫）、C（新冠疫情）、D（房地产泡沫）均与原文不符。关键词：financial crisis（金融危机）、led to（导致）。', kw: ['financial crisis', 'led to'] },
        { q: 'What is one criticism of the sharing economy mentioned?', o: ['It is too expensive', 'Workers lack benefits and job security', 'It harms the environment', 'It is unsafe'], a: 'B', ex: '【答案】B。原文 "Workers in the gig economy often lack benefits and job security" 明确指出零工经济中的工作者往往缺乏福利和职业保障，对应选项 B。选项 A（太贵）原文未提及；选项 C（损害环境）原文反而说共享减少了消费和浪费；选项 D（不安全）原文未提及。关键词：lack（缺乏）、benefits（福利）、job security（职业保障）。', kw: ['lack', 'benefits', 'job security'] },
        { q: 'What do experts predict for the future of the sharing economy?', o: ['It will decline', 'It will be banned', 'It will face greater regulation', 'It will replace all traditional industries'], a: 'C', ex: '【答案】C。原文末句 "experts predict that the sharing economy will continue to evolve, with greater regulation and integration with traditional industries" 明确指出专家预测共享经济将继续发展，并面临更严格的监管，对应选项 C。选项 A（会衰退）与原文相反；选项 B（会被禁止）原文未提及；选项 D（取代所有传统行业）过于绝对化。关键词：greater regulation（更严格的监管）、evolve（发展）。', kw: ['greater regulation', 'evolve'] },
      ],
      vocab: [
        { word: 'underutilized', phonetic: '/ˌʌndərˈjuːtəlaɪzd/', pos: 'adj.', meaning: '未充分利用的', example: 'Individuals share their underutilized assets.' },
        { word: 'projected', phonetic: '/prəˈdʒektɪd/', pos: 'adj.', meaning: '预计的； projected', example: 'The economy is projected to reach 335 billion.' },
        { word: 'price-sensitive', phonetic: '/praɪs ˈsensətɪv/', pos: 'adj.', meaning: '对价格敏感的', example: 'Consumers became more price-sensitive.' },
        { word: 'unregulated', phonetic: '/ʌnˈreɡjuleɪtɪd/', pos: 'adj.', meaning: '不受监管的', example: 'Unregulated platforms create unfair competition.' },
        { word: 'grapple with', phonetic: '/ˈɡræpl wɪð/', pos: 'phr.v.', meaning: '努力应对； grappling', example: 'Governments are grappling with how to regulate these models.' },
      ],
      good: [
        { en: 'Companies like Uber, Airbnb, and TaskRabbit have created platforms that allow individuals to share their underutilized assets, from cars and homes to skills and time.', cn: '像Uber、Airbnb和TaskRabbit这样的公司创建了平台，让个人可以分享未充分利用的资产，从汽车和房屋到技能和时间。', analysis: 'that allow... 是定语从句修饰 platforms；allow sb to do sth（允许某人做某事）；from...to... 表示范围。' },
        { en: 'Governments around the world are still grappling with how to regulate these new business models while protecting both consumers and workers.', cn: '世界各国政府仍在努力应对如何监管这些新商业模式，同时保护消费者和工作者。', analysis: 'grapple with how to... 表示努力解决某问题；while protecting... 是 while 引导的状语，表示同时进行；both...and... 连接两个并列名词。' },
      ],
    },
    {
      title: 'Passage 1',
      transcript: `Music has been an integral part of human culture for thousands of years. Archaeological evidence suggests that the oldest known musical instruments, made from bone flutes, date back over 40,000 years. Today, music is ubiquitous, present in every culture around the world, and researchers are discovering that it has profound effects on the human brain.

Studies have shown that listening to music can reduce stress, lower blood pressure, and even boost the immune system. Music therapy is now used in hospitals to help patients cope with pain, anxiety, and depression. For patients with conditions such as dementia and Parkinson\'s disease, music can trigger memories and improve motor function in ways that other therapies cannot.

The benefits extend beyond just listening. Learning to play a musical instrument has been shown to enhance cognitive abilities, particularly in children. Children who receive musical training tend to perform better in language, mathematics, and spatial reasoning. The discipline required to master an instrument also helps develop important life skills such as patience, persistence, and time management.

In recent years, streaming services have made music more accessible than ever, allowing people to discover and enjoy music from cultures around the world. As one researcher noted, music is a universal language that transcends barriers and connects humanity.`,
      qs: [
        { q: 'How old are the oldest known musical instruments?', o: ['About 20,000 years', 'About 30,000 years', 'About 40,000 years', 'About 50,000 years'], a: 'C', ex: '【答案】C。原文 "the oldest known musical instruments, made from bone flutes, date back over 40,000 years" 明确指出最古老的已知乐器可以追溯到4万多年前，对应选项 C。选项 A（2万年）、B（3万年）、D（5万年）均与原文不符。关键词：oldest（最古老的）、date back（追溯到）、40,000 years（4万年）。', kw: ['oldest', 'date back', '40,000 years'] },
        { q: 'What is music therapy used for in hospitals?', o: ['Surgical anesthesia', 'Helping patients cope with pain and anxiety', 'Curing infections', 'Treating broken bones'], a: 'B', ex: '【答案】B。原文 "Music therapy is now used in hospitals to help patients cope with pain, anxiety, and depression" 明确指出音乐疗法在医院用于帮助患者应对疼痛、焦虑和抑郁，对应选项 B。选项 A（手术麻醉）、C（治愈感染）、D（治疗骨折）均与原文不符。关键词：cope with（应对）、pain（疼痛）、anxiety（焦虑）。', kw: ['cope with', 'pain', 'anxiety'] },
        { q: 'What benefit do children get from learning a musical instrument?', o: ['Better physical fitness', 'Enhanced cognitive abilities', 'Improved eyesight', 'Faster growth'], a: 'B', ex: '【答案】B。原文 "Learning to play a musical instrument has been shown to enhance cognitive abilities, particularly in children" 明确指出学习乐器可以提升认知能力，尤其对儿童而言，对应选项 B。选项 A（更好的体能）、C（改善视力）、D（更快生长）原文均未提及。关键词：enhance（提升）、cognitive abilities（认知能力）。', kw: ['enhance', 'cognitive abilities'] },
        { q: 'What has made music more accessible in recent years?', o: ['Radio', 'Television', 'Streaming services', 'CDs'], a: 'C', ex: '【答案】C。原文 "streaming services have made music more accessible than ever" 明确指出流媒体服务使音乐比以往更容易获取，对应选项 C。选项 A（收音机）、B（电视）、D（CD）虽然也能传播音乐，但原文说的是 streaming services（流媒体服务）。关键词：streaming services（流媒体服务）、accessible（易获取的）。', kw: ['streaming services', 'accessible'] },
      ],
      vocab: [
        { word: 'integral', phonetic: '/ˈɪntɪɡrəl/', pos: 'adj.', meaning: '不可或缺的', example: 'Music has been an integral part of human culture.' },
        { word: 'ubiquitous', phonetic: '/juːˈbɪkwɪtəs/', pos: 'adj.', meaning: '无处不在的', example: 'Today, music is ubiquitous.' },
        { word: 'profound', phonetic: '/prəˈfaʊnd/', pos: 'adj.', meaning: '深远的', example: 'Music has profound effects on the brain.' },
        { word: 'trigger', phonetic: '/ˈtrɪɡə/', pos: 'v.', meaning: '触发', example: 'Music can trigger memories.' },
        { word: 'transcend', phonetic: '/trænˈsend/', pos: 'v.', meaning: '超越', example: 'Music transcends barriers and connects humanity.' },
      ],
      good: [
        { en: 'Archaeological evidence suggests that the oldest known musical instruments, made from bone flutes, date back over 40,000 years.', cn: '考古证据表明，已知最古老的乐器——由骨笛制成——可以追溯到4万多年前。', analysis: 'made from bone flutes 是过去分词短语作后置定语修饰 instruments；date back（追溯到）是高频短语；over 40,000 years 中的 over 表示"超过"。' },
        { en: 'As one researcher noted, music is a universal language that transcends barriers and connects humanity.', cn: '正如一位研究者所指出的，音乐是一种超越障碍、连接人类的通用语言。', analysis: 'As one researcher noted 中的 As 是关系代词，引导非限制性定语从句，指代后面的内容；that transcends barriers... 是定语从句修饰 language。' },
      ],
    },
  ],
}

// ============================================================
// 阅读理解库 —— 含好词好句 + 详细解析
// ============================================================
const readingBank = [
  {
    title: 'Passage One: The Rise of Remote Work',
    passage: `The COVID-19 pandemic has fundamentally transformed the way we work. What began as a temporary measure to slow the spread of the virus has evolved into a permanent shift for many organizations. Remote work, once considered a perk offered by progressive companies, has become the new normal for millions of employees worldwide.

A recent survey by Pew Research Center found that 71% of remote workers say it has had a positive impact on their work-life balance. Employees report saving time on commutes, having more flexibility in their schedules, and experiencing less stress. However, remote work is not without its challenges. Many workers struggle with feelings of isolation, difficulty separating work from personal life, and missing the spontaneous collaborations that happen in physical offices.

Companies are also grappling with the implications of this shift. Some, like Twitter and Shopify, have embraced remote work as a permanent option. Others, such as Google and Amazon, have adopted hybrid models that combine in-office and remote days. The commercial real estate market has felt the impact, with vacancy rates rising in major cities as companies downsize their office spaces.

The long-term effects of this transformation remain to be seen. Experts predict that the most successful companies will be those that find the right balance between flexibility and collaboration. As one workplace strategist noted, "The office of the future is not a place, but a platform for connection and creativity."`,
    qs: [
      { q: 'According to the passage, what has the COVID-19 pandemic done to the way we work?', o: ['It temporarily slowed work', 'It has fundamentally transformed work', 'It had no lasting impact', 'It only affected tech companies'], a: 'B', ex: '【答案】B。原文首句 "The COVID-19 pandemic has fundamentally transformed the way we work" 直接指出疫情从根本上改变了我们的工作方式，fundamentally transformed 对应选项 B。选项 A（暂时放缓）与原文 has evolved into a permanent shift（已演变为永久性转变）矛盾；选项 C（无持久影响）与原文相反；选项 D（仅影响科技公司）原文未限定行业。关键词：fundamentally（根本上）、transformed（改变）。', kw: ['fundamentally', 'transformed'] },
      { q: 'What percentage of remote workers report a positive impact on work-life balance?', o: ['51%', '61%', '71%', '81%'], a: 'C', ex: '【答案】C。原文 "71% of remote workers say it has had a positive impact on their work-life balance" 明确给出数字71%，对应选项 C。选项 A（51%）、B（61%）、D（81%）均与原文数字不符，属于数字干扰项。关键词：positive impact（积极影响）、work-life balance（工作与生活平衡）。', kw: ['71%', 'positive impact', 'work-life balance'] },
      { q: 'Which of the following is NOT mentioned as a challenge of remote work?', o: ['Feelings of isolation', 'Difficulty separating work from personal life', 'Lower salaries', 'Missing spontaneous collaborations'], a: 'C', ex: '【答案】C。原文提到的远程工作挑战包括：feelings of isolation（孤独感）、difficulty separating work from personal life（难以区分工作与个人生活）、missing spontaneous collaborations（缺少自发性协作）。选项 C（薪资降低）原文未提及，故选 C。这是一道 NOT 题型，需要找出未提及的内容。关键词：NOT mentioned（未提及）、challenge（挑战）。', kw: ['NOT mentioned', 'challenge'] },
      { q: 'How have Google and Amazon responded to remote work?', o: ['Fully remote', 'Fully in-office', 'Hybrid models', 'Outsourced work'], a: 'C', ex: '【答案】C。原文 "Others, such as Google and Amazon, have adopted hybrid models that combine in-office and remote days" 明确指出 Google 和 Amazon 采用了混合模式（hybrid models），即结合办公室和远程工作，对应选项 C。选项 A（完全远程）是 Twitter 和 Shopify 的做法；选项 B（完全在办公室）和 D（外包）均与原文不符。关键词：hybrid models（混合模式）、combine（结合）。', kw: ['hybrid models', 'combine'] },
      { q: 'What does the workplace strategist mean by "the office of the future is not a place"?', o: ['Offices will disappear', 'Work will be location-independent and focused on connection', 'Companies will not need offices', 'Work will happen only online'], a: 'B', ex: '【答案】B。引用句完整版是 "The office of the future is not a place, but a platform for connection and creativity"（未来的办公室不是一个地点，而是连接和创造力的平台），意思是工作将不再依赖具体地点，而是侧重于连接和创造力，对应选项 B。选项 A（办公室会消失）过于绝对；选项 C（公司不需要办公室）曲解原意；选项 D（只在线工作）过于片面。关键词：not a place（不是地点）、platform for connection（连接的平台）。', kw: ['not a place', 'platform for connection'] },
    ],
    vocab: [
      { word: 'fundamentally', phonetic: '/ˌfʌndəˈmentəli/', pos: 'adv.', meaning: '从根本上地', example: 'The pandemic has fundamentally transformed work.' },
      { word: 'perk', phonetic: '/pɜːk/', pos: 'n.', meaning: '福利；额外待遇', example: 'Remote work was once a perk of progressive companies.' },
      { word: 'progressive', phonetic: '/prəˈɡresɪv/', pos: 'adj.', meaning: '进步的；前卫的', example: 'Progressive companies offered remote work.' },
      { word: 'grapple with', phonetic: '/ˈɡræpl wɪð/', pos: 'phr.v.', meaning: '努力应对', example: 'Companies are grappling with the implications.' },
      { word: 'hybrid', phonetic: '/ˈhaɪbrɪd/', pos: 'adj.', meaning: '混合的', example: 'Companies adopted hybrid models.' },
      { word: 'vacancy', phonetic: '/ˈveɪkənsi/', pos: 'n.', meaning: '空置', example: 'Vacancy rates are rising in major cities.' },
    ],
    good: [
      { en: 'What began as a temporary measure to slow the spread of the virus has evolved into a permanent shift for many organizations.', cn: '最初作为减缓病毒传播的临时措施，已经演变为许多组织的永久性转变。', analysis: 'What 引导主语从句，what 在从句中作主语；begin as...（以…开始）与 evolve into...（演变为…）形成对比；temporary（临时的）与 permanent（永久的）形成反义对比。' },
      { en: 'The office of the future is not a place, but a platform for connection and creativity.', cn: '未来的办公室不是一个地点，而是连接和创造力的平台。', analysis: 'not...but...（不是…而是…）是高频并列结构，强调后者；a platform for... 中的 for 表示用途。' },
    ],
  },
  {
    title: 'Passage Two: Climate Change and Coral Reefs',
    passage: `Coral reefs are among the most diverse and valuable ecosystems on Earth. Often called "the rainforests of the sea," they cover less than 1% of the ocean floor but support approximately 25% of all marine species. Beyond their ecological importance, coral reefs provide economic benefits worth an estimated $375 billion annually through tourism, fisheries, and coastal protection.

However, these vital ecosystems are under severe threat from climate change. When ocean temperatures rise, corals experience bleaching—a stress response where they expel the symbiotic algae that give them their color and nutrients. Without these algae, corals turn white and can die if conditions do not improve. The Great Barrier Reef, the world's largest coral reef system, has lost more than 50% of its coral cover since 1985.

Ocean acidification, another consequence of increased carbon dioxide levels, further threatens coral reefs. As the ocean absorbs CO2 from the atmosphere, it becomes more acidic, making it harder for corals to build their calcium carbonate skeletons. Scientists estimate that by 2050, only 15% of the world's coral reefs may remain if current trends continue.

Conservation efforts are underway, including the establishment of marine protected areas, development of heat-resistant coral species through selective breeding, and restoration projects that grow and transplant corals. However, experts emphasize that these efforts will be insufficient without urgent action to reduce greenhouse gas emissions. As one marine biologist stated, "We cannot save coral reefs without addressing the root cause of their decline."`,
    qs: [
      { q: 'What percentage of marine species do coral reefs support?', o: ['About 10%', 'About 15%', 'About 25%', 'About 50%'], a: 'C', ex: '【答案】C。原文 "they cover less than 1% of the ocean floor but support approximately 25% of all marine species" 明确指出珊瑚礁支撑了约25%的海洋物种，对应选项 C。选项 A（10%）、B（15%）、D（50%）均与原文不符。注意原文用 approximately（大约）修饰25%。关键词：support（支撑）、approximately 25%（约25%）、marine species（海洋物种）。', kw: ['support', 'approximately 25%', 'marine species'] },
      { q: 'What is coral bleaching?', o: ['A disease that kills coral', 'A stress response where corals expel symbiotic algae', 'A natural color change', 'A type of coral reproduction'], a: 'B', ex: '【答案】B。原文 "corals experience bleaching—a stress response where they expel the symbiotic algae that give them their color and nutrients" 用破折号解释了珊瑚白化是一种应激反应，珊瑚排出提供颜色和营养的共生藻类，对应选项 B。选项 A（杀死珊瑚的疾病）白化本身不是疾病；选项 C（自然变色）它不是正常现象而是应激反应；选项 D（珊瑚繁殖方式）完全错误。关键词：stress response（应激反应）、expel（排出）、symbiotic algae（共生藻类）。', kw: ['stress response', 'expel', 'symbiotic algae'] },
      { q: 'How much coral cover has the Great Barrier Reef lost since 1985?', o: ['More than 30%', 'More than 40%', 'More than 50%', 'More than 70%'], a: 'C', ex: '【答案】C。原文 "The Great Barrier Reef... has lost more than 50% of its coral cover since 1985" 明确指出大堡礁自1985年以来已失去超过50%的珊瑚覆盖，对应选项 C。选项 A（30%）、B（40%）、D（70%）均与原文数字不符。关键词：lost（失去）、more than 50%（超过50%）、coral cover（珊瑚覆盖）。', kw: ['lost', 'more than 50%', 'coral cover'] },
      { q: 'What does ocean acidification make harder for corals?', o: ['Reproducing', 'Building calcium carbonate skeletons', 'Finding food', 'Expelling algae'], a: 'B', ex: '【答案】B。原文 "making it harder for corals to build their calcium carbonate skeletons" 明确指出海洋酸化使珊瑚更难构建碳酸钙骨骼，对应选项 B。选项 A（繁殖）、C（觅食）、D（排出藻类）均与酸化的影响无关。关键词：making it harder（使更困难）、calcium carbonate skeletons（碳酸钙骨骼）。', kw: ['making it harder', 'calcium carbonate skeletons'] },
      { q: 'What do experts emphasize as essential to saving coral reefs?', o: ['More marine parks', 'Selective breeding alone', 'Reducing greenhouse gas emissions', 'Transplanting more corals'], a: 'C', ex: '【答案】C。原文 "experts emphasize that these efforts will be insufficient without urgent action to reduce greenhouse gas emissions" 明确指出专家强调必须紧急减少温室气体排放才能拯救珊瑚礁，对应选项 C。选项 A（更多海洋公园）只是保护措施之一，不够；选项 B（仅靠选择性育种）原文说不够；选项 D（移植更多珊瑚）同样不够。关键词：insufficient（不够的）、urgent action（紧急行动）、greenhouse gas emissions（温室气体排放）。', kw: ['insufficient', 'urgent action', 'greenhouse gas emissions'] },
    ],
    vocab: [
      { word: 'ecosystem', phonetic: '/ˈiːkəʊsɪstəm/', pos: 'n.', meaning: '生态系统', example: 'Coral reefs are valuable ecosystems.' },
      { word: 'symbiotic', phonetic: '/ˌsɪmbiˈɒtɪk/', pos: 'adj.', meaning: '共生的', example: 'Corals expel symbiotic algae.' },
      { word: 'acidification', phonetic: '/əˌsɪdɪfɪˈkeɪʃən/', pos: 'n.', meaning: '酸化', example: 'Ocean acidification threatens coral reefs.' },
      { word: 'conservation', phonetic: '/ˌkɒnsəˈveɪʃən/', pos: 'n.', meaning: '保护', example: 'Conservation efforts are underway.' },
      { word: 'insufficient', phonetic: '/ˌɪnsəˈfɪʃənt/', pos: 'adj.', meaning: '不够的', example: 'These efforts will be insufficient.' },
    ],
    good: [
      { en: 'Often called "the rainforests of the sea," they cover less than 1% of the ocean floor but support approximately 25% of all marine species.', cn: '它们常被称为"海洋雨林"，覆盖不到1%的海底，却支撑了约25%的海洋物种。', analysis: '过去分词短语 Often called... 作状语；less than 1% 与 approximately 25% 形成鲜明对比，用 but 连接突出矛盾；support 此处意为"支撑/养育"。' },
      { en: 'We cannot save coral reefs without addressing the root cause of their decline.', cn: '不解决珊瑚礁衰退的根本原因，我们就无法拯救它们。', analysis: 'cannot...without...（不能…就不能…）是双重否定表强调；addressing the root cause（解决根本原因）中 addressing 意为"处理/应对"；of their decline 修饰 root cause。' },
    ],
  },
  {
    title: 'Passage One: The Psychology of Procrastination',
    passage: `Procrastination is a universal human experience that affects up to 20% of adults chronically, with even higher rates among college students. Despite its prevalence, research has shown that procrastination is rarely a matter of laziness or poor time management. Instead, it is increasingly understood as a complex psychological phenomenon rooted in emotion regulation.

Dr. Fuschia Sirois, a leading researcher on procrastination, explains that people procrastinate not because they cannot manage their time, but because they cannot manage their emotions. When faced with a task that triggers negative emotions such as anxiety, boredom, or self-doubt, the brain seeks immediate relief by turning to more pleasant activities. This provides short-term comfort but creates long-term consequences, including lower performance, increased stress, and damaged self-esteem.

Studies using brain imaging have provided further insight. When procrastinators are presented with tasks they find aversive, the amygdala, the brain region associated with threat detection, becomes more active. At the same time, the prefrontal cortex, responsible for decision-making and impulse control, shows reduced activity. This neurological tug-of-war helps explain why willpower alone is rarely sufficient to overcome procrastination.

Effective interventions often focus on emotional rather than temporal strategies. Self-compassion, the practice of treating oneself with kindness during moments of failure, has been shown to reduce procrastination more effectively than self-criticism. Breaking large tasks into smaller, more manageable steps can also reduce the emotional overwhelm that triggers avoidance.`,
    qs: [
      { q: 'What percentage of adults procrastinate chronically?', o: ['Up to 10%', 'Up to 15%', 'Up to 20%', 'Up to 30%'], a: 'C', ex: '【答案】C。原文首句 "Procrastination is a universal human experience that affects up to 20% of adults chronically" 明确指出高达20%的成年人长期拖延，对应选项 C。选项 A（10%）、B（15%）、D（30%）均与原文数字不符。关键词：up to 20%（高达20%）、chronically（长期地）。', kw: ['up to 20%', 'chronically'] },
      { q: 'According to Dr. Sirois, why do people procrastinate?', o: ['They cannot manage time', 'They cannot manage emotions', 'They lack motivation', 'They are lazy'], a: 'B', ex: '【答案】B。原文 "people procrastinate not because they cannot manage their time, but because they cannot manage their emotions" 用 not...but... 句型明确指出人们拖延不是因为不能管理时间，而是因为不能管理情绪，对应选项 B。选项 A（不能管理时间）原文明确否定；选项 C（缺乏动力）和 D（懒惰）原文均未提及，原文说 "rarely a matter of laziness"。关键词：not because...but because...（不是因为…而是因为…）、manage emotions（管理情绪）。', kw: ['not because...but because', 'manage emotions'] },
      { q: 'What brain region becomes more active when procrastinators face aversive tasks?', o: ['The hippocampus', 'The amygdala', 'The cerebellum', 'The thalamus'], a: 'B', ex: '【答案】B。原文 "the amygdala, the brain region associated with threat detection, becomes more active" 明确指出杏仁核（amygdala）变得更活跃，对应选项 B。选项 A（海马体）、C（小脑）、D（丘脑）均与原文不符。关键词：amygdala（杏仁核）、threat detection（威胁检测）、more active（更活跃）。', kw: ['amygdala', 'threat detection', 'more active'] },
      { q: 'What has been shown to reduce procrastination more effectively than self-criticism?', o: ['Stricter schedules', 'Self-compassion', 'Punishment', 'Reward systems'], a: 'B', ex: '【答案】B。原文 "Self-compassion... has been shown to reduce procrastination more effectively than self-criticism" 明确指出自我同情比自我批评更有效地减少拖延，对应选项 B。选项 A（更严格的时间表）、C（惩罚）、D（奖励系统）原文均未提及。关键词：Self-compassion（自我同情）、more effectively（更有效地）、self-criticism（自我批评）。', kw: ['Self-compassion', 'more effectively', 'self-criticism'] },
      { q: 'What is the main idea of the passage?', o: ['Procrastination is caused by poor time management', 'Procrastination is primarily an emotion regulation problem', 'Procrastination can be cured with willpower', 'Procrastination is a sign of intelligence'], a: 'B', ex: '【答案】B。全文主旨是拖延主要是一个情绪调节问题，而非时间管理问题。原文首段 "it is increasingly understood as a complex psychological phenomenon rooted in emotion regulation" 和第二段 Dr. Sirois 的论述都围绕这一主题，对应选项 B。选项 A（时间管理导致）原文明确否定；选项 C（靠意志力治愈）原文说 "willpower alone is rarely sufficient"；选项 D（聪明的标志）原文未提及。', kw: ['main idea', 'emotion regulation'] },
    ],
    vocab: [
      { word: 'procrastination', phonetic: '/prəʊˌkræstɪˈneɪʃən/', pos: 'n.', meaning: '拖延', example: 'Procrastination affects 20% of adults chronically.' },
      { word: 'prevalence', phonetic: '/ˈprevələns/', pos: 'n.', meaning: '普遍性', example: 'Despite its prevalence, it is not about laziness.' },
      { word: 'averse', phonetic: '/əˈvɜːs/', pos: 'adj.', meaning: '厌恶的；反感的', example: 'Tasks they find aversive trigger procrastination.' },
      { word: 'intervention', phonetic: '/ˌɪntəˈvenʃən/', pos: 'n.', meaning: '干预', example: 'Effective interventions focus on emotional strategies.' },
      { word: 'self-compassion', phonetic: '/self kəmˈpæʃən/', pos: 'n.', meaning: '自我同情', example: 'Self-compassion reduces procrastination effectively.' },
    ],
    good: [
      { en: 'People procrastinate not because they cannot manage their time, but because they cannot manage their emotions.', cn: '人们拖延不是因为不能管理时间，而是因为不能管理情绪。', analysis: 'not because...but because...（不是因为…而是因为…）是高频并列结构，用于纠正误解；manage their time 与 manage their emotions 形成平行结构。' },
      { en: 'This provides short-term comfort but creates long-term consequences, including lower performance, increased stress, and damaged self-esteem.', cn: '这提供了短期的舒适，但造成了长期的后果，包括表现下降、压力增加和自尊受损。', analysis: 'short-term 与 long-term 形成对比；including... 引出具体后果的列举；lower/increased/damaged 三个过去分词作定语修饰各自的名词。' },
    ],
  },
  {
    title: 'Passage Two: The Future of Renewable Energy',
    passage: `The global transition to renewable energy has accelerated dramatically in recent years. Driven by falling costs, government incentives, and growing concern about climate change, solar and wind power now generate electricity more cheaply than fossil fuels in many parts of the world. According to the International Energy Agency, renewables are expected to account for 95% of the increase in global power capacity through 2026.

The cost of solar photovoltaic modules has fallen by about 90% over the past decade, making solar the cheapest source of electricity in history. Wind power has seen similar improvements, with onshore wind costs dropping by 70% since 2010. These dramatic cost reductions have been driven by economies of scale, technological improvements, and intense competition among manufacturers, particularly in China.

Despite these advances, significant challenges remain. The intermittent nature of solar and wind power requires substantial investments in energy storage and grid infrastructure. Battery technology, while improving rapidly, is still too expensive for large-scale deployment. Additionally, the transition away from fossil fuels faces political resistance from regions whose economies depend on coal, oil, and gas production.

The path forward will require a combination of technological innovation, policy support, and international cooperation. Many experts advocate for a diversified energy portfolio that includes not only solar and wind, but also hydropower, geothermal energy, green hydrogen, and potentially advanced nuclear technologies. As one energy analyst noted, "There is no silver bullet for the energy transition, only silver buckshot."`,
    qs: [
      { q: 'What percentage of the increase in global power capacity through 2026 will renewables account for?', o: ['About 75%', 'About 85%', 'About 95%', 'About 100%'], a: 'C', ex: '【答案】C。原文 "renewables are expected to account for 95% of the increase in global power capacity through 2026" 明确指出可再生能源预计将占2026年前全球电力 capacity 增量的95%，对应选项 C。选项 A（75%）、B（85%）、D（100%）均与原文数字不符。关键词：account for（占…比例）、95%、through 2026（到2026年）。', kw: ['account for', '95%', 'through 2026'] },
      { q: 'How much has the cost of solar photovoltaic modules fallen over the past decade?', o: ['About 50%', 'About 70%', 'About 90%', 'About 95%'], a: 'C', ex: '【答案】C。原文 "The cost of solar photovoltaic modules has fallen by about 90% over the past decade" 明确指出太阳能光伏组件成本在过去十年下降了约90%，对应选项 C。选项 A（50%）、B（70%）、D（95%）均与原文数字不符。注意70%是后面提到的风电成本下降幅度，属于数字干扰。关键词：fallen by（下降了）、about 90%（约90%）、past decade（过去十年）。', kw: ['fallen by', 'about 90%', 'past decade'] },
      { q: 'What is one challenge mentioned in the transition to renewables?', o: ['High cost of solar panels', 'The intermittent nature of solar and wind power', 'Lack of demand', 'Limited sunlight'], a: 'B', ex: '【答案】B。原文 "The intermittent nature of solar and wind power requires substantial investments in energy storage" 明确指出太阳能和风能的间歇性（intermittent nature）是一个挑战，需要大量储能投资，对应选项 B。选项 A（太阳能板成本高）原文说成本已下降90%；选项 C（缺乏需求）原文未提及；选项 D（阳光有限）不是原文提到的挑战。关键词：intermittent nature（间歇性）、energy storage（储能）。', kw: ['intermittent nature', 'energy storage'] },
      { q: 'What do many experts advocate for the future energy mix?', o: ['Solar power only', 'A diversified energy portfolio', 'Nuclear power only', 'Continued use of fossil fuels'], a: 'B', ex: '【答案】B。原文 "Many experts advocate for a diversified energy portfolio that includes not only solar and wind, but also hydropower, geothermal energy, green hydrogen, and potentially advanced nuclear technologies" 明确指出专家倡导多元化的能源组合，对应选项 B。选项 A（仅太阳能）和 C（仅核能）过于单一，与 diversified 矛盾；选项 D（继续使用化石燃料）与全文主题相反。关键词：diversified energy portfolio（多元化能源组合）、advocate for（倡导）。', kw: ['diversified energy portfolio', 'advocate for'] },
      { q: 'What does the energy analyst mean by "silver buckshot"?', o: ['A single perfect solution', 'Multiple complementary solutions working together', 'A risky strategy', 'An expensive approach'], a: 'B', ex: '【答案】B。原文 "There is no silver bullet for the energy transition, only silver buckshot" 中 silver bullet 指单一完美方案，silver buckshot（霰弹）比喻多种方案同时发力，意思是能源转型没有单一解决方案，需要多种互补方案共同作用，对应选项 B。选项 A（单一完美方案）是 silver bullet 的意思，但原文说 no silver bullet；选项 C（冒险策略）和 D（昂贵方案）均曲解原意。关键词：silver bullet（银弹/完美方案）、silver buckshot（霰弹/多重方案）。', kw: ['silver bullet', 'silver buckshot'] },
    ],
    vocab: [
      { word: 'incentive', phonetic: '/ɪnˈsentɪv/', pos: 'n.', meaning: '激励；刺激', example: 'Government incentives drive renewable energy.' },
      { word: 'intermittent', phonetic: '/ˌɪntəˈmɪtənt/', pos: 'adj.', meaning: '间歇性的', example: 'The intermittent nature of wind and solar power.' },
      { word: 'deployment', phonetic: '/dɪˈplɔɪmənt/', pos: 'n.', meaning: '部署', example: 'Battery technology is too expensive for large-scale deployment.' },
      { word: 'diversified', phonetic: '/daɪˈvɜːsɪfaɪd/', pos: 'adj.', meaning: '多元化的', example: 'Experts advocate a diversified energy portfolio.' },
      { word: 'advocate', phonetic: '/ˈædvəkeɪt/', pos: 'v.', meaning: '倡导', example: 'Many experts advocate for a diversified portfolio.' },
    ],
    good: [
      { en: 'Driven by falling costs, government incentives, and growing concern about climate change, solar and wind power now generate electricity more cheaply than fossil fuels in many parts of the world.', cn: '在成本下降、政府激励和日益增长的气候变化担忧的推动下，太阳能和风能现在在世界上许多地方比化石燃料发电更便宜。', analysis: 'Driven by... 是过去分词短语作原因状语；三个并列名词短语 falling costs, government incentives, and growing concern 作 by 的宾语；more cheaply than 是比较级。' },
      { en: 'There is no silver bullet for the energy transition, only silver buckshot.', cn: '能源转型没有银弹（单一完美方案），只有银弹丸（多种方案齐发）。', analysis: 'silver bullet（银弹）是英语习语，指一招制胜的方案；silver buckshot（银弹丸/霰弹）是仿造的比喻，指多种方案同时使用；no...only... 形成对比。' },
    ],
  },
]

// 选词填空题库
const clozeBank = [
  {
    passage: `Artificial intelligence is {{1}} transforming industries across the globe. From healthcare to finance, AI applications are {{2}} processes that once required human intelligence. However, this rapid {{3}} has raised concerns about job displacement and ethical implications. Experts argue that while AI will {{4}} certain jobs, it will also create new opportunities. The key is to {{5}} workers with the skills needed to thrive in an AI-driven economy. Education systems must {{6}} to prepare students for a future where collaboration with intelligent machines will be the norm. Companies that {{7}} invest in both technology and human talent will be best positioned for success. The {{8}} of AI should be guided by thoughtful policies that maximize benefits while minimizing harm.`,
    wordBank: ['undoubtedly', 'automating', 'advancement', 'eliminate', 'equip', 'evolve', 'strategically', 'deployment'],
    answers: ['undoubtedly', 'automating', 'advancement', 'eliminate', 'equip', 'evolve', 'strategically', 'deployment'],
  },
  {
    passage: `The global water crisis is one of the most {{1}} challenges of our time. According to the United Nations, over 2 billion people {{2}} lack access to safely managed drinking water. Climate change is {{3}} the problem, with droughts becoming more frequent and severe in many regions. Innovative solutions are {{4}} needed to address this crisis. Desalination technology has {{5}} significantly in recent years, making it a viable option for coastal cities. Rainwater harvesting systems can be {{6}} in both urban and rural settings. Agricultural irrigation, which {{7}} for 70% of global freshwater use, must become more efficient. International cooperation is {{8}} for managing shared water resources sustainably.`,
    wordBank: ['pressing', 'currently', 'exacerbating', 'urgently', 'advanced', 'implemented', 'accounts', 'essential'],
    answers: ['pressing', 'currently', 'exacerbating', 'urgently', 'advanced', 'implemented', 'accounts', 'essential'],
  },
  {
    passage: `Urbanization is reshaping the world at an unprecedented rate. By 2050, nearly 70% of the global population is {{1}} to live in cities. This rapid urban growth presents both {{2}} and challenges. On one hand, cities are engines of economic growth, cultural {{3}}, and innovation. On the other hand, they face serious problems including traffic congestion, pollution, and housing {{4}}. Sustainable urban planning has become {{5}} important in addressing these issues. Green spaces, efficient public transportation, and renewable energy systems are all {{6}} of smart city design. Local governments must also {{7}} affordable housing policies to ensure that cities remain {{8}} to people of all income levels.`,
    wordBank: ['expected', 'opportunities', 'exchange', 'shortages', 'critically', 'elements', 'prioritize', 'accessible'],
    answers: ['expected', 'opportunities', 'exchange', 'shortages', 'critically', 'elements', 'prioritize', 'accessible'],
  },
]

// 长篇阅读匹配题库
const matchingBank = [
  {
    passage: `A) The concept of lifelong learning has gained significant attention in recent years. As technology continues to evolve at an unprecedented pace, the skills that were valuable a decade ago may no longer be relevant today. Professionals who wish to remain competitive must continually update their knowledge and acquire new competencies.

B) One of the key drivers of this trend is the rapid advancement of digital technology. Artificial intelligence, automation, and data analytics are reshaping industries, requiring workers to develop new skill sets. According to a report by the World Economic Forum, over 50% of all employees will require significant reskilling by 2025.

C) Beyond professional considerations, lifelong learning offers numerous personal benefits. Studies have shown that continuous learning can improve cognitive function, delay the onset of dementia, and increase overall life satisfaction. The mental stimulation provided by learning new subjects keeps the brain active and engaged.

D) Educational institutions are responding to this trend by offering more flexible learning options. Online courses, micro-credentials, and bootcamps have made it easier than ever for working adults to pursue education while maintaining their careers. Platforms like Coursera and edX offer courses from top universities at affordable prices.

E) Despite these opportunities, many adults face barriers to continuing education. Time constraints, financial limitations, and lack of confidence are common obstacles. Employers can play a crucial role by providing tuition assistance, paid learning time, and a culture that values professional development.

F) The most successful lifelong learners adopt specific strategies to overcome these challenges. They set clear learning goals, allocate dedicated time in their schedules, and seek out communities of fellow learners. Many find that combining formal education with self-directed learning creates the most effective approach.

G) Governments around the world are also recognizing the importance of lifelong learning. Countries like Singapore and Denmark have implemented national programs that provide citizens with funding for continuing education. These initiatives aim to keep the workforce competitive in an increasingly global economy.

H) Looking ahead, the demand for lifelong learning is only expected to grow. As the half-life of knowledge continues to shrink, the ability to learn quickly and adapt will become the most valuable skill of all. Education is no longer a phase of life but a lifelong journey.`,
    paragraphLabels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    statements: [
      'The World Economic Forum predicts that more than half of employees will need significant reskilling by 2025.',
      'Continuous learning has been shown to delay the onset of dementia and improve cognitive function.',
      'Online platforms have made education more accessible and affordable for working adults.',
      'Employers can support lifelong learning through tuition assistance and paid learning time.',
      'Successful lifelong learners combine formal education with self-directed learning approaches.',
      'Singapore and Denmark have implemented national programs to fund continuing education for citizens.',
      'As knowledge becomes outdated more quickly, the ability to learn and adapt will become increasingly valuable.',
      'The rapid advancement of digital technology is a key driver behind the need for continuous learning.',
    ],
    answers: ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'B'],
  },
  {
    passage: `A) Mindfulness meditation, once considered a niche practice rooted in Eastern spiritual traditions, has entered the mainstream of Western psychology and medicine. Over the past two decades, thousands of studies have examined its effects on mental and physical health, with results that have surprised even skeptics.

B) One of the most well-documented benefits of mindfulness is stress reduction. A meta-analysis published in JAMA Internal Medicine reviewed 47 studies involving over 3,500 participants and found that mindfulness meditation programs showed moderate evidence of improving anxiety and depression.

C) The neurological effects of meditation have been measured using brain imaging technology. Researchers at Harvard University found that just eight weeks of daily meditation can produce measurable changes in brain structure, including increased gray matter density in the hippocampus, which is important for learning and memory.

D) In the workplace, companies ranging from Google to Goldman Sachs have introduced mindfulness programs for employees. Studies have shown that these programs can improve focus, enhance creativity, and reduce burnout. Some companies report significant returns on investment through reduced healthcare costs and improved productivity.

E) Schools have also begun incorporating mindfulness into their curricula. Programs that teach children simple breathing and awareness exercises have shown promising results in improving attention, reducing behavioral problems, and enhancing emotional regulation. Some schools report significant reductions in suspensions and improvements in academic performance.

F) Despite these benefits, mindfulness is not a cure-all, and there are potential risks. Some individuals, particularly those with a history of trauma, may experience increased anxiety or other adverse effects when beginning meditation. Experts recommend that such individuals work with trained instructors rather than attempting self-guided practice.

G) The popularity of mindfulness apps like Headspace and Calm, which together have over 100 million users, has made the practice accessible to people worldwide. However, some traditional meditation teachers caution that the commercialization of mindfulness may dilute its deeper philosophical and ethical dimensions.

H) As research continues to accumulate, mindfulness is likely to become an increasingly mainstream tool for promoting wellbeing. However, experts emphasize that it should be viewed as one component of a healthy lifestyle, complementing rather than replacing other practices like exercise, social connection, and professional mental health care when needed.`,
    paragraphLabels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    statements: [
      'A meta-analysis in JAMA Internal Medicine found mindfulness helps with anxiety and depression.',
      'Harvard researchers found meditation can change brain structure in just eight weeks.',
      'Companies report reduced healthcare costs and improved productivity from mindfulness programs.',
      'Schools that teach mindfulness report fewer suspensions and better academic performance.',
      'People with a history of trauma may experience adverse effects from meditation.',
      'Headspace and Calm together have over 100 million users worldwide.',
      'Experts view mindfulness as one component of a healthy lifestyle, not a replacement for other practices.',
      'Mindfulness meditation has moved from Eastern spiritual traditions into mainstream Western psychology.',
    ],
    answers: ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'A'],
  },
]

// 翻译题库
const translationBank = [
  {
    sourceText: '中国是茶的故乡。早在五千多年前，中国就发现了茶树。茶不仅是一种饮料，更是中国文化的重要组成部分。在中国，人们常说"开门七件事，柴米油盐酱醋茶"，可见茶在中国人日常生活中的重要地位。如今，茶已经成为世界上最受欢迎的饮品之一。中国的茶文化通过各种途径传播到世界各地，对人类文明的发展产生了深远的影响。',
    referenceAnswer: 'China is the homeland of tea. As early as over 5,000 years ago, tea trees were discovered in China. Tea is not merely a beverage, but an important component of Chinese culture. In China, people often say "the seven daily necessities are firewood, rice, oil, salt, soy sauce, vinegar, and tea," which shows the important position of tea in Chinese people\'s daily lives. Today, tea has become one of the most popular beverages in the world. Chinese tea culture has spread to all corners of the world through various channels, exerting a profound influence on the development of human civilization.',
    keyPoints: ['"故乡"译为 homeland/hometown', '"重要组成部分"译为 important component/integral part', '"开门七件事"需要意译并保留文化内涵', '"各种途径"译为 various channels', '"深远的影响"译为 profound influence'],
  },
  {
    sourceText: '春节是中国最重要的传统节日。在春节期间，无论身在何处，中国人都会想方设法回家与家人团聚。除夕之夜，全家人围坐在一起吃年夜饭，这顿饭通常包括鱼、饺子等具有吉祥寓意的食物。孩子们会收到长辈给的红包，里面装着压岁钱，寓意着新的一年平平安安。春节期间还有贴春联、放鞭炮、舞龙舞狮等丰富多彩的民俗活动。',
    referenceAnswer: 'The Spring Festival is the most important traditional festival in China. During the Spring Festival, no matter where they are, Chinese people will try every means to return home for family reunions. On New Year\'s Eve, the whole family sits together to have the New Year\'s Eve dinner, which usually includes fish, dumplings, and other foods with auspicious meanings. Children receive red envelopes from their elders, containing lucky money, symbolizing peace and safety in the new year. The Spring Festival also features a rich variety of folk activities such as pasting spring couplets, setting off firecrackers, and performing dragon and lion dances.',
    keyPoints: ['"想方设法"译为 try every means', '"年夜饭"译为 New Year\'s Eve dinner', '"吉祥寓意"译为 auspicious meanings', '"压岁钱"译为 lucky money', '"丰富多彩"译为 a rich variety of'],
  },
  {
    sourceText: '中国的高铁网络是世界上最长的高铁网络，总长度超过4万公里。高铁不仅缩短了城市之间的时空距离，也极大地促进了区域经济的发展。坐高铁出行已经成为中国人的首选，因为它快捷、舒适、准时。中国高铁技术的快速发展，体现了中国在科技创新方面的巨大进步，也为世界高铁建设提供了中国方案。',
    referenceAnswer: 'China\'s high-speed rail network is the longest in the world, with a total length of over 40,000 kilometers. High-speed rail has not only shortened the spatial and temporal distances between cities, but also greatly promoted regional economic development. Traveling by high-speed rail has become the first choice for Chinese people because it is fast, comfortable, and punctual. The rapid development of China\'s high-speed rail technology reflects China\'s huge progress in scientific and technological innovation, and also provides a Chinese solution for high-speed rail construction around the world.',
    keyPoints: ['"时空距离"译为 spatial and temporal distances', '"首选"译为 first choice', '"快捷、舒适、准时"译为 fast, comfortable, and punctual', '"科技创新"译为 scientific and technological innovation', '"中国方案"译为 Chinese solution'],
  },
  {
    sourceText: '中秋节是中国传统节日之一，在农历八月十五日庆祝。这一天，月亮最圆最亮，象征着家庭团圆。人们会吃月饼、赏月、与家人共度美好时光。月饼是中秋节最具代表性的食品，圆圆的形状寓意团圆美满。中秋节还承载着丰富的文化内涵，许多古代诗人都曾以月亮为题写下不朽的诗篇，如苏轼的"但愿人长久，千里共婵娟"。',
    referenceAnswer: 'The Mid-Autumn Festival is one of the traditional Chinese festivals, celebrated on the fifteenth day of the eighth month of the lunar calendar. On this day, the moon is the roundest and brightest, symbolizing family reunion. People eat mooncakes, admire the moon, and spend quality time with their families. Mooncakes are the most representative food of the Mid-Autumn Festival, and their round shape symbolizes reunion and happiness. The Mid-Autumn Festival also carries rich cultural significance, and many ancient poets have written immortal poems about the moon, such as Su Shi\'s "May we all be blessed with longevity, though far apart, we are still able to share the beauty of the moon together."',
    keyPoints: ['"农历"译为 lunar calendar', '"团圆"译为 reunion', '"赏月"译为 admire the moon', '"代表性食品"译为 representative food', '"不朽的诗篇"译为 immortal poems'],
  },
  {
    sourceText: '丝绸之路是古代连接东西方的著名商路，起源于汉代，全长约6440公里。通过丝绸之路，中国的丝绸、茶叶、瓷器等商品传入西方，而西方的葡萄、核桃、香料等也传入中国。丝绸之路不仅是一条贸易通道，更是不同文明交流的桥梁，对促进东西方经济文化交流起到了重要作用。如今，"一带一路"倡议正是在传承丝绸之路精神的基础上提出的。',
    referenceAnswer: 'The Silk Road is a famous ancient trade route connecting the East and the West, originating in the Han Dynasty, with a total length of about 6,440 kilometers. Through the Silk Road, Chinese goods such as silk, tea, and porcelain were introduced to the West, while grapes, walnuts, and spices from the West were also brought to China. The Silk Road was not only a trade route, but also a bridge for exchanges between different civilizations, playing an important role in promoting economic and cultural exchanges between the East and the West. Today, the "Belt and Road" Initiative is proposed on the basis of inheriting the spirit of the Silk Road.',
    keyPoints: ['"商路"译为 trade route', '"起源于"译为 originating in', '"传入"译为 were introduced to / were brought to', '"交流的桥梁"译为 bridge for exchanges', '"传承"译为 inheriting'],
  },
]

// 写作题库
const writingBank = [
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the importance of developing good reading habits. You should write at least 120 words but no more than 180 words.',
    outline: '1. 阐述良好阅读习惯的重要性\n2. 分析当前人们阅读习惯存在的问题\n3. 提出培养良好阅读习惯的建议',
    referenceAnswer: `In today's fast-paced digital age, developing good reading habits has become more important than ever. Reading not only broadens our knowledge but also enhances our critical thinking abilities and emotional intelligence.

However, many people today spend excessive time on social media and short videos, leaving little room for deep reading. The habit of skimming through fragmented information has weakened our ability to concentrate and think deeply. This trend is particularly concerning among young people, who are growing up in an era of information overload.

To cultivate good reading habits, I suggest setting aside at least 30 minutes each day for reading. Choosing books that genuinely interest us can make reading more enjoyable. Additionally, joining book clubs or reading communities can provide motivation and create opportunities for meaningful discussions. Most importantly, we should gradually reduce our dependence on digital devices and rediscover the joy of immersive reading.

In conclusion, good reading habits are essential for personal growth and intellectual development. By making conscious efforts to read regularly, we can enrich our lives and become better thinkers.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on how to balance work and life. You should write at least 120 words but no more than 180 words.',
    outline: '1. 描述工作与生活平衡的重要性\n2. 分析现代人面临的工作与生活失衡问题\n3. 提出实现平衡的建议',
    referenceAnswer: `Achieving a balance between work and life has become a significant challenge for many modern professionals. This balance is crucial not only for our physical and mental health but also for maintaining healthy relationships with family and friends.

Nowadays, with the widespread use of smartphones and remote work, the boundary between work and personal life has become increasingly blurred. Many people find themselves answering work emails late at night or working through weekends. This constant connectivity leads to burnout, stress, and decreased productivity.

To achieve better work-life balance, several strategies can be effective. First, setting clear boundaries is essential. We should designate specific times for work and leisure, and resist the temptation to check work messages during personal time. Second, learning to prioritize tasks and delegate when possible can reduce workload. Finally, making time for hobbies, exercise, and social activities can help us recharge and maintain perspective.

In conclusion, while achieving work-life balance requires conscious effort, the benefits to our well-being and relationships make it worth pursuing.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the impact of artificial intelligence on our daily lives. You should write at least 120 words but no more than 180 words.',
    outline: '1. 介绍人工智能在日常生活中的应用\n2. 分析人工智能带来的便利与挑战\n3. 表明你对人工智能发展的看法',
    referenceAnswer: `Artificial intelligence has become an integral part of our daily lives, transforming how we work, communicate, and even think. From voice assistants on our phones to recommendation algorithms on shopping websites, AI technologies are everywhere.

The impact of AI is profound. On the positive side, AI has greatly improved efficiency and convenience. Smart home devices can control our appliances with voice commands, navigation apps help us avoid traffic, and translation tools break down language barriers. However, AI also brings challenges. Concerns about job displacement, privacy infringement, and over-reliance on technology have become increasingly prominent.

In my opinion, AI is a double-edged sword. Its development is irreversible and brings tremendous benefits, but we must approach it with caution. Governments should establish regulations to protect privacy and ensure ethical use. As individuals, we should embrace AI as a tool to enhance our capabilities rather than replace human judgment.

In conclusion, AI will continue to shape our future. The key lies in using it wisely to maximize benefits while minimizing potential harms.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the importance of physical exercise. You should write at least 120 words but no more than 180 words.',
    outline: '1. 阐述体育锻炼的重要性\n2. 分析现代人缺乏锻炼的原因\n3. 提出培养锻炼习惯的建议',
    referenceAnswer: `Physical exercise is essential for maintaining good health and overall well-being. Regular exercise not only strengthens our bodies and immune systems but also improves mental health by reducing stress and anxiety.

However, many modern people lead sedentary lifestyles and lack sufficient physical activity. Long working hours, the popularity of digital entertainment, and the convenience of transportation have all contributed to this problem. As a result, obesity, cardiovascular diseases, and other health issues have become increasingly common, even among young people.

To develop a regular exercise habit, several strategies can be helpful. First, choosing activities we genuinely enjoy, whether it is swimming, dancing, or hiking, can make exercise feel less like a chore. Second, setting realistic goals and gradually increasing intensity can help us stay motivated. Third, finding a workout partner can provide accountability and make exercise more social.

In conclusion, physical exercise is a vital investment in our health and happiness that pays dividends throughout our lives.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the importance of cultivating creativity. You should write at least 120 words but no more than 180 words.',
    outline: '1. 阐述创造力的重要性\n2. 分析当前教育中存在的问题\n3. 提出培养创造力的建议',
    referenceAnswer: `In an era of rapid technological change and global competition, creativity has become one of the most valuable skills an individual can possess. It enables us to solve problems innovatively, adapt to new situations, and contribute original ideas to society.

Unfortunately, traditional education systems often emphasize memorization and standardized testing over creative thinking. Students are frequently rewarded for giving correct answers rather than asking insightful questions. This approach can stifle natural curiosity and discourage the risk-taking that creativity requires.

To cultivate creativity, several approaches can be effective. First, we should encourage curiosity by exploring diverse subjects and perspectives. Reading widely, traveling, and engaging with people from different backgrounds can spark new ideas. Second, we should embrace failure as part of the creative process rather than something to be feared. Third, practices like brainstorming, mind mapping, and free writing can help unlock creative potential.

In conclusion, creativity is not a fixed trait but a skill that can be developed through deliberate practice and an open mind.`,
    wordLimit: 180,
  },
]

// ============================================================
// 考研英语专属题库（无听力，含完形填空+阅读A+阅读B+翻译+写作）
// ============================================================

// 完形填空（英语知识运用）—— 20 题，每题 0.5 分
interface ClozeTestItem {
  passage: string   // 含空格标记 {{n}}
  questions: Array<{ q: string; o: string[]; a: string; ex: string }>
}

const clozeTestBank: ClozeTestItem[] = [
  {
    passage: `The concept of work-life balance has become increasingly important in modern society. As technology enables us to stay connected around the clock, the {{1}} between professional and personal life has become blurred. Many employees find themselves checking emails late at night and {{2}} to work even during vacations.

Researchers have found that chronic overwork can lead to serious health {{3}}, including cardiovascular disease, depression, and weakened immune function. Moreover, productivity tends to {{4}} sharply after 50 hours of work per week, suggesting that longer hours do not necessarily mean better output.

Some companies have begun to {{5}} this issue by implementing policies such as flexible working hours, remote work options, and mandatory vacation time. Studies show that employees who maintain a healthy work-life balance are not only happier but also more {{6}} in their jobs.

However, achieving this balance requires {{7}} effort from both employers and employees. Individuals must learn to set boundaries and {{8}} tasks that can be delegated. Organizations, on the other hand, need to foster a culture that respects personal time and {{9}} excessive overtime.

Ultimately, work-life balance is not a luxury but a {{10}} for sustainable productivity and well-being. As the modern workplace continues to evolve, finding effective ways to balance professional and personal commitments will remain an {{11}} challenge for individuals and organizations alike.

The key lies in recognizing that success should not be measured {{12}} by professional achievements, but by overall life {{13}}. Those who manage to strike this balance often report higher levels of {{14}} and a greater sense of {{15}} in their lives, proving that it is possible to thrive both {{16}} and personally without {{17}} one for the other.

Experts recommend several strategies: setting clear priorities, learning to say no, and making time for activities that {{18}} energy rather than deplete it. By {{19}} these practices, individuals can build more {{20}} and fulfilling lives.`,
    questions: [
      { q: '1', o: ['line', 'boundary', 'gap', 'distance'], a: 'B', ex: 'boundary（边界）最符合"职业与个人生活之间的界限变得模糊"的语境。line也可表示界限但boundary更精确。' },
      { q: '2', o: ['responding', 'replying', 'answering', 'returning'], a: 'A', ex: 'responding to work（响应工作）是常见搭配。replying通常接to+人或信件；answering直接接宾语；returning意为"返回"。' },
      { q: '3', o: ['issues', 'problems', 'consequences', 'effects'], a: 'C', ex: 'consequences（后果）最贴切，指过度工作导致的严重健康后果。problems过于泛化。' },
      { q: '4', o: ['increase', 'improve', 'decline', 'fluctuate'], a: 'C', ex: 'decline（下降）符合逻辑：每周工作超过50小时后生产力急剧下降。' },
      { q: '5', o: ['address', 'tackle', 'solve', 'resolve'], a: 'A', ex: 'address the issue（处理/应对问题）是正式用语，常用于商务语境。tackle也可但address更常用。' },
      { q: '6', o: ['effective', 'efficient', 'productive', 'creative'], a: 'C', ex: 'productive（高效的/多产的）与productivity呼应。effective强调效果；efficient强调效率。' },
      { q: '7', o: ['conscious', 'deliberate', 'intentional', 'purposeful'], a: 'B', ex: 'deliberate effort（刻意的努力）是固定搭配，意为"有意识的、经过思考的努力"。' },
      { q: '8', o: ['delegate', 'assign', 'distribute', 'share'], a: 'A', ex: 'delegate tasks（委派任务）是职场术语，指把任务交给下属。assign也可但delegate更准确。' },
      { q: '9', o: ['discourages', 'prevents', 'avoids', 'discourages'], a: 'A', ex: 'discourages（不鼓励/阻止）与respects并列，构成"尊重个人时间且不鼓励过度加班"的语境。' },
      { q: '10', o: ['necessity', 'requirement', 'need', 'demand'], a: 'A', ex: 'necessity（必需品）与luxury形成对比："不是奢侈品而是必需品"。' },
      { q: '11', o: ['ongoing', 'continuous', 'constant', 'persistent'], a: 'A', ex: 'ongoing challenge（持续的挑战）强调挑战正在进行中、未解决。continuous强调不间断。' },
      { q: '12', o: ['solely', 'merely', 'only', 'just'], a: 'A', ex: 'solely（仅仅/完全）最正式，用于否定句"不应仅仅用职业成就来衡量成功"。' },
      { q: '13', o: ['satisfaction', 'contentment', 'fulfillment', 'happiness'], a: 'A', ex: 'life satisfaction（生活满意度）是心理学标准术语，指对生活的整体评价。' },
      { q: '14', o: ['motivation', 'engagement', 'commitment', 'dedication'], a: 'B', ex: 'engagement（投入/参与）指对工作的投入度，是组织行为学术语。' },
      { q: '15', o: ['purpose', 'meaning', 'direction', 'aim'], a: 'B', ex: 'sense of meaning（意义感）是心理学概念，指感到生活有目标和价值。' },
      { q: '16', o: ['professionally', 'occupationally', 'vocationally', 'career-wise'], a: 'A', ex: 'professionally（在职业方面）与personally对应，是标准副词。' },
      { q: '17', o: ['sacrificing', 'compromising', 'abandoning', 'forfeiting'], a: 'A', ex: 'sacrificing（牺牲）最贴切，指"不为一方面牺牲另一方"。' },
      { q: '18', o: ['renew', 'recharge', 'restore', 'refresh'], a: 'B', ex: 'recharge energy（补充能量）是常见搭配，类似电池充电。' },
      { q: '19', o: ['adopting', 'embracing', 'implementing', 'practicing'], a: 'A', ex: 'adopting these practices（采纳这些做法）是标准搭配，强调接受并应用。' },
      { q: '20', o: ['sustainable', 'lasting', 'enduring', 'stable'], a: 'A', ex: 'sustainable（可持续的）与上文的sustainable productivity呼应。' },
    ],
  },
]

// 阅读理解 A（4 篇 × 5 题 = 20 题，每题 2 分）
const kaoyanReadingBank = [
  {
    title: 'Text 1: The Gig Economy',
    passage: `The gig economy, characterized by short-term contracts and freelance work, has grown dramatically in the past decade. Platforms like Uber, Airbnb, and Upwork have made it easier than ever for workers to find flexible employment opportunities. By 2023, an estimated 57 million Americans were participating in the gig economy, representing about 36% of the U.S. workforce.

Proponents argue that gig work offers unprecedented flexibility and autonomy. Workers can choose when, where, and how much to work, making it ideal for students, parents, and those seeking supplementary income. For businesses, gig workers provide a cost-effective way to scale operations without the overhead of full-time employees.

However, critics point out that gig work often lacks the protections and benefits of traditional employment. Gig workers are typically classified as independent contractors, which means they do not receive health insurance, retirement contributions, or paid leave. They also bear the full burden of expenses such as vehicle maintenance and equipment. Furthermore, income can be unpredictable, and workers may find themselves without work during economic downturns.

The legal status of gig workers is a subject of ongoing debate. Several states have passed legislation requiring companies to reclassify gig workers as employees, while others have maintained the current system. The outcome of this debate will have significant implications for the future of work.

Some experts predict that the gig economy will continue to grow, eventually becoming the dominant form of employment for certain industries. Others argue that as regulations increase and workers demand better protections, the appeal of gig work may diminish. What is clear is that the traditional employer-employee relationship is being fundamentally redefined.`,
    qs: [
      { q: 'According to the passage, how many Americans were participating in the gig economy by 2023?', o: ['About 36 million', 'About 50 million', 'About 57 million', 'About 70 million'], a: 'C', ex: '原文第二段明确提到"an estimated 57 million Americans were participating in the gig economy"。57 million 对应选项 C。' },
      { q: 'What is mentioned as an advantage of gig work?', o: ['Health insurance benefits', 'Flexible schedule', 'Retirement contributions', 'Stable income'], a: 'B', ex: '原文提到"Workers can choose when, where, and how much to work"即灵活性，对应选项 B。其他选项 A/C/D 都是 gig work 缺少的。' },
      { q: 'What is a disadvantage of gig work mentioned in the passage?', o: ['Limited job options', 'Lack of legal protections', 'Too much supervision', 'Mandatory overtime'], a: 'B', ex: '原文"gig work often lacks the protections and benefits of traditional employment"，对应选项 B。' },
      { q: 'What is the main debate surrounding gig workers?', o: ['Their work quality', 'Their legal classification', 'Their skill levels', 'Their work hours'], a: 'B', ex: '原文"The legal status of gig workers is a subject of ongoing debate"，讨论的是法律身份（独立承包商 vs 员工），对应选项 B。' },
      { q: 'What do experts predict about the future of the gig economy?', o: ['It will definitely replace all traditional jobs', 'It may continue to grow or diminish depending on regulations', 'It will be banned by the government', 'It will only exist in certain countries'], a: 'B', ex: '原文最后一段说"Some experts predict...will continue to grow"而"Others argue...appeal of gig work may diminish"，即取决于监管，对应选项 B。' },
    ],
  },
  {
    title: 'Text 2: Artificial Intelligence and Employment',
    passage: `The rapid advancement of artificial intelligence has sparked intense debate about the future of employment. While AI has the potential to automate many routine tasks, experts disagree about whether it will ultimately create or destroy more jobs than it replaces.

Historically, technological revolutions have been net job creators. The Industrial Revolution displaced many agricultural workers but eventually created far more manufacturing jobs. Similarly, the computer revolution eliminated some clerical positions while creating entire new industries. Many economists argue that AI will follow a similar pattern, creating new categories of jobs that we cannot yet imagine.

However, the transition may be painful for many workers. Unlike previous technological shifts, AI has the potential to replace not just physical labor but also cognitive tasks. Jobs in fields such as accounting, legal research, and even medical diagnosis may be significantly affected. Workers in these fields may need to develop new skills or transition to different careers.

Some researchers have proposed the concept of "augmented intelligence" - using AI to enhance human capabilities rather than replace them entirely. In this model, AI handles routine aspects of work while humans focus on tasks requiring creativity, empathy, and complex decision-making. This approach could lead to higher productivity and job satisfaction.

The question of how to prepare the workforce for these changes is a critical policy challenge. Some countries have begun experimenting with universal basic income as a way to provide economic security during the transition. Others are investing heavily in retraining programs and lifelong learning initiatives. Whatever approach is taken, it is clear that the relationship between AI and employment will be one of the defining issues of the coming decades.`,
    qs: [
      { q: 'What is the main debate about AI and employment?', o: ['Whether AI is safe to use', 'Whether AI will create or destroy jobs', 'Whether AI is too expensive', 'Whether AI can replace human intelligence'], a: 'B', ex: '原文第一段"experts disagree about whether it will ultimately create or destroy more jobs"，对应选项 B。' },
      { q: 'How does the Industrial Revolution relate to the AI debate?', o: ['It proves AI will destroy jobs', 'It suggests technological changes can create more jobs than they eliminate', 'It has no relevance to AI', 'It shows technology always harms workers'], a: 'B', ex: '原文"The Industrial Revolution displaced many agricultural workers but eventually created far more manufacturing jobs"，以此类比 AI 可能也会净增就业，对应选项 B。' },
      { q: 'What makes AI different from previous technological shifts?', o: ['It only affects physical labor', 'It can replace cognitive tasks', 'It is cheaper to implement', 'It creates more jobs immediately'], a: 'B', ex: '原文"Unlike previous technological shifts, AI has the potential to replace not just physical labor but also cognitive tasks"，对应选项 B。' },
      { q: 'What is "augmented intelligence"?', o: ['AI that replaces all human workers', 'AI that enhances human capabilities rather than replacing them', 'AI that works without human oversight', 'AI that is less intelligent than humans'], a: 'B', ex: '原文"using AI to enhance human capabilities rather than replace them entirely"，对应选项 B。' },
      { q: 'What policy challenge is mentioned in the passage?', o: ['How to ban AI development', 'How to prepare the workforce for changes', 'How to make AI more intelligent', 'How to export AI technology'], a: 'B', ex: '原文"The question of how to prepare the workforce for these changes is a critical policy challenge"，对应选项 B。' },
    ],
  },
]

// 阅读理解 B（新题型）—— 5 题，每题 2 分
// 英语一：排序题 / 小标题对应 / 论据补充
// 英语二：多项对应 / 小标题对应
const kaoyanNewTypeBank = [
  {
    type: '排序题',
    instructions: '阅读以下文章，将给定的段落按正确顺序填入文中空白处（41-45题）。',
    passage: `The benefits of reading have been well-documented throughout history. [41] ___ Recent research has provided compelling evidence that reading regularly can improve cognitive function and even extend lifespan.

[42] ___ The study, which followed 3,635 participants over 12 years, found that those who read for at least 30 minutes a day had a 23% lower risk of dying during the study period compared to non-readers.

What makes reading particularly beneficial is its ability to engage multiple areas of the brain simultaneously. [43] ___ This mental exercise helps maintain neural pathways and may even create new ones, a process known as neuroplasticity.

Furthermore, reading fiction has been shown to increase empathy and emotional intelligence. [44] ___ By walking in the shoes of characters from different backgrounds, readers develop a better understanding of human nature and social dynamics.

Despite these benefits, reading rates have been declining in many countries. [45] ___ This trend is particularly concerning given the well-established benefits of reading for both individuals and society as a whole.`,
    options: [
      'A. A study conducted by Yale University researchers in 2016 provided the first concrete evidence linking reading habits to longevity.',
      'B. Unlike watching television or scrolling through social media, reading requires active mental engagement.',
      'C. The rise of digital entertainment and social media has led many people, especially young adults, to read less frequently.',
      'D. From ancient philosophers to modern scientists, scholars have consistently praised the value of reading for intellectual and personal development.',
      'E. Research published in the journal Psychology of Aesthetics, Creativity, and the Arts found that people who read fiction score higher on tests of empathy.',
      'F. The study also found that reading books was more beneficial than reading newspapers or magazines.',
      'G. Experts recommend setting aside at least 30 minutes each day for reading to maintain cognitive health.',
    ],
    answers: ['D', 'A', 'B', 'E', 'C'],
  },
]

// 考研翻译题库（英语一：5 个句子翻译，每题 2 分；英语二：1 段翻译，10 分）
const kaoyanTranslationBank1 = [
  {
    sourceText: 'Translate the following sentences from English to Chinese.',
    sentences: [
      { en: 'The rapid development of artificial intelligence has raised profound questions about the nature of human intelligence and creativity.', cn: '人工智能的快速发展引发了关于人类智能和创造力本质的深刻问题。' },
      { en: 'While technology has improved many aspects of our lives, it has also created new challenges that previous generations could not have anticipated.', cn: '虽然科技改善了我们的生活诸多方面，但也带来了前人无法预料的新挑战。' },
      { en: 'The ability to adapt to change is perhaps the most important skill one can develop in an era of rapid transformation.', cn: '在快速变革的时代，适应变化的能力或许是一个人能培养的最重要的技能。' },
      { en: 'Research suggests that people who maintain strong social connections tend to live longer and report higher levels of life satisfaction.', cn: '研究表明，保持紧密社会联系的人往往更长寿，且报告的生活满意度更高。' },
      { en: 'The government has implemented a series of policies aimed at reducing income inequality and promoting social mobility.', cn: '政府已实施一系列政策，旨在减少收入不平等并促进社会流动。' },
    ],
  },
]

// 考研写作题库
const kaoyanWritingBank1 = [
  {
    part: '小作文（应用文）',
    prompt: 'You are supposed to write an email to your professor, suggesting a topic for your graduation thesis and explaining why you are interested in it. You should write about 100 words.',
    referenceAnswer: `Dear Professor Smith,

I am writing to propose a topic for my graduation thesis: "The Impact of Artificial Intelligence on Employment Patterns in the Service Industry."

I chose this topic for several reasons. First, AI is rapidly transforming the service sector, and understanding its effects is both timely and significant. Second, my internship at a technology company exposed me to AI applications in customer service, sparking my interest in this area. Third, this research could provide practical insights for businesses and policymakers.

I would greatly appreciate your guidance on refining this topic and your suggestions for research methodology.

Best regards,
Li Ming`,
    wordLimit: 100,
  },
  {
    part: '大作文（图画作文）',
    prompt: 'Write an essay of 160-200 words based on the following picture. In your essay, you should 1) describe the picture briefly, 2) interpret its implied meaning, and 3) give your comments.',
    referenceAnswer: `The picture depicts a young man staring at his smartphone while walking on a busy street, completely oblivious to the beautiful scenery around him. This image serves as a powerful commentary on how modern technology, particularly smartphones, has come to dominate our lives and detach us from the real world.

The implied meaning is profound: in our digital age, we have become so absorbed in virtual connections that we often miss the genuine experiences happening right in front of us. While smartphones offer unprecedented convenience and connectivity, they also create a barrier between ourselves and our immediate surroundings, leading to what sociologists call "absent presence."

This phenomenon deserves serious reflection. While we cannot and should not reject technology, we must learn to use it more mindfully. We should periodically disconnect from our devices to reconnect with the physical world and the people around us. After all, life's most meaningful moments often occur not on our screens, but in the real world, if only we take the time to look up and notice them.`,
    wordLimit: 200,
  },
]

const kaoyanWritingBank2 = [
  {
    part: '小作文（应用文）',
    prompt: 'You are supposed to write a letter to a foreign friend, introducing a Chinese traditional festival. You should write about 100 words.',
    referenceAnswer: `Dear John,

I am delighted to introduce the Mid-Autumn Festival to you, one of the most important traditional festivals in China.

The festival falls on the 15th day of the 8th lunar month, when the moon is believed to be the fullest and brightest. Families gather together to enjoy mooncakes, a traditional pastry with various fillings, while admiring the moon. The festival symbolizes reunion and harmony, reflecting the Chinese value of family bonds.

The Mid-Autumn Festival has a history of over 1,300 years and was recently inscribed on the UNESCO Intangible Cultural Heritage list. I hope you can experience this wonderful festival in person someday.

Best wishes,
Li Ming`,
    wordLimit: 100,
  },
  {
    part: '大作文（图表作文）',
    prompt: 'Write an essay of 150 words based on the following chart, which shows the changes in the ways Chinese people read books from 2010 to 2020. In your essay, you should 1) describe the chart, 2) analyze the reasons, and 3) give your comments.',
    referenceAnswer: `The chart illustrates significant changes in Chinese people's reading habits from 2010 to 2020. The proportion of people reading printed books decreased from 65% to 35%, while those reading digital books surged from 20% to 60%, and audiobook readers grew from 5% to 25%.

Several factors account for this trend. First, the widespread use of smartphones and tablets has made digital books more accessible. Second, digital reading is more convenient and cost-effective compared to printed books. Third, busy modern lifestyles have driven people toward shorter, more fragmented reading formats.

In my opinion, while digital reading offers convenience, we should not abandon printed books entirely. Each format has its unique advantages, and a balanced approach to reading can help us gain knowledge more effectively while preserving the irreplaceable experience of holding a physical book.`,
    wordLimit: 150,
  },
]

// ============================================================
// 考研英语构建器
// ============================================================

// 构建考研英语完形填空
function buildKaoyanCloze(year: number): BankedClozeSection {
  const idx = year % clozeTestBank.length
  const src = clozeTestBank[idx]
  const parts = src.passage.split(/(\{\{\d+\}\})/g)
  let blankNum = 1
  const questions: Question[] = src.questions.map((q) => {
    const num = blankNum++
    return {
      id: `q-cloze-${num}`,
      type: 'bankedCloze' as const,
      number: num,
      stem: `第 ${num} 题`,
      options: q.o.map((t, j) => ({ key: ['A', 'B', 'C', 'D'][j], text: t })),
      answer: q.a,
      explanation: q.ex,
      points: 0.5,
    }
  })
  return {
    id: 'kaoyan-cloze',
    passage: parts.map((p) => {
      const m = p.match(/\{\{(\d+)\}\}/)
      return m ? `____` : p
    }).join(''),
    wordBank: [],
    questions,
  }
}

// 构建考研英语阅读 A（4 篇 × 5 题 = 20 题）
function buildKaoyanReadingA(year: number): ReadingPassage[] {
  const passages: ReadingPassage[] = []
  let qNum = 1
  // 4 篇文章，从 kaoyanReadingBank 循环取
  for (let i = 0; i < 4; i++) {
    const rp = kaoyanReadingBank[(year + i) % kaoyanReadingBank.length]
    const questions: Question[] = rp.qs.map((q) => ({
      id: `q-readingA-${qNum}`,
      type: 'reading' as const,
      number: qNum++,
      stem: q.q,
      options: q.o.map((t, j) => ({ key: ['A', 'B', 'C', 'D'][j], text: t })),
      answer: q.a,
      explanation: q.ex,
      points: 2,
    }))
    passages.push({
      id: `kaoyan-readingA-${i}`,
      title: rp.title,
      passage: rp.passage,
      questions,
      vocabulary: [],
      goodSentences: [],
    })
  }
  return passages
}

// 构建考研英语阅读 B（新题型，5 题）
function buildKaoyanReadingB(year: number): MatchingSection {
  const src = kaoyanNewTypeBank[year % kaoyanNewTypeBank.length]
  const questions: Question[] = src.options.map((opt, i) => {
    const num = 41 + i
    const answerLetter = src.answers[i]
    const answerIdx = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].indexOf(answerLetter)
    return {
      id: `q-readingB-${i}`,
      type: 'matching' as const,
      number: num,
      stem: `第 ${num} 题空白处应填入：`,
      options: src.options.map((text, j) => ({
        key: ['A', 'B', 'C', 'D', 'E', 'F', 'G'][j],
        text,
      })),
      answer: answerLetter,
      explanation: `第 ${num} 题答案为 ${answerLetter}。${src.options[answerIdx]}`,
      points: 2,
    }
  })
  return {
    id: 'kaoyan-readingB',
    passage: src.passage,
    paragraphLabels: src.options.map((_, i) => ['A', 'B', 'C', 'D', 'E', 'F', 'G'][i]),
    questions,
  }
}

// 构建考研英语翻译（英语一：5 句翻译）
function buildKaoyanTranslation1(year: number): TranslationSection {
  const src = kaoyanTranslationBank1[0]
  return {
    id: 'kaoyan-translation',
    sourceText: src.sentences.map((s, i) => `${i + 1}. ${s.en}`).join('\n\n'),
    referenceAnswer: src.sentences.map((s, i) => `${i + 1}. ${s.cn}`).join('\n\n'),
    keyPoints: [
      '注意长难句的语法结构分析',
      '专有名词和术语需准确翻译',
      '注意中英文语序差异',
      '被动语态转主动语态的处理',
    ],
  }
}

// 构建考研英语写作
function buildKaoyanWriting(category: ExamCategory, year: number): WritingSection {
  const bank = category === 'kaoyan1' ? kaoyanWritingBank1 : kaoyanWritingBank2
  const idx = year % bank.length
  const src = bank[idx]
  return {
    id: 'kaoyan-writing',
    prompt: src.prompt,
    outline: src.part,
    referenceAnswer: src.referenceAnswer,
    wordLimit: src.wordLimit,
  }
}

// 构建考研英语试卷
export function buildKaoyanExam(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December',
  setNumber: 1 | 2 | 3 = 1
): ExamPaper {
  const titles: Record<string, string> = {
    kaoyan1: '考研英语（一）',
    kaoyan2: '考研英语（二）',
  }

  return {
    id: `${category}-${year}-${season}-${setNumber}`,
    category,
    year,
    season,
    setNumber,
    title: `${titles[category]} ${year}年真题`,
    totalScore: 100,
    durationMin: 180,
    listening: [],  // 考研英语没有听力
    reading: buildKaoyanReadingA(year),
    bankedCloze: buildKaoyanCloze(year),
    matching: buildKaoyanReadingB(year),
    translation: buildKaoyanTranslation1(year),
    writing: buildKaoyanWriting(category, year),
  }
}

// ============================================================
// 听力段落构建器
// ============================================================
function buildListeningSection(category: ExamCategory, year: number, setNum: number): ListeningPassage[] {
  const passages: ListeningPassage[] = []
  let qNum = 1

  const newsStart = (setNum * 3 + year) % listeningBank.news.length
  const convStart = (setNum * 2 + year) % listeningBank.conversations.length
  const passageIdx = (setNum + year) % listeningBank.passages.length

  // 短篇新闻 3 段
  for (let i = 0; i < 3; i++) {
    const news = listeningBank.news[(newsStart + i) % listeningBank.news.length]
    passages.push({
      id: `l-news-${i}`,
      title: news.title,
      audioUrl: getAudioUrl(category, setNum * 3 + i),
      transcript: news.transcript,
      durationSec: 90,
      questions: news.qs.map((q, qi) => ({
        id: `q-${qNum + qi}`,
        type: 'listening' as const,
        number: qNum + qi,
        stem: q.q,
        options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
        answer: q.a,
        explanation: q.ex,
        keywords: q.kw,
        points: 7.1,
      })),
      vocabulary: news.vocab,
      goodSentences: news.good,
    })
    qNum += 3
  }

  // 长对话 2 段
  for (let i = 0; i < 2; i++) {
    const conv = listeningBank.conversations[(convStart + i) % listeningBank.conversations.length]
    passages.push({
      id: `l-conv-${i}`,
      title: conv.title,
      audioUrl: getAudioUrl(category, setNum * 2 + i + 12),
      transcript: conv.transcript,
      durationSec: 180,
      questions: conv.qs.map((q, qi) => ({
        id: `q-${qNum + qi}`,
        type: 'listening' as const,
        number: qNum + qi,
        stem: q.q,
        options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
        answer: q.a,
        explanation: q.ex,
        keywords: q.kw,
        points: 7.1,
      })),
      vocabulary: conv.vocab,
      goodSentences: conv.good,
    })
    qNum += 4
  }

  // 短文听力 1 段
  const passage = listeningBank.passages[passageIdx]
  passages.push({
    id: 'l-passage-0',
    title: passage.title,
    audioUrl: getAudioUrl(category, setNum + 18),
    transcript: passage.transcript,
    durationSec: 240,
    questions: passage.qs.map((q, qi) => ({
      id: `q-${qNum + qi}`,
      type: 'listening' as const,
      number: qNum + qi,
      stem: q.q,
      options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
      answer: q.a,
      explanation: q.ex,
      keywords: q.kw,
      points: 7.1,
    })),
    vocabulary: passage.vocab,
    goodSentences: passage.good,
  })

  return passages
}

// 阅读构建器
function buildReadingSection(category: ExamCategory, year: number, setNum: number): ReadingPassage[] {
  const passages: ReadingPassage[] = []
  let qNum = 26
  const start = (setNum * 2 + year) % readingBank.length

  for (let i = 0; i < 2; i++) {
    const rp = readingBank[(start + i) % readingBank.length]
    const questions: Question[] = rp.qs.map((q, qi) => ({
      id: `q-${qNum + qi}`,
      type: 'reading' as const,
      number: qNum + qi,
      stem: q.q,
      options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
      answer: q.a,
      explanation: q.ex,
      keywords: q.kw,
      points: 14.2,
    }))
    passages.push({
      id: `r-passage-${i}`,
      title: rp.title,
      passage: rp.passage,
      questions,
      vocabulary: rp.vocab,
      goodSentences: rp.good,
    })
    qNum += rp.qs.length
  }

  return passages
}

// 选词填空
function buildBankedCloze(year: number, setNum: number): BankedClozeSection {
  const idx = (setNum + year) % clozeBank.length
  const src = clozeBank[idx]
  const questions: Question[] = src.answers.map((ans, i) => ({
    id: `q-bc-${i}`,
    type: 'bankedCloze' as const,
    number: 36 + i,
    stem: `Blank ${36 + i}`,
    options: src.wordBank.map((w, j) => ({ key: String.fromCharCode(65 + j), text: w })),
    answer: String.fromCharCode(65 + src.wordBank.indexOf(ans)),
    explanation: `【答案】${String.fromCharCode(65 + src.wordBank.indexOf(ans))}。根据上下文语境，该空应填入 "${ans}"。结合前后文的逻辑关系和语法结构，该词在意思和词性上最符合此处要求。其他选项的词义或词性与语境不符。`,
    points: 3.55,
  }))

  return {
    id: 'banked-cloze',
    passage: src.passage,
    wordBank: src.wordBank,
    questions,
  }
}

// 长篇阅读
function buildMatching(year: number, setNum: number): MatchingSection {
  const idx = (setNum + year) % matchingBank.length
  const src = matchingBank[idx]
  const questions: Question[] = src.statements.map((s, i) => ({
    id: `q-m-${i}`,
    type: 'matching' as const,
    number: 46 + i,
    stem: s,
    options: src.paragraphLabels.map((l) => ({ key: l, text: `Paragraph ${l}` })),
    answer: src.answers[i],
    explanation: `【答案】${src.answers[i]}。该句子的关键信息与段落 ${src.answers[i]} 的内容相匹配。请仔细比对句子中的关键词与原文段落的具体表述。`,
    points: 1,
  }))

  return {
    id: 'matching',
    passage: src.passage,
    paragraphLabels: src.paragraphLabels,
    questions,
  }
}

// 翻译
function buildTranslation(year: number, category: ExamCategory, setNum: number): TranslationSection {
  const idx = (year + setNum + (category === 'cet4' ? 0 : category === 'cet6' ? 1 : 2)) % translationBank.length
  return { id: 'translation', ...translationBank[idx] }
}

// 写作
function buildWriting(year: number, category: ExamCategory, setNum: number): WritingSection {
  const idx = (year + setNum + (category === 'cet4' ? 0 : category === 'cet6' ? 1 : 2)) % writingBank.length
  return { id: 'writing', ...writingBank[idx] }
}

// 完整试卷构建器
export function buildExam(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December',
  setNumber: 1 | 2 | 3 = 1
): ExamPaper {
  // 考研英语使用专属构建器（无听力，含完形填空+阅读A+阅读B+翻译+写作）
  if (category === 'kaoyan1' || category === 'kaoyan2') {
    return buildKaoyanExam(category, year, season, setNumber)
  }

  const titles: Record<ExamCategory, string> = {
    cet4: '大学英语四级',
    cet6: '大学英语六级',
    kaoyan1: '考研英语（一）',
    kaoyan2: '考研英语（二）',
  }

  const durations: Record<ExamCategory, number> = {
    cet4: 130,
    cet6: 130,
    kaoyan1: 180,
    kaoyan2: 180,
  }

  const setLabel = setNumber > 1 ? `（第${setNumber}套）` : ''

  return {
    id: `${category}-${year}-${season}-${setNumber}`,
    category,
    year,
    season,
    setNumber,
    title: `${titles[category]} ${year}年${season === 'June' ? '6' : '12'}月真题${setLabel}`,
    totalScore: 710,
    durationMin: durations[category],
    listening: buildListeningSection(category, year, setNumber),
    reading: buildReadingSection(category, year, setNumber),
    bankedCloze: buildBankedCloze(year, setNumber),
    matching: buildMatching(year, setNumber),
    translation: buildTranslation(year, category, setNumber),
    writing: buildWriting(year, category, setNumber),
  }
}

// ============================================================
// 笔试专项训练（按组轮换的专项题库，不对应某年真题）
// ============================================================
export const WRITTEN_PRACTICE_GROUPS: Record<ExamCategory, number> = {
  cet4: 5,
  cet6: 5,
  kaoyan1: 2,
  kaoyan2: 2,
}

export type WrittenSectionKey = 'cloze' | 'matching' | 'reading' | 'translation' | 'writing'

export interface WrittenModuleInfo {
  key: WrittenSectionKey
  label: string
  en: string
  bankSize: number   // 题库中独立素材数量
  perPaper: number   // 每组训练中出现的数量
}

export function getWrittenModules(category: ExamCategory): WrittenModuleInfo[] {
  const isKaoyan = category === 'kaoyan1' || category === 'kaoyan2'
  if (isKaoyan) {
    return [
      { key: 'cloze', label: '英语知识运用（完形填空）', en: 'Use of English', bankSize: clozeTestBank.length, perPaper: 1 },
      { key: 'reading', label: '阅读理解 Part A', en: 'Reading Part A', bankSize: kaoyanReadingBank.length, perPaper: kaoyanReadingBank.length },
      { key: 'matching', label: '阅读理解 Part B（新题型）', en: 'Reading Part B', bankSize: kaoyanNewTypeBank.length, perPaper: 1 },
      { key: 'translation', label: '英译汉', en: 'Translation', bankSize: kaoyanTranslationBank1.length, perPaper: 1 },
      { key: 'writing', label: '写作 Part A + Part B', en: 'Writing', bankSize: kaoyanWritingBank1.length, perPaper: 1 },
    ]
  }
  return [
    { key: 'cloze', label: '选词填空', en: 'Banked Cloze', bankSize: clozeBank.length, perPaper: 1 },
    { key: 'matching', label: '长篇阅读（段落匹配）', en: 'Section Matching', bankSize: matchingBank.length, perPaper: 1 },
    { key: 'reading', label: '仔细阅读', en: 'Careful Reading', bankSize: readingBank.length, perPaper: 2 },
    { key: 'translation', label: '段落翻译', en: 'Translation', bankSize: translationBank.length, perPaper: 1 },
    { key: 'writing', label: '短文写作', en: 'Writing', bankSize: writingBank.length, perPaper: 1 },
  ]
}

export function normalizeWrittenGroup(category: ExamCategory, group: number): number {
  const max = WRITTEN_PRACTICE_GROUPS[category]
  return Math.min(Math.max(1, Math.round(group)), max)
}

// 构建一组笔试专项训练：不含听力，各题型从专项题库中按组号取材（起始章节由 store 决定）
export function buildWrittenPractice(category: ExamCategory, group: number): ExamPaper {
  const g = normalizeWrittenGroup(category, group)
  const base = buildExam(category, 2000 + g, 'June', 1)
  const isKaoyan = category === 'kaoyan1' || category === 'kaoyan2'
  return {
    ...base,
    id: `written-${category}-g${g}`,
    title: `${categoryMeta[category].title} · 笔试专项训练 第 ${g} 组`,
    practiceKind: 'written' as const,
    variant: g,
    durationMin: isKaoyan ? 150 : 110,
    listening: [],
  }
}
