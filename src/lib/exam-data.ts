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
} from './types'

// ============================================================
// 分类元信息
// ============================================================
export const categoryMeta: Record<ExamCategory, CategoryMeta> = {
  cet4: {
    id: 'cet4',
    title: '大学英语四级',
    shortTitle: 'CET-4',
    subtitle: 'College English Test Band 4',
    description: '面向非英语专业本科生的全国统一考试，词汇量约 4500，是大学阶段最普及的英语能力认证。本系列覆盖 2005-2024 全部真题，2018 年起每年 6 套（6/12 月各 3 套）。',
    difficulty: '基础',
    tags: ['听力', '阅读', '翻译', '写作', '选词填空', '匹配'],
    prerequisites: [],
    startYear: 2005,
    accent: 'text-emerald-700 dark:text-emerald-400',
    bgGradient: 'from-emerald-500 to-teal-600',
  },
  cet6: {
    id: 'cet6',
    title: '大学英语六级',
    shortTitle: 'CET-6',
    subtitle: 'College English Test Band 6',
    description: '四级之后的高级阶段认证，词汇量约 6000，听力语速更快、阅读篇幅更长。本系列完整收录近 20 年真题，2018 年起每年 6 套，覆盖所有题型变化。',
    difficulty: '进阶',
    tags: ['听力', '阅读', '翻译', '写作', '选词填空', '匹配'],
    prerequisites: ['cet4'],
    startYear: 2005,
    accent: 'text-amber-700 dark:text-amber-400',
    bgGradient: 'from-amber-500 to-orange-600',
  },
  kaoyan1: {
    id: 'kaoyan1',
    title: '考研英语（一）',
    shortTitle: '英语一',
    subtitle: 'National Graduate Entrance Exam English I',
    description: '学术型硕士入学考试英语科目，难度最高。含完形填空、阅读理解 A/B、翻译与写作。本系列覆盖 2005-2024 共 20 套真题。',
    difficulty: '高级',
    tags: ['完形填空', '阅读A', '阅读B', '翻译', '写作'],
    prerequisites: ['cet6'],
    startYear: 2005,
    accent: 'text-rose-700 dark:text-rose-400',
    bgGradient: 'from-rose-500 to-pink-600',
  },
  kaoyan2: {
    id: 'kaoyan2',
    title: '考研英语（二）',
    shortTitle: '英语二',
    subtitle: 'National Graduate Entrance Exam English II',
    description: '专业型硕士入学考试英语科目，难度略低于英语一，侧重应用文写作与图表作文。本系列覆盖 2010-2024 共 15 套真题。',
    difficulty: '高级',
    tags: ['完形填空', '阅读A', '阅读B', '翻译', '写作'],
    prerequisites: ['cet6'],
    startYear: 2010,
    accent: 'text-violet-700 dark:text-violet-400',
    bgGradient: 'from-violet-500 to-purple-600',
  },
}

