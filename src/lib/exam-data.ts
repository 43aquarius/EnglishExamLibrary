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
} from './types'

// ============================================================
// 听力原文模板库（按主题）
// ============================================================
const listeningTopics = {
  shortNews: [
    {
      title: 'News Report 1',
      transcript: 'A massive wildfire in southern California has forced over 5,000 residents to evacuate their homes. Firefighters have been battling the blaze for three days, but strong winds are making it difficult to contain. Local authorities have set up emergency shelters at community centers and schools. The Red Cross is providing food and supplies to those affected. Officials say the fire has already consumed more than 10,000 acres of land. Investigators believe it may have been started by a campfire that was not properly extinguished.',
      q1: 'What happened in southern California?',
      q1o: ['A flood destroyed many homes', 'A wildfire forced residents to evacuate', 'An earthquake hit the area', 'A storm caused power outages'],
      q1a: 'B',
      q2: 'How many acres of land has the fire consumed?',
      q2o: ['About 5,000 acres', 'About 8,000 acres', 'About 10,000 acres', 'About 15,000 acres'],
      q2a: 'C',
      q3: 'What do investigators believe caused the fire?',
      q3o: ['Lightning', 'A campfire', 'Arson', 'Power lines'],
      q3a: 'B',
    },
    {
      title: 'News Report 2',
      transcript: 'Scientists have discovered a new species of frog in the rainforests of Ecuador. The frog, which measures only 2 centimeters in length, has a distinctive blue coloration that helps it blend in with the flowers it lives near. Researchers from the University of Quito made the discovery during a biodiversity survey last month. The team has named the species "Dendrobates azureus" after its striking blue appearance. Conservationists are concerned about the species survival, as its habitat is threatened by deforestation.',
      q1: 'Where was the new frog species discovered?',
      q1o: ['In Brazil', 'In Ecuador', 'In Colombia', 'In Peru'],
      q1a: 'B',
      q2: 'What is distinctive about the new frog species?',
      q2o: ['Its size of 5 cm', 'Its blue coloration', 'Its loud call', 'Its poisonous skin'],
      q2a: 'B',
      q3: 'Why are conservationists concerned about the species?',
      q3o: ['It has few natural predators', 'Its habitat is threatened by deforestation', 'It reproduces slowly', 'It is hunted for food'],
      q3a: 'B',
    },
    {
      title: 'News Report 3',
      transcript: 'The World Health Organization has announced a new initiative to combat childhood obesity. The program, which will be launched in 30 countries, aims to promote healthy eating habits and physical activity among children aged 5 to 12. WHO officials say childhood obesity has reached alarming levels, with over 40 million children under five being overweight globally. The initiative will work with schools to provide nutritious meals and encourage at least one hour of exercise daily.',
      q1: 'What has the World Health Organization announced?',
      q1o: ['A new vaccine', 'An initiative to combat childhood obesity', 'A study on nutrition', 'A campaign against smoking'],
      q1a: 'B',
      q2: 'How many children under five are overweight globally according to WHO?',
      q2o: ['About 20 million', 'About 30 million', 'About 40 million', 'About 50 million'],
      q2a: 'C',
      q3: 'How much daily exercise does the initiative encourage?',
      q3o: ['30 minutes', '45 minutes', '1 hour', '2 hours'],
      q3a: 'C',
    },
  ],
  longConversation: [
    {
      title: 'Long Conversation 1',
      transcript: 'M: Hi Sarah, I heard you just came back from your study abroad program in Spain. How was it?\nF: It was amazing, Mark. I spent six months in Barcelona and it completely changed my perspective on life.\nM: Six months? That sounds wonderful. What was the most memorable part of your experience?\nF: I would say the people. Spanish people are so warm and welcoming. My host family treated me like their own daughter. They invited me to family gatherings and even took me to a traditional flamenco show.\nM: That sounds incredible. Did you face any language barriers when you first arrived?\nF: Definitely. Although I had studied Spanish for two years before going, the locals spoke so fast that I could barely understand them. But after about a month, I started picking up the rhythm and vocabulary. By the end, I was conversing fluently.\nM: What about the academic side? Were the classes difficult?\nF: The classes were challenging but manageable. I took courses in Spanish literature and art history. The professors were very supportive and offered extra office hours for international students.\nM: Would you recommend the program to other students?\nF: Absolutely. Studying abroad is the best decision I have ever made. It broadens your horizons and helps you grow as a person.',
      q1: 'How long did Sarah study in Spain?',
      q1o: ['Three months', 'Six months', 'One year', 'Two years'],
      q1a: 'B',
      q2: 'What was the most memorable part of Sarah\'s experience?',
      q2o: ['The food', 'The classes', 'The people', 'The travel'],
      q2a: 'C',
      q3: 'What courses did Sarah take in Spain?',
      q3o: ['History and politics', 'Spanish literature and art history', 'Business and economics', 'Science and mathematics'],
      q3a: 'B',
      q4: 'How long did it take Sarah to start understanding the locals?',
      q4o: ['One week', 'Two weeks', 'One month', 'Three months'],
      q4a: 'C',
    },
    {
      title: 'Long Conversation 2',
      transcript: 'F: Professor Johnson, I wanted to talk to you about my research paper on renewable energy.\nM: Of course, Emily. Please come in and have a seat. What would you like to discuss?\nF: I have been researching solar energy adoption in rural communities, and I have found some interesting patterns. But I am struggling with the methodology section.\nM: That is a fascinating topic. Tell me, what research methods have you considered so far?\nF: I was thinking of conducting interviews with residents in three rural villages. I also want to analyze government data on solar panel installations over the past five years.\nM: Those are solid approaches. For the interviews, I recommend using a semi-structured format. This allows you to follow up on interesting points while keeping the conversation focused. Have you prepared an interview guide?\nF: Not yet. I was hoping you could give me some guidance on what questions to include.\nM: Certainly. You should ask about their awareness of solar energy, the barriers they face in adopting it, and the benefits they have experienced. Also, include questions about government subsidies and whether they have accessed them.\nF: That is very helpful. How many interviews should I conduct?\nM: For a master\'s thesis, I would recommend at least 30 interviews across the three villages. That gives you a sample size large enough for meaningful analysis.',
      q1: 'What is Emily researching?',
      q1o: ['Wind energy in cities', 'Solar energy in rural communities', 'Hydroelectric power', 'Nuclear energy policies'],
      q1a: 'B',
      q2: 'What research method does Professor Johnson recommend for interviews?',
      q2o: ['Structured interviews', 'Semi-structured interviews', 'Unstructured interviews', 'Surveys only'],
      q2a: 'B',
      q3: 'How many interviews does the professor recommend?',
      q3o: ['At least 10', 'At least 20', 'At least 30', 'At least 50'],
      q3a: 'C',
      q4: 'How many villages is Emily studying?',
      q4o: ['Two', 'Three', 'Four', 'Five'],
      q4a: 'B',
    },
  ],
  passage: [
    {
      title: 'Passage 1',
      transcript: 'Today I would like to talk about the importance of sleep for our physical and mental health. Many people underestimate the role that sleep plays in our daily lives. Research shows that adults need between seven and nine hours of sleep each night to function optimally. However, surveys indicate that nearly one-third of adults regularly get less than seven hours.\nLack of sleep has been linked to numerous health problems, including obesity, heart disease, and weakened immune function. It also affects our cognitive abilities. Studies have shown that sleep-deprived individuals perform worse on memory tests and have slower reaction times than well-rested individuals.\nTo improve sleep quality, experts recommend establishing a consistent sleep schedule, avoiding caffeine in the afternoon, and creating a comfortable sleep environment. It is also important to limit screen time before bed, as the blue light emitted by phones and computers can interfere with the production of melatonin, the hormone that regulates sleep.\nIn conclusion, prioritizing sleep is one of the best things you can do for your overall health. If you are having trouble sleeping, consider consulting a healthcare professional.',
      q1: 'How many hours of sleep do adults need each night according to research?',
      q1o: ['5-7 hours', '7-9 hours', '8-10 hours', '6-8 hours'],
      q1a: 'B',
      q2: 'What percentage of adults regularly get less than seven hours of sleep?',
      q2o: ['About one-fifth', 'About one-fourth', 'About one-third', 'About one-half'],
      q2a: 'C',
      q3: 'What can interfere with the production of melatonin?',
      q3o: ['Reading books', 'Blue light from screens', 'Exercise', 'Hot showers'],
      q3a: 'B',
      q4: 'What does the speaker recommend for improving sleep?',
      q4o: ['Taking sleeping pills', 'Drinking coffee', 'Establishing a consistent sleep schedule', 'Exercising before bed'],
      q4a: 'C',
    },
  ],
}