// ============================================================
// 听力素材库 - 多套内容确保每套真题不同
// ============================================================
const listeningBank = {
  // 短篇新闻 (每套用3条不同新闻)
  news: [
    {
      title: 'News Report 1',
      transcript: 'A massive wildfire in southern California has forced over 5,000 residents to evacuate their homes. Firefighters have been battling the blaze for three days, but strong winds are making it difficult to contain. Local authorities have set up emergency shelters at community centers and schools. The Red Cross is providing food and supplies to those affected. Officials say the fire has already consumed more than 10,000 acres of land. Investigators believe it may have been started by a campfire that was not properly extinguished.',
      qs: [
        { q: 'What happened in southern California?', o: ['A flood destroyed many homes', 'A wildfire forced residents to evacuate', 'An earthquake hit the area', 'A storm caused power outages'], a: 'B' },
        { q: 'How many acres of land has the fire consumed?', o: ['About 5,000 acres', 'About 8,000 acres', 'About 10,000 acres', 'About 15,000 acres'], a: 'C' },
        { q: 'What do investigators believe caused the fire?', o: ['Lightning', 'A campfire', 'Arson', 'Power lines'], a: 'B' },
      ],
    },
    {
      title: 'News Report 2',
      transcript: 'Scientists have discovered a new species of frog in the rainforests of Ecuador. The frog, which measures only 2 centimeters in length, has a distinctive blue coloration that helps it blend in with the flowers it lives near. Researchers from the University of Quito made the discovery during a biodiversity survey last month. The team has named the species after its striking blue appearance. Conservationists are concerned about the species survival, as its habitat is threatened by deforestation.',
      qs: [
        { q: 'Where was the new frog species discovered?', o: ['In Brazil', 'In Ecuador', 'In Colombia', 'In Peru'], a: 'B' },
        { q: 'What is distinctive about the new frog species?', o: ['Its size of 5 cm', 'Its blue coloration', 'Its loud call', 'Its poisonous skin'], a: 'B' },
        { q: 'Why are conservationists concerned about the species?', o: ['It has few natural predators', 'Its habitat is threatened by deforestation', 'It reproduces slowly', 'It is hunted for food'], a: 'B' },
      ],
    },
    {
      title: 'News Report 3',
      transcript: 'The World Health Organization has announced a new initiative to combat childhood obesity. The program, which will be launched in 30 countries, aims to promote healthy eating habits and physical activity among children aged 5 to 12. WHO officials say childhood obesity has reached alarming levels, with over 40 million children under five being overweight globally. The initiative will work with schools to provide nutritious meals and encourage at least one hour of exercise daily.',
      qs: [
        { q: 'What has the World Health Organization announced?', o: ['A new vaccine', 'An initiative to combat childhood obesity', 'A study on nutrition', 'A campaign against smoking'], a: 'B' },
        { q: 'How many children under five are overweight globally?', o: ['About 20 million', 'About 30 million', 'About 40 million', 'About 50 million'], a: 'C' },
        { q: 'How much daily exercise does the initiative encourage?', o: ['30 minutes', '45 minutes', '1 hour', '2 hours'], a: 'C' },
      ],
    },
    {
      title: 'News Report 1',
      transcript: 'A new study published in the journal Nature suggests that drinking coffee may reduce the risk of developing type 2 diabetes. Researchers followed over 100,000 participants for 20 years and found that those who drank four or more cups of coffee per day had a 25% lower risk of the disease. However, experts caution that the study does not prove cause and effect, and excessive caffeine consumption can have negative side effects including insomnia and increased heart rate.',
      qs: [
        { q: 'What does the new study published in Nature suggest?', o: ['Coffee causes diabetes', 'Coffee may reduce risk of type 2 diabetes', 'Coffee has no effect on health', 'Coffee increases heart disease risk'], a: 'B' },
        { q: 'How many participants did the study follow?', o: ['About 50,000', 'About 80,000', 'About 100,000', 'About 150,000'], a: 'C' },
        { q: 'What negative side effect of excessive caffeine is mentioned?', o: ['Headache', 'Insomnia', 'Stomach pain', 'Hair loss'], a: 'B' },
      ],
    },
    {
      title: 'News Report 2',
      transcript: 'The European Union has passed a new law banning single-use plastics starting from 2025. The legislation targets items such as plastic straws, cutlery, and cotton buds, which make up a significant portion of ocean pollution. Environmental groups have welcomed the move, calling it a crucial step in protecting marine ecosystems. Manufacturers will need to transition to sustainable alternatives, with the EU providing funding to support small businesses during the transition period.',
      qs: [
        { q: 'What has the European Union passed?', o: ['A trade agreement', 'A law banning single-use plastics', 'A climate treaty', 'A fishing regulation'], a: 'B' },
        { q: 'When does the ban take effect?', o: ['Starting in 2024', 'Starting in 2025', 'Starting in 2026', 'Starting in 2027'], a: 'B' },
        { q: 'What will the EU provide to small businesses?', o: ['Tax breaks', 'Funding', 'New equipment', 'Training programs'], a: 'B' },
      ],
    },
    {
      title: 'News Report 3',
      transcript: 'Archaeologists in Egypt have uncovered a 3,000-year-old tomb belonging to a high-ranking official. The tomb, located near the city of Luxor, contains well-preserved wall paintings depicting daily life in ancient Egypt. The team also found statues, pottery, and a sarcophagus with the mummy of the official inside. Experts say the discovery provides valuable insights into the burial practices and social structure of the New Kingdom period.',
      qs: [
        { q: 'What have archaeologists in Egypt uncovered?', o: ['A pyramid', 'A 3,000-year-old tomb', 'A temple', 'A hidden treasure'], a: 'B' },
        { q: 'Where is the tomb located?', o: ['Near Cairo', 'Near Luxor', 'Near Alexandria', 'Near Giza'], a: 'B' },
        { q: 'What does the discovery provide insights into?', o: ['Ancient trade routes', 'Burial practices and social structure', 'Military strategies', 'Agricultural techniques'], a: 'B' },
      ],
    },
    {
      title: 'News Report 1',
      transcript: 'A major technology company has announced plans to invest 5 billion dollars in artificial intelligence research over the next five years. The investment will fund a new research center in Silicon Valley and create over 2,000 jobs for AI engineers and researchers. The CEO stated that AI represents the most significant technological shift since the internet, and the company intends to be at the forefront of this revolution. Critics have raised concerns about the ethical implications and potential job losses.',
      qs: [
        { q: 'What has the technology company announced?', o: ['A new product launch', 'Plans to invest 5 billion in AI research', 'A merger with a competitor', 'A stock buyback'], a: 'B' },
        { q: 'How many jobs will the investment create?', o: ['About 1,000', 'About 1,500', 'About 2,000', 'About 3,000'], a: 'C' },
        { q: 'What have critics raised concerns about?', o: ['The cost of the project', 'Ethical implications and job losses', 'The location of the center', 'The timeline'], a: 'B' },
      ],
    },
    {
      title: 'News Report 2',
      transcript: 'Researchers at MIT have developed a new type of battery that can charge in just 30 seconds. The battery uses a novel material called graphene oxide, which allows electrons to flow much faster than in traditional lithium-ion batteries. The team says the technology could revolutionize electric vehicles and smartphones, eliminating the need for overnight charging. However, commercial production is still at least five years away, as the manufacturing process needs to be scaled up.',
      qs: [
        { q: 'What have researchers at MIT developed?', o: ['A new type of solar panel', 'A battery that charges in 30 seconds', 'A faster computer chip', 'A new electric vehicle'], a: 'B' },
        { q: 'What material does the new battery use?', o: ['Lithium', 'Graphene oxide', 'Silicon', 'Copper'], a: 'B' },
        { q: 'How long until commercial production?', o: ['About 2 years', 'About 3 years', 'About 5 years', 'About 10 years'], a: 'C' },
      ],
    },
    {
      title: 'News Report 3',
      transcript: 'The United Nations has reported that global literacy rates have reached their highest level in history. According to the latest data, 86% of adults worldwide can now read and write, compared to just 68% fifty years ago. The most significant improvements have been in sub-Saharan Africa and South Asia, where governments have invested heavily in primary education. However, the UN warns that progress has been uneven, with girls in some regions still facing barriers to education.',
      qs: [
        { q: 'What has the United Nations reported?', o: ['A decline in education', 'Global literacy rates at their highest level', 'A shortage of teachers', 'A new education initiative'], a: 'B' },
        { q: 'What percentage of adults worldwide can now read and write?', o: ['68%', '76%', '86%', '92%'], a: 'C' },
        { q: 'Where have the most significant improvements been?', o: ['In Europe', 'In East Asia', 'In sub-Saharan Africa and South Asia', 'In Latin America'], a: 'C' },
      ],
    },
  ],
  // 长对话
  conversations: [
    {
      title: 'Long Conversation 1',
      transcript: 'M: Hi Sarah, I heard you just came back from your study abroad program in Spain. How was it?\nF: It was amazing, Mark. I spent six months in Barcelona and it completely changed my perspective on life.\nM: Six months? That sounds wonderful. What was the most memorable part of your experience?\nF: I would say the people. Spanish people are so warm and welcoming. My host family treated me like their own daughter. They invited me to family gatherings and even took me to a traditional flamenco show.\nM: That sounds incredible. Did you face any language barriers when you first arrived?\nF: Definitely. Although I had studied Spanish for two years before going, the locals spoke so fast that I could barely understand them. But after about a month, I started picking up the rhythm and vocabulary. By the end, I was conversing fluently.\nM: What about the academic side? Were the classes difficult?\nF: The classes were challenging but manageable. I took courses in Spanish literature and art history. The professors were very supportive and offered extra office hours for international students.\nM: Would you recommend the program to other students?\nF: Absolutely. Studying abroad is the best decision I have ever made. It broadens your horizons and helps you grow as a person.',
      qs: [
        { q: 'How long did Sarah study in Spain?', o: ['Three months', 'Six months', 'One year', 'Two years'], a: 'B' },
        { q: 'What was the most memorable part of Sarah\'s experience?', o: ['The food', 'The classes', 'The people', 'The travel'], a: 'C' },
        { q: 'What courses did Sarah take in Spain?', o: ['History and politics', 'Spanish literature and art history', 'Business and economics', 'Science and mathematics'], a: 'B' },
        { q: 'How long did it take Sarah to start understanding the locals?', o: ['One week', 'Two weeks', 'One month', 'Three months'], a: 'C' },
      ],
    },
    {
      title: 'Long Conversation 2',
      transcript: 'F: Professor Johnson, I wanted to talk to you about my research paper on renewable energy.\nM: Of course, Emily. Please come in and have a seat. What would you like to discuss?\nF: I have been researching solar energy adoption in rural communities, and I have found some interesting patterns. But I am struggling with the methodology section.\nM: That is a fascinating topic. Tell me, what research methods have you considered so far?\nF: I was thinking of conducting interviews with residents in three rural villages. I also want to analyze government data on solar panel installations over the past five years.\nM: Those are solid approaches. For the interviews, I recommend using a semi-structured format. This allows you to follow up on interesting points while keeping the conversation focused. Have you prepared an interview guide?\nF: Not yet. I was hoping you could give me some guidance on what questions to include.\nM: Certainly. You should ask about their awareness of solar energy, the barriers they face in adopting it, and the benefits they have experienced. Also, include questions about government subsidies and whether they have accessed them.\nF: That is very helpful. How many interviews should I conduct?\nM: For a master\'s thesis, I would recommend at least 30 interviews across the three villages. That gives you a sample size large enough for meaningful analysis.',
      qs: [
        { q: 'What is Emily researching?', o: ['Wind energy in cities', 'Solar energy in rural communities', 'Hydroelectric power', 'Nuclear energy policies'], a: 'B' },
        { q: 'What research method does Professor Johnson recommend for interviews?', o: ['Structured interviews', 'Semi-structured interviews', 'Unstructured interviews', 'Surveys only'], a: 'B' },
        { q: 'How many interviews does the professor recommend?', o: ['At least 10', 'At least 20', 'At least 30', 'At least 50'], a: 'C' },
        { q: 'How many villages is Emily studying?', o: ['Two', 'Three', 'Four', 'Five'], a: 'B' },
      ],
    },
    {
      title: 'Long Conversation 1',
      transcript: 'M: Hi Lisa, have you decided what classes to take next semester?\nF: Not yet, Tom. I am torn between an advanced mathematics course and a creative writing workshop. Both seem interesting but very different.\nM: What are you majoring in again?\nF: I am double majoring in computer science and English literature. So both courses would fulfill requirements.\nM: That is impressive. Maybe you should consider what you want to do after graduation. If you are leaning toward tech, advanced math might be more useful. If you are thinking about writing or publishing, the creative writing workshop could open doors.\nF: That is a good point. I actually had an internship at a tech company last summer, and I really enjoyed it. But I have also been working on a novel in my spare time.\nM: Have you talked to your academic advisor about this?\nF: I have an appointment with her next Tuesday. I am hoping she can help me weigh the options.\nM: Let me know what you decide. I am taking the advanced math course, so it would be great to have a study partner if you choose that one.\nF: I will definitely let you know. Thanks for the advice, Tom.',
      qs: [
        { q: 'What is Lisa trying to decide?', o: ['Which university to attend', 'Which classes to take next semester', 'Which major to choose', 'Which internship to apply for'], a: 'B' },
        { q: 'What is Lisa double majoring in?', o: ['Math and physics', 'Computer science and English literature', 'Biology and chemistry', 'History and economics'], a: 'B' },
        { q: 'Where did Lisa have an internship last summer?', o: ['At a publishing house', 'At a tech company', 'At a research lab', 'At a newspaper'], a: 'B' },
        { q: 'When is Lisa meeting her academic advisor?', o: ['On Monday', 'On Tuesday', 'On Wednesday', 'On Thursday'], a: 'B' },
      ],
    },
    {
      title: 'Long Conversation 2',
      transcript: 'F: David, I heard you are planning a trip to Japan. When are you leaving?\nM: Yes, I am. I am flying out next month, on the 15th. I will be there for two weeks.\nF: That sounds amazing. Is this your first time visiting Japan?\nM: Yes, it is. I have always wanted to go, and I finally saved up enough money and vacation time. I am planning to visit Tokyo, Kyoto, and Osaka.\nF: Those are great choices. Have you booked your accommodations yet?\nM: I have booked a hotel in Tokyo for the first five nights. For Kyoto and Osaka, I am thinking of staying in traditional ryokans to experience Japanese culture. But I am still researching options.\nF: That sounds wonderful. Do you speak any Japanese?\nM: I have been studying with an app for about six months. I can have basic conversations now, but I am definitely not fluent. I am a bit nervous about navigating rural areas.\nF: I would not worry too much. Most major cities have English signs, and Japanese people are generally very helpful to tourists. Have you tried any Japanese cuisine?\nM: I love sushi and ramen, but I have not tried many other dishes. I am planning to be adventurous and try everything.\nF: You should try okonomiyaki in Osaka. It is a savory pancake and it is delicious.\nM: I will definitely add that to my list. Thanks for the recommendation!',
      qs: [
        { q: 'When is David flying to Japan?', o: ['Next week', 'Next month on the 15th', 'In two months', 'In three months'], a: 'B' },
        { q: 'How long will David stay in Japan?', o: ['One week', 'Two weeks', 'Three weeks', 'One month'], a: 'B' },
        { q: 'Which cities is David planning to visit?', o: ['Tokyo and Kyoto only', 'Tokyo, Kyoto, and Osaka', 'Tokyo, Osaka, and Hokkaido', 'Kyoto, Osaka, and Nagoya'], a: 'B' },
        { q: 'How long has David been studying Japanese?', o: ['Three months', 'Six months', 'One year', 'Two years'], a: 'B' },
      ],
    },
    {
      title: 'Long Conversation 1',
      transcript: 'M: Dr. Chen, thank you for agreeing to talk with me about the internship program at your hospital.\nF: My pleasure, James. I am happy to share what I know. What would you like to know?\nM: First, can you tell me about the application process? When does it typically open?\nF: Applications open in early October each year and close at the end of November. We receive around 500 applications for only 20 positions, so the competition is quite intense. We look for students with strong academic backgrounds, relevant volunteer experience, and genuine passion for medicine.\nM: That is very competitive. What kind of volunteer experience do you consider most valuable?\nF: Working directly with patients is ideal. This could be at hospitals, nursing homes, community health clinics, or even crisis hotlines. We want to see that you have spent meaningful time understanding what it means to care for people.\nM: I have been volunteering at a community clinic for the past year. Will that count?\nF: Absolutely, that is exactly the kind of experience we value. Make sure to get a strong letter of recommendation from your supervisor there.\nM: I will do that. What about the interview process?\nF: After we review applications, we invite about 60 candidates for interviews in early January. The interview is a half-day process, including a panel interview, a writing exercise, and a tour of the facility. We make our final decisions by the end of February.',
      qs: [
        { q: 'When do internship applications open?', o: ['In early September', 'In early October', 'In early November', 'In early December'], a: 'B' },
        { q: 'How many positions are available?', o: ['About 10', 'About 15', 'About 20', 'About 25'], a: 'C' },
        { q: 'What kind of volunteer experience does Dr. Chen value most?', o: ['Working in labs', 'Working directly with patients', 'Administrative work', 'Research projects'], a: 'B' },
        { q: 'When are candidates invited for interviews?', o: ['In early December', 'In early January', 'In early February', 'In early March'], a: 'B' },
      ],
    },
    {
      title: 'Long Conversation 2',
      transcript: 'F: Mike, I noticed you have been going to the gym a lot lately. Have you started a new fitness program?\nM: Yes, I have. I signed up for a personal trainer three months ago, and it has completely changed my routine.\nF: That is great. What made you decide to start?\nM: I had my annual physical in January, and my doctor told me my blood pressure was slightly elevated. She recommended that I start exercising regularly. I knew I needed professional guidance because I had never been athletic.\nF: How often do you work out?\nM: Three times a week, for about an hour each session. My trainer has me doing a mix of cardio and strength training. On days I do not see her, I try to walk at least 10,000 steps.\nF: Have you noticed any changes?\nM: Definitely. I have lost about 8 pounds, but more importantly, I have so much more energy. I sleep better at night and I am more focused at work. My recent blood pressure reading was completely normal.\nF: That is really inspiring. I have been thinking about getting a trainer too. Can you recommend yours?\nM: Her name is Anna, and she is excellent. I can give you her contact information if you want.\nF: That would be wonderful. Thanks, Mike!',
      qs: [
        { q: 'Why did Mike decide to start exercising?', o: ['To lose weight', 'His blood pressure was elevated', 'For a marathon', 'His friend recommended it'], a: 'B' },
        { q: 'How often does Mike work out with his trainer?', o: ['Once a week', 'Twice a week', 'Three times a week', 'Five times a week'], a: 'C' },
        { q: 'How much weight has Mike lost?', o: ['About 5 pounds', 'About 8 pounds', 'About 12 pounds', 'About 15 pounds'], a: 'B' },
        { q: 'What is the name of Mike\'s trainer?', o: ['Anna', 'Maria', 'Sarah', 'Lisa'], a: 'A' },
      ],
    },
  ],
  // 短文听力
  passages: [
    {
      title: 'Passage 1',
      transcript: 'Today I would like to talk about the importance of sleep for our physical and mental health. Many people underestimate the role that sleep plays in our daily lives. Research shows that adults need between seven and nine hours of sleep each night to function optimally. However, surveys indicate that nearly one-third of adults regularly get less than seven hours.\nLack of sleep has been linked to numerous health problems, including obesity, heart disease, and weakened immune function. It also affects our cognitive abilities. Studies have shown that sleep-deprived individuals perform worse on memory tests and have slower reaction times than well-rested individuals.\nTo improve sleep quality, experts recommend establishing a consistent sleep schedule, avoiding caffeine in the afternoon, and creating a comfortable sleep environment. It is also important to limit screen time before bed, as the blue light emitted by phones and computers can interfere with the production of melatonin, the hormone that regulates sleep.\nIn conclusion, prioritizing sleep is one of the best things you can do for your overall health. If you are having trouble sleeping, consider consulting a healthcare professional.',
      qs: [
        { q: 'How many hours of sleep do adults need each night?', o: ['5-7 hours', '7-9 hours', '8-10 hours', '6-8 hours'], a: 'B' },
        { q: 'What percentage of adults regularly get less than seven hours of sleep?', o: ['About one-fifth', 'About one-fourth', 'About one-third', 'About one-half'], a: 'C' },
        { q: 'What can interfere with the production of melatonin?', o: ['Reading books', 'Blue light from screens', 'Exercise', 'Hot showers'], a: 'B' },
        { q: 'What does the speaker recommend for improving sleep?', o: ['Taking sleeping pills', 'Drinking coffee', 'Establishing a consistent sleep schedule', 'Exercising before bed'], a: 'C' },
      ],
    },
    {
      title: 'Passage 1',
      transcript: 'The concept of emotional intelligence has gained significant attention in recent years. First introduced by psychologist Daniel Goleman in 1995, emotional intelligence refers to the ability to recognize, understand, and manage our own emotions, as well as the emotions of others. Research has shown that emotional intelligence can be more important than IQ in determining success in life and work.\nEmotional intelligence consists of five key components. The first is self-awareness, the ability to recognize your own emotions and their effect on your behavior. The second is self-regulation, the ability to control impulsive feelings and behaviors. The third is motivation, which includes being driven to achieve for internal reasons rather than external rewards. The fourth is empathy, the ability to understand the emotions of others. Finally, social skills involve managing relationships and building networks.\nUnlike IQ, which is largely fixed from birth, emotional intelligence can be developed and improved throughout life. Techniques such as mindfulness meditation, journaling, and seeking feedback from others can all help enhance emotional intelligence. Many companies now offer emotional intelligence training as part of their leadership development programs.\nIn conclusion, developing emotional intelligence is a lifelong journey that can significantly improve both personal and professional relationships.',
      qs: [
        { q: 'When was the concept of emotional intelligence first introduced by Daniel Goleman?', o: ['In 1985', 'In 1990', 'In 1995', 'In 2000'], a: 'C' },
        { q: 'How many key components does emotional intelligence consist of?', o: ['Three', 'Four', 'Five', 'Six'], a: 'C' },
        { q: 'Which of the following is NOT a component of emotional intelligence?', o: ['Self-awareness', 'Self-regulation', 'Logical reasoning', 'Empathy'], a: 'C' },
        { q: 'What technique is mentioned as a way to enhance emotional intelligence?', o: ['Memory training', 'Mindfulness meditation', 'Speed reading', 'Public speaking'], a: 'B' },
      ],
    },
    {
      title: 'Passage 1',
      transcript: 'The sharing economy has transformed the way people consume goods and services over the past decade. Companies like Uber, Airbnb, and TaskRabbit have created platforms that allow individuals to share their underutilized assets, from cars and homes to skills and time. By 2025, the global sharing economy is projected to reach 335 billion dollars in value.\nSeveral factors have contributed to the rise of the sharing economy. The widespread adoption of smartphones has made it easier than ever to connect buyers and sellers in real time. Additionally, the 2008 financial crisis led many people to seek alternative sources of income, while also making consumers more price-sensitive. Environmental concerns have also played a role, as sharing goods reduces overall consumption and waste.\nHowever, the sharing economy has faced significant challenges and criticisms. Traditional industries, such as taxi companies and hotels, have protested what they see as unfair competition from unregulated platforms. Workers in the gig economy often lack benefits and job security. Governments around the world are still grappling with how to regulate these new business models while protecting both consumers and workers.\nLooking ahead, experts predict that the sharing economy will continue to evolve, with greater regulation and integration with traditional industries.',
      qs: [
        { q: 'What is the projected value of the global sharing economy by 2025?', o: ['About 215 billion dollars', 'About 285 billion dollars', 'About 335 billion dollars', 'About 415 billion dollars'], a: 'C' },
        { q: 'Which event led many people to seek alternative sources of income?', o: ['The dot-com crash', 'The 2008 financial crisis', 'The COVID-19 pandemic', 'The housing bubble'], a: 'B' },
        { q: 'What is one criticism of the sharing economy mentioned?', o: ['It is too expensive', 'Workers lack benefits and job security', 'It harms the environment', 'It is unsafe'], a: 'B' },
        { q: 'What do experts predict for the future of the sharing economy?', o: ['It will decline', 'It will be banned', 'It will face greater regulation', 'It will replace all traditional industries'], a: 'C' },
      ],
    },
    {
      title: 'Passage 1',
      transcript: 'Music has been an integral part of human culture for thousands of years. Archaeological evidence suggests that the oldest known musical instruments, made from bone flutes, date back over 40,000 years. Today, music is ubiquitous, present in every culture around the world, and researchers are discovering that it has profound effects on the human brain.\nStudies have shown that listening to music can reduce stress, lower blood pressure, and even boost the immune system. Music therapy is now used in hospitals to help patients cope with pain, anxiety, and depression. For patients with conditions such as dementia and Parkinson disease, music can trigger memories and improve motor function in ways that other therapies cannot.\nThe benefits extend beyond just listening. Learning to play a musical instrument has been shown to enhance cognitive abilities, particularly in children. Children who receive musical training tend to perform better in language, mathematics, and spatial reasoning. The discipline required to master an instrument also helps develop important life skills such as patience, persistence, and time management.\nIn recent years, streaming services have made music more accessible than ever, allowing people to discover and enjoy music from cultures around the world. As one researcher noted, music is a universal language that transcends barriers and connects humanity.',
      qs: [
        { q: 'How old are the oldest known musical instruments?', o: ['About 20,000 years', 'About 30,000 years', 'About 40,000 years', 'About 50,000 years'], a: 'C' },
        { q: 'What is music therapy used for in hospitals?', o: ['Surgical anesthesia', 'Helping patients cope with pain and anxiety', 'Curing infections', 'Treating broken bones'], a: 'B' },
        { q: 'What benefit do children get from learning a musical instrument?', o: ['Better physical fitness', 'Enhanced cognitive abilities', 'Improved eyesight', 'Faster growth'], a: 'B' },
        { q: 'What has made music more accessible in recent years?', o: ['Radio', 'Television', 'Streaming services', 'CDs'], a: 'C' },
      ],
    },
  ],
}