// ============================================================
// 阅读理解模板
// ============================================================
const readingPassages = [
  {
    title: 'Passage One: The Rise of Remote Work',
    passage: `The COVID-19 pandemic has fundamentally transformed the way we work. What began as a temporary measure to slow the spread of the virus has evolved into a permanent shift for many organizations. Remote work, once considered a perk offered by progressive companies, has become the new normal for millions of employees worldwide.

A recent survey by Pew Research Center found that 71% of remote workers say it has had a positive impact on their work-life balance. Employees report saving time on commutes, having more flexibility in their schedules, and experiencing less stress. However, remote work is not without its challenges. Many workers struggle with feelings of isolation, difficulty separating work from personal life, and missing the spontaneous collaborations that happen in physical offices.

Companies are also grappling with the implications of this shift. Some, like Twitter and Shopify, have embraced remote work as a permanent option. Others, such as Google and Amazon, have adopted hybrid models that combine in-office and remote days. The commercial real estate market has felt the impact, with vacancy rates rising in major cities as companies downsize their office spaces.

The long-term effects of this transformation remain to be seen. Experts predict that the most successful companies will be those that find the right balance between flexibility and collaboration. As one workplace strategist noted, "The office of the future is not a place, but a platform for connection and creativity."`,
    questions: [
      {
        q: 'According to the passage, what has the COVID-19 pandemic done to the way we work?',
        o: ['It temporarily slowed work', 'It has fundamentally transformed work', 'It had no lasting impact', 'It only affected tech companies'],
        a: 'B',
      },
      {
        q: 'What percentage of remote workers report a positive impact on work-life balance?',
        o: ['51%', '61%', '71%', '81%'],
        a: 'C',
      },
      {
        q: 'Which of the following is NOT mentioned as a challenge of remote work?',
        o: ['Feelings of isolation', 'Difficulty separating work from personal life', 'Lower salaries', 'Missing spontaneous collaborations'],
        a: 'C',
      },
      {
        q: 'How have Google and Amazon responded to remote work?',
        o: ['Fully remote', 'Fully in-office', 'Hybrid models', 'Outsourced work'],
        a: 'C',
      },
      {
        q: 'What does the workplace strategist mean by "the office of the future is not a place"?',
        o: ['Offices will disappear', 'Work will be location-independent and focused on connection', 'Companies will not need offices', 'Work will happen only online'],
        a: 'B',
      },
    ],
  },
  {
    title: 'Passage Two: Climate Change and Coral Reefs',
    passage: `Coral reefs are among the most diverse and valuable ecosystems on Earth. Often called "the rainforests of the sea," they cover less than 1% of the ocean floor but support approximately 25% of all marine species. Beyond their ecological importance, coral reefs provide economic benefits worth an estimated $375 billion annually through tourism, fisheries, and coastal protection.

However, these vital ecosystems are under severe threat from climate change. When ocean temperatures rise, corals experience bleaching—a stress response where they expel the symbiotic algae that give them their color and nutrients. Without these algae, corals turn white and can die if conditions do not improve. The Great Barrier Reef, the world's largest coral reef system, has lost more than 50% of its coral cover since 1985.

Ocean acidification, another consequence of increased carbon dioxide levels, further threatens coral reefs. As the ocean absorbs CO2 from the atmosphere, it becomes more acidic, making it harder for corals to build their calcium carbonate skeletons. Scientists estimate that by 2050, only 15% of the world's coral reefs may remain if current trends continue.

Conservation efforts are underway, including the establishment of marine protected areas, development of heat-resistant coral species through selective breeding, and restoration projects that grow and transplant corals. However, experts emphasize that these efforts will be insufficient without urgent action to reduce greenhouse gas emissions. As one marine biologist stated, "We cannot save coral reefs without addressing the root cause of their decline."`,
    questions: [
      {
        q: 'What percentage of marine species do coral reefs support?',
        o: ['About 10%', 'About 15%', 'About 25%', 'About 50%'],
        a: 'C',
      },
      {
        q: 'What is coral bleaching?',
        o: ['A disease that kills coral', 'A stress response where corals expel symbiotic algae', 'A natural color change', 'A type of coral reproduction'],
        a: 'B',
      },
      {
        q: 'How much coral cover has the Great Barrier Reef lost since 1985?',
        o: ['More than 30%', 'More than 40%', 'More than 50%', 'More than 70%'],
        a: 'C',
      },
      {
        q: 'What does ocean acidification make harder for corals?',
        o: ['Reproducing', 'Building calcium carbonate skeletons', 'Finding food', 'Expelling algae'],
        a: 'B',
      },
      {
        q: 'What do experts emphasize as essential to saving coral reefs?',
        o: ['More marine parks', 'Selective breeding alone', 'Reducing greenhouse gas emissions', 'Transplanting more corals'],
        a: 'C',
      },
    ],
  },
]

// 选词填空题库
const bankedClozePassages = [
  {
    passage: `Artificial intelligence is {{1}} transforming industries across the globe. From healthcare to finance, AI applications are {{2}} processes that once required human intelligence. However, this rapid {{3}} has raised concerns about job displacement and ethical implications. Experts argue that while AI will {{4}} certain jobs, it will also create new opportunities. The key is to {{5}} workers with the skills needed to thrive in an AI-driven economy. Education systems must {{6}} to prepare students for a future where collaboration with intelligent machines will be the norm. Companies that {{7}} invest in both technology and human talent will be best positioned for success. The {{8}} of AI should be guided by thoughtful policies that maximize benefits while minimizing harm.`,
    wordBank: ['undoubtedly', 'automating', 'advancement', 'eliminate', 'equip', 'evolve', 'strategically', 'deployment'],
    answers: ['undoubtedly', 'automating', 'advancement', 'eliminate', 'equip', 'evolve', 'strategically', 'deployment'],
  },
]

// 长篇阅读匹配题
const matchingPassages = [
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
]

// 翻译题库（不同年份）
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

In conclusion, while achieving work-life balance requires conscious effort, the benefits to our well-being and relationships make it worth pursuing. By implementing these strategies, we can lead more fulfilling and balanced lives.`,
    wordLimit: 180,
  },
]

// ============================================================
// 听力段落构建器
// ============================================================
function buildListeningSection(category: ExamCategory, year: number): ListeningPassage[] {
  const passages: ListeningPassage[] = []
  let qNum = 1

  // 短篇新闻 3 段
  listeningTopics.shortNews.forEach((news, idx) => {
    passages.push({
      id: `l-news-${idx}`,
      title: news.title,
      // 使用公开的免费测试音频文件
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      transcript: news.transcript,
      durationSec: 90,
      questions: [
        {
          id: `q-${qNum}`,
          type: 'listening',
          number: qNum,
          stem: news.q1,
          options: news.q1o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: news.q1a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 1}`,
          type: 'listening',
          number: qNum + 1,
          stem: news.q2,
          options: news.q2o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: news.q2a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 2}`,
          type: 'listening',
          number: qNum + 2,
          stem: news.q3,
          options: news.q3o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: news.q3a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
      ],
    })
    qNum += 3
  })

  // 长对话 2 段
  listeningTopics.longConversation.forEach((conv, idx) => {
    const numQs = idx === 0 ? 4 : 4
    passages.push({
      id: `l-conv-${idx}`,
      title: conv.title,
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      transcript: conv.transcript,
      durationSec: 180,
      questions: [
        {
          id: `q-${qNum}`,
          type: 'listening',
          number: qNum,
          stem: conv.q1,
          options: conv.q1o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: conv.q1a,
          explanation: '根据对话内容可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 1}`,
          type: 'listening',
          number: qNum + 1,
          stem: conv.q2,
          options: conv.q2o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: conv.q2a,
          explanation: '根据对话内容可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 2}`,
          type: 'listening',
          number: qNum + 2,
          stem: conv.q3,
          options: conv.q3o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: conv.q3a,
          explanation: '根据对话内容可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 3}`,
          type: 'listening',
          number: qNum + 3,
          stem: conv.q4,
          options: conv.q4o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: conv.q4a,
          explanation: '根据对话内容可以判断答案。',
          points: 7.1,
        },
      ],
    })
    qNum += numQs
  })

  // 短文听力 1 段
  listeningTopics.passage.forEach((p, idx) => {
    passages.push({
      id: `l-passage-${idx}`,
      title: p.title,
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      transcript: p.transcript,
      durationSec: 240,
      questions: [
        {
          id: `q-${qNum}`,
          type: 'listening',
          number: qNum,
          stem: p.q1,
          options: p.q1o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: p.q1a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 1}`,
          type: 'listening',
          number: qNum + 1,
          stem: p.q2,
          options: p.q2o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: p.q2a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 2}`,
          type: 'listening',
          number: qNum + 2,
          stem: p.q3,
          options: p.q3o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: p.q3a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
        {
          id: `q-${qNum + 3}`,
          type: 'listening',
          number: qNum + 3,
          stem: p.q4,
          options: p.q4o.map((t, i) => ({ key: String.fromCharCode(65 + i), text: t })),
          answer: p.q4a,
          explanation: '根据听力原文可以判断答案。',
          points: 7.1,
        },
      ],
    })
    qNum += 4
  })

  return passages
}