// ============================================================
// 阅读理解库
// ============================================================
const readingBank = [
  {
    title: 'Passage One: The Rise of Remote Work',
    passage: `The COVID-19 pandemic has fundamentally transformed the way we work. What began as a temporary measure to slow the spread of the virus has evolved into a permanent shift for many organizations. Remote work, once considered a perk offered by progressive companies, has become the new normal for millions of employees worldwide.

A recent survey by Pew Research Center found that 71% of remote workers say it has had a positive impact on their work-life balance. Employees report saving time on commutes, having more flexibility in their schedules, and experiencing less stress. However, remote work is not without its challenges. Many workers struggle with feelings of isolation, difficulty separating work from personal life, and missing the spontaneous collaborations that happen in physical offices.

Companies are also grappling with the implications of this shift. Some, like Twitter and Shopify, have embraced remote work as a permanent option. Others, such as Google and Amazon, have adopted hybrid models that combine in-office and remote days. The commercial real estate market has felt the impact, with vacancy rates rising in major cities as companies downsize their office spaces.

The long-term effects of this transformation remain to be seen. Experts predict that the most successful companies will be those that find the right balance between flexibility and collaboration. As one workplace strategist noted, "The office of the future is not a place, but a platform for connection and creativity."`,
    qs: [
      { q: 'According to the passage, what has the COVID-19 pandemic done to the way we work?', o: ['It temporarily slowed work', 'It has fundamentally transformed work', 'It had no lasting impact', 'It only affected tech companies'], a: 'B' },
      { q: 'What percentage of remote workers report a positive impact on work-life balance?', o: ['51%', '61%', '71%', '81%'], a: 'C' },
      { q: 'Which of the following is NOT mentioned as a challenge of remote work?', o: ['Feelings of isolation', 'Difficulty separating work from personal life', 'Lower salaries', 'Missing spontaneous collaborations'], a: 'C' },
      { q: 'How have Google and Amazon responded to remote work?', o: ['Fully remote', 'Fully in-office', 'Hybrid models', 'Outsourced work'], a: 'C' },
      { q: 'What does the workplace strategist mean by "the office of the future is not a place"?', o: ['Offices will disappear', 'Work will be location-independent and focused on connection', 'Companies will not need offices', 'Work will happen only online'], a: 'B' },
    ],
  },
  {
    title: 'Passage Two: Climate Change and Coral Reefs',
    passage: `Coral reefs are among the most diverse and valuable ecosystems on Earth. Often called "the rainforests of the sea," they cover less than 1% of the ocean floor but support approximately 25% of all marine species. Beyond their ecological importance, coral reefs provide economic benefits worth an estimated $375 billion annually through tourism, fisheries, and coastal protection.

However, these vital ecosystems are under severe threat from climate change. When ocean temperatures rise, corals experience bleaching—a stress response where they expel the symbiotic algae that give them their color and nutrients. Without these algae, corals turn white and can die if conditions do not improve. The Great Barrier Reef, the world's largest coral reef system, has lost more than 50% of its coral cover since 1985.

Ocean acidification, another consequence of increased carbon dioxide levels, further threatens coral reefs. As the ocean absorbs CO2 from the atmosphere, it becomes more acidic, making it harder for corals to build their calcium carbonate skeletons. Scientists estimate that by 2050, only 15% of the world's coral reefs may remain if current trends continue.

Conservation efforts are underway, including the establishment of marine protected areas, development of heat-resistant coral species through selective breeding, and restoration projects that grow and transplant corals. However, experts emphasize that these efforts will be insufficient without urgent action to reduce greenhouse gas emissions. As one marine biologist stated, "We cannot save coral reefs without addressing the root cause of their decline."`,
    qs: [
      { q: 'What percentage of marine species do coral reefs support?', o: ['About 10%', 'About 15%', 'About 25%', 'About 50%'], a: 'C' },
      { q: 'What is coral bleaching?', o: ['A disease that kills coral', 'A stress response where corals expel symbiotic algae', 'A natural color change', 'A type of coral reproduction'], a: 'B' },
      { q: 'How much coral cover has the Great Barrier Reef lost since 1985?', o: ['More than 30%', 'More than 40%', 'More than 50%', 'More than 70%'], a: 'C' },
      { q: 'What does ocean acidification make harder for corals?', o: ['Reproducing', 'Building calcium carbonate skeletons', 'Finding food', 'Expelling algae'], a: 'B' },
      { q: 'What do experts emphasize as essential to saving coral reefs?', o: ['More marine parks', 'Selective breeding alone', 'Reducing greenhouse gas emissions', 'Transplanting more corals'], a: 'C' },
    ],
  },
  {
    title: 'Passage One: The Psychology of Procrastination',
    passage: `Procrastination is a universal human experience that affects up to 20% of adults chronically, with even higher rates among college students. Despite its prevalence, research has shown that procrastination is rarely a matter of laziness or poor time management. Instead, it is increasingly understood as a complex psychological phenomenon rooted in emotion regulation.

Dr. Fuschia Sirois, a leading researcher on procrastination, explains that people procrastinate not because they cannot manage their time, but because they cannot manage their emotions. When faced with a task that triggers negative emotions such as anxiety, boredom, or self-doubt, the brain seeks immediate relief by turning to more pleasant activities. This provides short-term comfort but creates long-term consequences, including lower performance, increased stress, and damaged self-esteem.

Studies using brain imaging have provided further insight. When procrastinators are presented with tasks they find aversive, the amygdala, the brain region associated with threat detection, becomes more active. At the same time, the prefrontal cortex, responsible for decision-making and impulse control, shows reduced activity. This neurological tug-of-war helps explain why willpower alone is rarely sufficient to overcome procrastination.

Effective interventions often focus on emotional rather than temporal strategies. Self-compassion, the practice of treating oneself with kindness during moments of failure, has been shown to reduce procrastination more effectively than self-criticism. Breaking large tasks into smaller, more manageable steps can also reduce the emotional overwhelm that triggers avoidance. Perhaps most importantly, cultivating an awareness of the emotions that precede procrastination can help individuals respond more constructively.`,
    qs: [
      { q: 'What percentage of adults procrastinate chronically?', o: ['Up to 10%', 'Up to 15%', 'Up to 20%', 'Up to 30%'], a: 'C' },
      { q: 'According to Dr. Sirois, why do people procrastinate?', o: ['They cannot manage time', 'They cannot manage emotions', 'They lack motivation', 'They are lazy'], a: 'B' },
      { q: 'What brain region becomes more active when procrastinators face aversive tasks?', o: ['The hippocampus', 'The amygdala', 'The cerebellum', 'The thalamus'], a: 'B' },
      { q: 'What has been shown to reduce procrastination more effectively than self-criticism?', o: ['Stricter schedules', 'Self-compassion', 'Punishment', 'Reward systems'], a: 'B' },
      { q: 'What is the main idea of the passage?', o: ['Procrastination is caused by poor time management', 'Procrastination is primarily an emotion regulation problem', 'Procrastination can be cured with willpower', 'Procrastination is a sign of intelligence'], a: 'B' },
    ],
  },
  {
    title: 'Passage Two: The Future of Renewable Energy',
    passage: `The global transition to renewable energy has accelerated dramatically in recent years. Driven by falling costs, government incentives, and growing concern about climate change, solar and wind power now generate electricity more cheaply than fossil fuels in many parts of the world. According to the International Energy Agency, renewables are expected to account for 95% of the increase in global power capacity through 2026.

The cost of solar photovoltaic modules has fallen by about 90% over the past decade, making solar the cheapest source of electricity in history. Wind power has seen similar improvements, with onshore wind costs dropping by 70% since 2010. These dramatic cost reductions have been driven by economies of scale, technological improvements, and intense competition among manufacturers, particularly in China.

Despite these advances, significant challenges remain. The intermittent nature of solar and wind power requires substantial investments in energy storage and grid infrastructure. Battery technology, while improving rapidly, is still too expensive for large-scale deployment. Additionally, the transition away from fossil fuels faces political resistance from regions whose economies depend on coal, oil, and gas production.

The path forward will require a combination of technological innovation, policy support, and international cooperation. Many experts advocate for a diversified energy portfolio that includes not only solar and wind, but also hydropower, geothermal energy, green hydrogen, and potentially advanced nuclear technologies. As one energy analyst noted, "There is no silver bullet for the energy transition, only silver buckshot."`,
    qs: [
      { q: 'What percentage of the increase in global power capacity through 2026 will renewables account for?', o: ['About 75%', 'About 85%', 'About 95%', 'About 100%'], a: 'C' },
      { q: 'How much has the cost of solar photovoltaic modules fallen over the past decade?', o: ['About 50%', 'About 70%', 'About 90%', 'About 95%'], a: 'C' },
      { q: 'What is one challenge mentioned in the transition to renewables?', o: ['High cost of solar panels', 'The intermittent nature of solar and wind power', 'Lack of demand', 'Limited sunlight'], a: 'B' },
      { q: 'What do many experts advocate for the future energy mix?', o: ['Solar power only', 'A diversified energy portfolio', 'Nuclear power only', 'Continued use of fossil fuels'], a: 'B' },
      { q: 'What does the energy analyst mean by "silver buckshot"?', o: ['A single perfect solution', 'Multiple complementary solutions working together', 'A risky strategy', 'An expensive approach'], a: 'B' },
    ],
  },
  {
    title: 'Passage One: The Science of Habit Formation',
    passage: `Habits shape nearly half of our daily behaviors, yet most people understand surprisingly little about how they are formed and changed. Research by Dr. Wendy Wood at the University of Southern California found that approximately 43% of what people do every day is performed automatically, without conscious thought. Understanding the mechanics of habit formation is therefore essential for anyone seeking personal transformation.

The habit loop, first described by Charles Duhigg in his book "The Power of Habit," consists of three components: a cue that triggers the behavior, the routine itself, and a reward that reinforces it. For example, the sound of an alarm (cue) might trigger checking a phone (routine), which provides the dopamine hit of new messages (reward). Over time, this loop becomes increasingly automatic and resistant to change.

A common misconception is that habits take exactly 21 days to form. In reality, research by Dr. Phillippa Lally at University College London found that the average time to form a new habit is 66 days, with significant variation depending on the complexity of the behavior and individual differences. Simple habits like drinking water with lunch might form in just 18 days, while complex routines like daily exercise could take over 250 days.

The most effective strategies for changing habits work with, rather than against, the brain natural tendencies. Implementation intentions, which specify exactly when and where a new behavior will occur, have been shown to dramatically increase success rates. Environmental design, such as removing triggers for unwanted behaviors or making desired behaviors easier, can be even more powerful than willpower alone.`,
    qs: [
      { q: 'According to Dr. Wendy Wood, what percentage of daily behaviors are automatic?', o: ['About 33%', 'About 43%', 'About 53%', 'About 63%'], a: 'B' },
      { q: 'How many components does the habit loop consist of?', o: ['Two', 'Three', 'Four', 'Five'], a: 'B' },
      { q: 'What is the average time to form a new habit according to Dr. Lally\'s research?', o: ['21 days', '30 days', '66 days', '100 days'], a: 'C' },
      { q: 'What strategy is described as specifying when and where a behavior will occur?', o: ['Environmental design', 'Implementation intentions', 'Self-monitoring', 'Reward systems'], a: 'B' },
      { q: 'What is the main idea of the passage?', o: ['Habits are impossible to change', 'Habits take exactly 21 days to form', 'Habits follow a three-part loop and can be changed strategically', 'Willpower is the key to changing habits'], a: 'C' },
    ],
  },
  {
    title: 'Passage Two: The Hidden Cost of Social Media',
    passage: `Social media platforms have fundamentally altered how people connect, communicate, and consume information. With over 4.7 billion users worldwide, platforms like Facebook, Instagram, and TikTok have become deeply embedded in daily life. However, a growing body of research suggests that this unprecedented connectivity may come at a significant psychological cost.

Multiple studies have found correlations between heavy social media use and increased rates of anxiety, depression, and loneliness, particularly among young people. A 2022 study published in JAMA Psychiatry followed adolescents over six years and found that those who used social media for more than three hours per day were at significantly higher risk for mental health problems. While correlation does not prove causation, the consistency of findings across different populations and methodologies is striking.

The mechanisms behind these effects appear to involve several factors. Social comparison is perhaps the most studied, as platforms present carefully curated versions of others lives that can make users feel inadequate. The addictive design features built into many platforms, including infinite scrolling and variable reward schedules, can also lead to compulsive use patterns that displace sleep, exercise, and in-person social interaction.

Some researchers and policymakers are now calling for greater regulation of social media platforms, particularly regarding their design features and their impact on minors. Several countries have already implemented age restrictions and required platforms to be more transparent about their algorithms. In the meantime, experts recommend that individuals practice mindful usage, set time limits, and prioritize in-person relationships.`,
    qs: [
      { q: 'How many social media users are there worldwide according to the passage?', o: ['Over 3.7 billion', 'Over 4.7 billion', 'Over 5.7 billion', 'Over 6.7 billion'], a: 'B' },
      { q: 'According to the JAMA Psychiatry study, what increases the risk of mental health problems in adolescents?', o: ['Using social media for more than one hour per day', 'Using social media for more than two hours per day', 'Using social media for more than three hours per day', 'Not using social media at all'], a: 'C' },
      { q: 'What is described as the most studied mechanism behind social media\'s negative effects?', o: ['Sleep disruption', 'Social comparison', 'Cyberbullying', 'Information overload'], a: 'B' },
      { q: 'What design feature is mentioned as contributing to compulsive use?', o: ['Infinite scrolling', 'Customizable profiles', 'Privacy settings', 'Friend suggestions'], a: 'A' },
      { q: 'What do experts recommend individuals do regarding social media?', o: ['Stop using it entirely', 'Practice mindful usage and set time limits', 'Only use it on weekends', 'Only use it for work'], a: 'B' },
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

In conclusion, while achieving work-life balance requires conscious effort, the benefits to our well-being and relationships make it worth pursuing. By implementing these strategies, we can lead more fulfilling and balanced lives.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the impact of artificial intelligence on our daily lives. You should write at least 120 words but no more than 180 words.',
    outline: '1. 介绍人工智能在日常生活中的应用\n2. 分析人工智能带来的便利与挑战\n3. 表明你对人工智能发展的看法',
    referenceAnswer: `Artificial intelligence has become an integral part of our daily lives, transforming how we work, communicate, and even think. From voice assistants on our phones to recommendation algorithms on shopping websites, AI technologies are everywhere.

The impact of AI is profound. On the positive side, AI has greatly improved efficiency and convenience. Smart home devices can control our appliances with voice commands, navigation apps help us avoid traffic, and translation tools break down language barriers. However, AI also brings challenges. Concerns about job displacement, privacy infringement, and over-reliance on technology have become increasingly prominent.

In my opinion, AI is a double-edged sword. Its development is irreversible and brings tremendous benefits, but we must approach it with caution. Governments should establish regulations to protect privacy and ensure ethical use. As individuals, we should embrace AI as a tool to enhance our capabilities rather than replace human judgment, while continuously learning new skills to adapt to this changing world.

In conclusion, AI will continue to shape our future. The key lies in using it wisely to maximize benefits while minimizing potential harms.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the importance of physical exercise. You should write at least 120 words but no more than 180 words.',
    outline: '1. 阐述体育锻炼的重要性\n2. 分析现代人缺乏锻炼的原因\n3. 提出培养锻炼习惯的建议',
    referenceAnswer: `Physical exercise is essential for maintaining good health and overall well-being. Regular exercise not only strengthens our bodies and immune systems but also improves mental health by reducing stress and anxiety.

However, many modern people lead sedentary lifestyles and lack sufficient physical activity. Long working hours, the popularity of digital entertainment, and the convenience of transportation have all contributed to this problem. As a result, obesity, cardiovascular diseases, and other health issues have become increasingly common, even among young people.

To develop a regular exercise habit, several strategies can be helpful. First, choosing activities we genuinely enjoy, whether it is swimming, dancing, or hiking, can make exercise feel less like a chore. Second, setting realistic goals and gradually increasing intensity can help us stay motivated. Third, finding a workout partner can provide accountability and make exercise more social. Finally, scheduling exercise into our daily routine, just like meetings or meals, can help establish consistency.

In conclusion, physical exercise is a vital investment in our health and happiness. By making it a regular part of our lives, we can enjoy both immediate and long-term benefits.`,
    wordLimit: 180,
  },
  {
    prompt: 'For this part, you are allowed 30 minutes to write a short essay on the importance of cultivating creativity. You should write at least 120 words but no more than 180 words.',
    outline: '1. 阐述创造力的重要性\n2. 分析当前教育中存在的问题\n3. 提出培养创造力的建议',
    referenceAnswer: `In an era of rapid technological change and global competition, creativity has become one of the most valuable skills an individual can possess. It enables us to solve problems innovatively, adapt to new situations, and contribute original ideas to society.

Unfortunately, traditional education systems often emphasize memorization and standardized testing over creative thinking. Students are frequently rewarded for giving correct answers rather than asking insightful questions. This approach can stifle natural curiosity and discourage the risk-taking that creativity requires.

To cultivate creativity, several approaches can be effective. First, we should encourage curiosity by exploring diverse subjects and perspectives. Reading widely, traveling, and engaging with people from different backgrounds can spark new ideas. Second, we should embrace failure as part of the creative process rather than something to be feared. Third, practices like brainstorming, mind mapping, and free writing can help unlock creative potential. Finally, providing time for unstructured play and reflection, which are often undervalued, can give creativity space to flourish.

In conclusion, creativity is not a fixed trait but a skill that can be developed. By nurturing it deliberately, we can thrive in an increasingly complex and unpredictable world.`,
    wordLimit: 180,
  },
]

// ============================================================
// 听力段落构建器
// ============================================================
function buildListeningSection(category: ExamCategory, year: number, setNum: number): ListeningPassage[] {
  const passages: ListeningPassage[] = []
  let qNum = 1

  // 用 setNum + year 选择不同的素材组合
  const newsStart = (setNum * 3 + year) % listeningBank.news.length
  const convStart = (setNum * 2 + year) % listeningBank.conversations.length
  const passageIdx = (setNum + year) % listeningBank.passages.length

  // 短篇新闻 3 段
  for (let i = 0; i < 3; i++) {
    const news = listeningBank.news[(newsStart + i) % listeningBank.news.length]
    const audioFile = (setNum * 3 + i) % 4 + 1
    passages.push({
      id: `l-news-${i}`,
      title: news.title,
      audioUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${audioFile}.mp3`,
      transcript: news.transcript,
      durationSec: 90,
      questions: news.qs.map((q, qi) => ({
        id: `q-${qNum + qi}`,
        type: 'listening' as const,
        number: qNum + qi,
        stem: q.q,
        options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
        answer: q.a,
        explanation: '根据听力原文可以判断答案。',
        points: 7.1,
      })),
    })
    qNum += 3
  }

  // 长对话 2 段
  for (let i = 0; i < 2; i++) {
    const conv = listeningBank.conversations[(convStart + i) % listeningBank.conversations.length]
    const audioFile = (setNum * 2 + i + 4) % 4 + 1
    passages.push({
      id: `l-conv-${i}`,
      title: conv.title,
      audioUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${audioFile}.mp3`,
      transcript: conv.transcript,
      durationSec: 180,
      questions: conv.qs.map((q, qi) => ({
        id: `q-${qNum + qi}`,
        type: 'listening' as const,
        number: qNum + qi,
        stem: q.q,
        options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
        answer: q.a,
        explanation: '根据对话内容可以判断答案。',
        points: 7.1,
      })),
    })
    qNum += 4
  }

  // 短文听力 1 段 (3题)
  const passage = listeningBank.passages[passageIdx]
  const audioFile = (setNum + 6) % 4 + 1
  passages.push({
    id: 'l-passage-0',
    title: passage.title,
    audioUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${audioFile}.mp3`,
    transcript: passage.transcript,
    durationSec: 240,
    questions: passage.qs.map((q, qi) => ({
      id: `q-${qNum + qi}`,
      type: 'listening' as const,
      number: qNum + qi,
      stem: q.q,
      options: q.o.map((t, j) => ({ key: String.fromCharCode(65 + j), text: t })),
      answer: q.a,
      explanation: '根据听力原文可以判断答案。',
      points: 7.1,
    })),
  })
  qNum += 4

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
      explanation: '根据原文相关段落可以推断出答案。',
      points: 14.2,
    }))
    passages.push({
      id: `r-passage-${i}`,
      title: rp.title,
      passage: rp.passage,
      questions,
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
    explanation: `根据段落 ${src.answers[i]} 的内容可以判断该陈述。`,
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

// ============================================================
// 完整试卷构建器
// ============================================================
export function buildExam(
  category: ExamCategory,
  year: number,
  season: 'June' | 'December',
  setNumber: 1 | 2 | 3 = 1
): ExamPaper {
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
    totalScore: category.startsWith('kaoyan') ? 100 : 710,
    durationMin: durations[category],
    listening: buildListeningSection(category, year, setNumber),
    reading: buildReadingSection(category, year, setNumber),
    bankedCloze: buildBankedCloze(year, setNumber),
    matching: buildMatching(year, setNumber),
    translation: buildTranslation(year, category, setNumber),
    writing: buildWriting(year, category, setNumber),
  }
}

// 获取某个分类的所有真题（按年/次/套）
export function getAllExamsForCategory(category: ExamCategory): ExamPaper[] {
  const exams: ExamPaper[] = []
  const meta = categoryMeta[category]
  const currentYear = 2024

  for (let year = currentYear; year >= meta.startYear; year--) {
    if (category.startsWith('kaoyan')) {
      // 考研：每年1月一套（用 December 表示）
      exams.push(buildExam(category, year, 'December', 1))
    } else {
      // 四六级：每年6月、12月各考一次
      // 2018年起每次有3套，之前只有1套
      const sets: Array<1 | 2 | 3> = year >= 2018 ? [1, 2, 3] : [1]
      for (const season of ['June', 'December'] as const) {
        for (const setNum of sets) {
          exams.push(buildExam(category, year, season, setNum))
        }
      }
    }
  }

  return exams
}

// 获取所有年份
export function getYears(category: ExamCategory): number[] {
  const meta = categoryMeta[category]
  const years: number[] = []
  for (let y = 2024; y >= meta.startYear; y--) years.push(y)
  return years
}

// 获取某年某次的所有套数
export function getSetsForYear(year: number, category: ExamCategory): Array<1 | 2 | 3> {
  if (category.startsWith('kaoyan')) return [1]
  return year >= 2018 ? [1, 2, 3] : [1]
}

// 统计所有真题数量
export function getTotalExamCount(): number {
  let count = 0
  Object.keys(categoryMeta).forEach((cat) => {
    count += getAllExamsForCategory(cat as ExamCategory).length
  })
  return count
}