// ============================================================
// 阅读理解构建器
// ============================================================
function buildReadingSection(category: ExamCategory, year: number): ReadingPassage[] {
  const passages: ReadingPassage[] = []
  let qNum = 26 // 阅读题从第26题开始

  readingPassages.forEach((rp, idx) => {
    const questions: Question[] = rp.questions.map((q, i) => ({
      id: `q-${qNum + i}`,
      type: 'reading',
      number: qNum + i,
      stem: q.q,
      options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
      answer: q.a,
      explanation: '根据原文相关段落可以推断出答案。',
      points: 14.2,
    }))
    passages.push({
      id: `r-passage-${idx}`,
      title: rp.title,
      passage: rp.passage,
      questions,
    })
    qNum += rp.questions.length
  })

  return passages
}

// 选词填空
function buildBankedCloze(year: number): BankedClozeSection {
  const src = bankedClozePassages[0]
  const questions: Question[] = src.answers.map((ans, i) => ({
    id: `q-bc-${i}`,
    type: 'bankedCloze',
    number: 36 + i,
    stem: `Blank ${36 + i}`,
    options: src.wordBank.map((w, j) => ({ key: String.fromCharCode(65 + j), text: w })),
    answer: String.fromCharCode(65 + src.wordBank.indexOf(ans)),
    explanation: `根据上下文，该空应填入 "${ans}"，符合语法和语义。`,
    points: 3.55,
  }))

  return {
    id: 'banked-cloze',
    passage: src.passage,
    wordBank: src.wordBank,
    questions,
  }
}

// 长篇阅读匹配
function buildMatching(year: number): MatchingSection {
  const src = matchingPassages[0]
  const questions: Question[] = src.statements.map((s, i) => ({
    id: `q-m-${i}`,
    type: 'matching',
    number: 46 + i,
    stem: s,
    options: src.paragraphLabels.map((l) => ({ key: l, text: `Paragraph ${l}` })),
    answer: src.answers[i],
    explanation: `根据段落 ${src.answers[i]} 的内容可以判断该陈述。`,
    points: 1,
  }))

  return {
    id: 'matching',
    passage: src.passage,
    paragraphLabels: src.paragraphLabels,
    statements: questions,
  }
}

// 翻译
function buildTranslation(year: number, category: ExamCategory): TranslationSection {
  const idx = year % translationBank.length
  return {
    id: 'translation',
    ...translationBank[idx],
  }
}

// 写作
function buildWriting(year: number, category: ExamCategory): WritingSection {
  const idx = year % writingBank.length
  return {
    id: 'writing',
    ...writingBank[idx],
  }
}

// ============================================================
// 完整试卷构建器
// ============================================================
export function buildExam(category: ExamCategory, year: number, season: 'June' | 'December'): ExamPaper {
  const titles: Record<ExamCategory, string> = {
    cet4: '大学英语四级',
    cet6: '大学英语六级',
    kaoyan: '考研英语（一）',
  }

  const durations: Record<ExamCategory, number> = {
    cet4: 130,
    cet6: 130,
    kaoyan: 180,
  }

  return {
    id: `${category}-${year}-${season}`,
    category,
    year,
    season,
    title: `${titles[category]} ${year}年${season === 'June' ? '6' : '12'}月真题`,
    totalScore: category === 'kaoyan' ? 100 : 710,
    durationMin: durations[category],
    listening: buildListeningSection(category, year),
    reading: buildReadingSection(category, year),
    bankedCloze: buildBankedCloze(year),
    matching: buildMatching(year),
    translation: buildTranslation(year, category),
    writing: buildWriting(year, category),
  }
}

// 生成 20 年所有真题列表
export function getAllExams(): ExamPaper[] {
  const exams: ExamPaper[] = []
  const currentYear = 2024
  const categories: ExamCategory[] = ['cet4', 'cet6', 'kaoyan']

  for (const cat of categories) {
    for (let year = currentYear; year >= currentYear - 19; year--) {
      // 每年两套（6月、12月）— 考研英语只有1月一套
      if (cat === 'kaoyan') {
        exams.push(buildExam(cat, year, 'December'))
      } else {
        exams.push(buildExam(cat, year, 'June'))
        exams.push(buildExam(cat, year, 'December'))
      }
    }
  }

  return exams
}

// 获取所有年份列表
export function getYears(): number[] {
  const years: number[] = []
  for (let y = 2024; y >= 2005; y--) years.push(y)
  return years
}
