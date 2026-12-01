#!/usr/bin/env python3
"""构建 2026年6月 CET-6 第1/2套 conversation（长对话）数据。
数据来源：夸克网盘分享的真题PDF+解析PDF（PyMuPDF 提取）。
时间戳按音频时长比例估算（元数据用途）。
"""
import json

# ============================================================
# 通用开场白（与现有数据格式一致）
# ============================================================
OPENING = [
    ("College English Test Band 6", "大学英语等级考试（六级）"),
    ("Part II Listening Comprehension", "第二部分 听力理解"),
    ("Section A", "A节"),
    ("Directions: In this section, you will hear two long conversations.", "说明：在本节中，你将听到两段长对话。"),
    ("At the end of each conversation, you will hear four questions.", "每段对话结束后，你将听到四个问题。"),
    ("Both the conversation and the questions will be spoken only once.", "对话和问题均只播放一遍。"),
    ("After you hear a question, you must choose the best answer from the four choices marked A), B), C) and D).", "听到问题后，你必须从A)、B)、C)、D)四个选项中选出最佳答案。"),
    ("Then mark the corresponding letter on Answer Sheet 1 with a single line through the centre.", "然后在答题卡1上用单横线穿过相应字母作标记。"),
]

# ============================================================
# 第 1 套：对话原文
# ============================================================
SET1_CONV1 = [
    ("M", "Welcome to Business Matters. Today, we have invited career development consultant Lucy Williams to talk about how to get ahead at work. Hi, Lucy. Many of us never seem to get promoted. Why is that? And what can we do about it?",
     "欢迎收看《商业事务》。今天，我们邀请了职业发展顾问露西·威廉姆斯来聊聊如何在职场中获得晋升。你好，露西。我们中许多人似乎从未得到晋升。这是为什么？我们能做些什么？"),
    ("W", "One mistake people make is to limit communication only to their bosses. It's important to expand your network and include your coworkers.",
     "人们犯的一个错误是只和上司沟通。重要的是拓展你的人际网络，把同事也包括进来。"),
    ("M", "But some of our coworkers are less senior to us. Is it really necessary to connect with them?",
     "但有些同事比我们资历浅。真的有必要和他们建立联系吗？"),
    ("W", "It's important not to underestimate your colleagues. Sometimes a job title might not clearly demonstrate the influence they may have.",
     "不要低估你的同事，这一点很重要。有时职位头衔可能并不能清楚地体现他们的影响力。"),
    ("M", "Now many of us think that working hard creates a good impression, but this isn't always true, is it?",
     "现在我们很多人认为努力工作会留下好印象，但事实并非总是如此，对吧？"),
    ("W", "That's right. We should avoid trying to take on too much work and constantly staying late just to show that you are committed.",
     "没错。我们应该避免承担过多的工作、频繁熬夜加班，只为表现你的敬业。"),
    ("M", "I see. So setting expectations too high at the beginning can make us look bad if we don't maintain them.",
     "明白了。所以一开始就把期望值定得太高，如果我们无法保持，反而会给人留下坏印象。"),
    ("W", "Yeah. It's better to make sure you are putting in quality time instead of just a large quantity of time. And these efforts can easily be demonstrated by the results we achieve.",
     "是的。最好是确保你投入的是高质量的时间，而不只是大量的时间。而这些努力很容易通过我们取得的成果体现出来。"),
    ("M", "What about helping others at work? Should you try and go beyond your normal responsibilities and offer to help people with their projects?",
     "那在工作中帮助他人呢？我们应该尝试超越本职责任，主动帮助别人做项目吗？"),
    ("W", "Extend your assistance to those who need it, but only as long as your own work will not go unattended. If someone can benefit from your assistance or advice, help them out to gain their respect and trust.",
     "向需要帮助的人伸出援手，但前提是你自己的工作不会被搁置。如果有人能从你的帮助或建议中受益，帮他们一把，以此赢得他们的尊重和信任。"),
    ("M", "But it goes without saying that you shouldn't act like a know-it-all. Otherwise, you'll appear arrogant.",
     "但不言而喻，你不应该表现得无所不知。否则，你会显得傲慢。"),
    ("W", "Absolutely. Be humble. And you'll get a lot of time later on to show your genius.",
     "完全正确。要保持谦虚。以后你会有很多机会展示你的才华。"),
]

SET1_CONV2 = [
    ("W", "I think we first need to decide how to divide up the presentation responsibilities. From what I recall, the presentation consists of five parts, not including the introduction and conclusion. That would mean altogether we need to allocate seven parts between the two of us.",
     "我想我们首先需要决定如何分配演示任务。据我回忆，演示由五个部分组成，不包括引言和结论。也就是说，我们两人总共需要分配七个部分。"),
    ("M", "So we have the abstract, the background research, the project design, the results, and the discussion portions. As the abstract section only applies to the article, we needn't include it in the presentation. How would you suggest we dole out the rest?",
     "也就是摘要、背景研究、项目设计、结果和讨论这几个部分。由于摘要部分只适用于论文，我们不需要把它包括在演示中。剩下的部分你建议怎么分配？"),
    ("W", "How do you feel about handling the background bit? In this way, we can both discuss the part of the project that we devoted most of our time to.",
     "你觉得由你来负责背景部分怎么样？这样，我们都可以讲述自己投入时间最多的那部分项目。"),
    ("M", "Hold on a minute. You want me, the one who did the bulk of the task, to also do the majority of the presentation? The background research, which was so meticulous, took more than a month.",
     "等一下。你的意思是让我这个承担了大部分工作任务的人，再承担大部分的演示汇报？背景研究那么细致，花了一个多月的时间。"),
    ("W", "Okay, okay, I get it. Quit your moaning. I appreciate the rigorous work ethic you applied to the research, but not the sarcasm that comes up every time I mention it. What do you think would be a fair arrangement?",
     "好吧，好吧，我明白了。别再抱怨了。我很欣赏你在研究中一丝不苟的职业操守，但每次我一提起这事你话里就带刺，这我可欣赏不来。你觉得怎样安排才算公平？"),
    ("M", "I think the best arrangement would be to split the research into two parts: before 1980, and afterward. I will take the before portion and you would be assigned the after 1980, leaving the project and results. I volunteered to describe the project, but as I struggled a bit with the statistics in the results section, how about you handling that?",
     "我认为最好的安排是把研究分成两部分：1980年之前和之后。我负责前一部分，你负责1980年之后的部分，剩下项目和结果。我自愿讲述项目部分，但由于我在结果部分的统计数据上有些吃力，由你来负责怎么样？"),
    ("W", "That's agreeable to me. I propose we both handle the discussion section in parts along with the question and answer afterward, leaving only the introduction and conclusion.",
     "我同意。我建议我们分工负责讨论部分，连同随后的问答环节，这样就只剩下引言和结论了。"),
    ("M", "I will take responsibility for the conclusion and put you in charge of the introduction. This will make it so that we alternate presenting so as to avoid sounding monotonous to the audience.",
     "我来负责结论部分，由你负责引言。这样我们就能交替演示，避免让观众觉得内容单调乏味。"),
]

# 第 1 套：题目
SET1_QUESTIONS = [
    {
        "num": 1,
        "stem": "What are the speakers mainly talking about?",
        "options": ["How to run one's business successfully.", "How to make progress in your career.", "Why few people can fully display their capabilities.", "Why young people seldom get the expected promotion."],
        "stemZh": "对话人主要在讨论什么？",
        "optionsZh": ["如何成功经营企业。", "如何在职业上取得进展。", "为什么很少有人能够充分发挥自己的能力。", "为什么年轻人很少能获得预期的晋升。"],
        "answer": "B",
        "analysis": "对话开篇男士提到，今天他们邀请了职业发展顾问露西·威廉姆斯来分享如何在职场中取得成功（how to get ahead at work）。B项是对录音中how to get ahead at work的同义转述，故为答案。A项中的“经营企业”在录音中未被提及，故排除；C项中的“充分发挥自己的能力”在录音中未被提及，故排除；D项是依据录音中Many of us never seem to get promoted设置的干扰项，但录音中说的是我们中的许多人似乎从未得到晋升，而并非特指年轻人很少获得晋升，故排除。",
    },
    {
        "num": 2,
        "stem": "What does the woman say is one mistake people make?",
        "options": ["To mix and interact with peers within the organization.", "To restrict their connections exclusively to colleagues.", "To limit communication only to their superiors.", "To underestimate their role in the company."],
        "stemZh": "女士说人们犯的一个错误是什么？",
        "optionsZh": ["与组织内的同龄人交流互动。", "只和同事进行沟通。", "只和他们的上级交流。", "低估他们在公司中的作用。"],
        "answer": "C",
        "analysis": "女士提到，人们所犯的一个错误是只和上司沟通（to limit communication only to their bosses）。C项是对录音中to limit communication only to their bosses的同义转述，故为答案。A项中“同龄人”在录音中未被提及，故排除；B项是根据录音中limit communication only to their bosses设置的干扰项，但录音中说的是只和老板交流，而不是只和同事交流，故排除；D项是根据录音中underestimate your colleagues设置的干扰项，但录音中说的是不要低估同事是很重要的，而不是低估他们在公司中的作用，且这并不是女士提到的人们犯的一个错误，故排除。",
    },
    {
        "num": 3,
        "stem": "What does the woman advise people to do in their work?",
        "options": ["Put in quality time.", "Communicate with the managers.", "Make greater efforts.", "Demonstrate the final results."],
        "stemZh": "女士建议人们在工作中做什么？",
        "optionsZh": ["投入高质量的时间。", "和管理者们沟通。", "付出更多的努力。", "展示最终的结果。"],
        "answer": "A",
        "analysis": "女士提到，与其只是投入大量时间，不如确保你投入的是高质量的时间（putting in quality time），而非单纯追求时间总量的增加。A项是对录音中putting in quality time的同义转述，故为答案。录音中女士说的是，只和他们的上级交流是人们犯的一个错误，女士并未建议和管理者们沟通，故排除B项；C项是根据录音中trying to take on too much work设置的干扰项，但录音中女士说的是不建议承担过多的工作，故排除；D项是根据录音中demonstrated by the results设置的干扰项，但录音中说的是这些努力可通过取得的结果轻松证明，而不是女士建议展示最终的结果，故排除。",
    },
    {
        "num": 4,
        "stem": "Why does the man say one should not act like a know-it-all?",
        "options": ["To show their talents.", "To gain due respect.", "To avoid suffering humiliation.", "To avoid appearing arrogant."],
        "stemZh": "为什么男士说一个人不应该表现得像无所不知一样？",
        "optionsZh": ["为了展示他们的天赋。", "为了赢得应有的尊重。", "为了防止遭受羞辱。", "为了避免显得傲慢。"],
        "answer": "D",
        "analysis": "男士提到，但不言而喻，你不应该表现得像无所不知一样。否则，你会显得傲慢（you'll appear arrogant）。D项是对录音中you'll appear arrogant的概括转述，故为答案。A项是根据录音中show your genius设置的干扰项，但录音中说的是要谦虚，以后有机会展示天赋，并不是不应该表现得像无所不知一样的原因，且这句话并不是男士说的，故排除；B项是根据录音中gain their respect设置的干扰项，但录音中说的是通过帮助他人从而赢得尊重，这不是不应该表现得像无所不知的原因，故排除；C项“为了防止遭受羞辱”在录音中未被提及，故排除。",
    },
    {
        "num": 5,
        "stem": "What does the woman say they first need to do?",
        "options": ["Decide how to divide up the presentation tasks.", "Investigate the available background research.", "Complete the project design together.", "Find a suitable topic for their article."],
        "stemZh": "女士表示他们首先需要做什么？",
        "optionsZh": ["决定如何分配演示任务。", "调查现有的背景研究。", "共同完成项目设计。", "为他们的论文找一个合适的题目。"],
        "answer": "A",
        "analysis": "女士提到，她认为他们首先需要决定如何分配演示任务（decide how to divide up the presentation responsibilities）。A项是对录音中divide up the presentation responsibilities的同义转述，故为答案。B项是根据录音中background research设置的干扰项，但录音中男士提到他已经花了一个月完成了背景研究，由此可知，首先需要做的并不是调查背景研究，故排除；C项是根据录音中project design设置的干扰项，但“项目设计”只是对话者提到的演示内容展示的一个部分，而不是他们需要首先做的事情，故排除；D项中的“找合适的题目”在录音中未被提及，故排除。",
    },
    {
        "num": 6,
        "stem": "Why does the man refuse to handle the background part?",
        "options": ["He wants to devote his time to other portions.", "He believes the woman is better able to handle it.", "He claims to have done most of the work already.", "He finds the woman more meticulous about details."],
        "stemZh": "男士为何拒绝处理背景部分？",
        "optionsZh": ["他想将时间投入到其他部分。", "他认为女士能更好地处理背景部分。", "他声称自己已经完成大部分工作。", "他认为女士在细节上更加细致。"],
        "answer": "C",
        "analysis": "男士提到，你的意思是让我这个承担了大部分工作任务的人（the one who did the bulk of the task），再承担大部分的演示汇报？背景研究那么细致，花了一个多月的时间呢。C项是对录音中the one who did the bulk of the task的同义转述，故为答案。“将时间投入到其他部分”在录音中未被提及，故排除A项；“女士能更好地处理背景部分”在录音中未被提及，故排除B项；D项是根据录音中meticulous一词设置的干扰项，但录音中提到的是背景研究是非常细致的，并不是女士更加细致，故排除。",
    },
    {
        "num": 7,
        "stem": "What does the woman urge the man to stop doing?",
        "options": ["Questioning.", "Complaining.", "Arguing.", "Worrying."],
        "stemZh": "女士敦促男士停止做什么？",
        "optionsZh": ["质疑。", "抱怨。", "争论。", "担心。"],
        "answer": "B",
        "analysis": "女士提到，请别再抱怨了（Quit your moaning）。B项是对录音中moaning的同义转述，故为答案。A、C、D项在录音中均未被提及，故均排除。",
    },
    {
        "num": 8,
        "stem": "Why does the man suggest he present the conclusion and the woman do the introduction?",
        "options": ["To avoid sounding monotonous to the listeners.", "To make the division of labor more reasonable.", "To keep himself from being overburdened.", "To bring their capabilities fully into play."],
        "stemZh": "为什么男士建议自己负责结论部分，女士负责引言？",
        "optionsZh": ["为了避免让听众觉得内容单调乏味。", "为了使劳动分工更加合理。", "为了避免让自己负担过重。", "为了充分发挥他们的能力。"],
        "answer": "A",
        "analysis": "男士提到，这可使我们交替呈现内容，从而避免让观众觉得内容单调乏味（to avoid sounding monotonous to the audience）。A项是对录音中to avoid sounding monotonous to the audience的同义转述，故为答案。二人实现分工均衡是整场对话的整体诉求，而非分配引言和结论这两个部分的直接目的，故排除B项；C、D项在录音中均未被提及，故均排除。",
    },
]

# ============================================================
# 第 2 套：对话原文
# ============================================================
SET2_CONV1 = [
    ("W", "Hi, Frank. Are you working through your lunch hour again?",
     "嗨，弗兰克。你又在午休时间加班了？"),
    ("M", "No, not at all. It's my tenth wedding anniversary next week and I promised Jane that I would book a city break for us as I have annual leave to take. And it would be nice to celebrate somewhere warm. So I'm trying to book something in Barcelona.",
     "不，完全不是。下周是我结婚十周年纪念日，我答应过简，要为她安排一次城市短途旅行，因为我有年假要休。去一个温暖的地方庆祝会很不错。所以我正在预订巴塞罗那的行程。"),
    ("W", "That sounds so romantic. I adore Barcelona. It's such a fabulous cosmopolitan city. There's so much to do there: excellent food and that cathedral that they are still building after about 150 years. Very cool.",
     "听起来太浪漫了。我喜欢巴塞罗那。那真是一座美妙的大都会城市。那里有太多可去的地方：美味的食物，还有那座建了大约150年仍在修建的大教堂。非常棒。"),
    ("M", "I know, but the anniversary is looming and I'm still scrambling to find accommodation. Everything is either wildly expensive or already fully booked. I'm starting to feel a bit frantic.",
     "我知道，但结婚纪念日眼看就要到了，我还在四处找住处。所有地方要么贵得离谱，要么已经全部订满。我开始感到有些慌乱了。"),
    ("W", "Well, if you are going for a whole week, why don't you do a couple of nights in somewhere really glamorous and then do the rest of the week a bit further up the coast where the accommodation is cheaper? And that will offset the cost of the expensive place.",
     "嗯，如果你们要去整整一周，为什么不在某个非常豪华的地方住上几晚，然后这周剩下的时间住在离海岸稍远一些、住宿更便宜的地方呢？这样就能抵消昂贵住宿的花费了。"),
    ("M", "That might be a good plan. It's not too expensive to rent a car, so we could still drive into the city. Yes, there are lots of places outside the city that have pools and are all inclusive, so we wouldn't even need to pay for food or drinks. I'll send a query now about the dates we're interested in.",
     "这或许是个好计划。租车不太贵，所以我们还是可以开车进城。是的，城外有很多带游泳池的全包式住所，这样我们甚至不需要付餐饮费用。我现在就发个咨询，问问我们感兴趣的日期。"),
    ("W", "That sounds perfect. I'm sure that Jane will be absolutely thrilled to bits. I really do recommend visiting that cathedral. You can go all the way up to the top of it, but you need to go up a really steep spiral staircase to get there.",
     "听起来完美极了。我相信简一定会欣喜若狂。我真的推荐去参观那座大教堂。你可以一路爬到教堂顶端，不过你需要爬一段非常陡峭的螺旋楼梯才能到达。"),
    ("M", "Considering Jane is terrified of heights, I think if I tried to make her do that, I would come back divorced. Thanks for the help though. It was turning into a logistical nightmare.",
     "考虑到简恐高，我想如果我试图让她那么做，我回来时恐怕就变成离婚人士了。不过还是谢谢你的帮助。这趟旅行原本快变成一场后勤噩梦了。"),
]

SET2_CONV2 = [
    ("W", "Hey there, Paul! How's it going?",
     "嘿，保罗！最近怎么样？"),
    ("M", "Oh, Suzanne. Just keeping busy with the usual stuff, filling prescriptions, talking to patients about their medications, that kind of thing. How about you?",
     "哦，苏珊娜。一直忙着处理常规工作：配药、和患者讨论他们的用药方案，诸如此类。你呢？"),
    ("W", "Same here, although I did have an interesting case come in this morning. A patient came in inquiring about a medication that had a potential interaction with another medication she was already taking.",
     "我也一样，不过今天早上我确实遇到了一个有趣的病例。一位患者前来咨询一种药物，这种药可能与她已经在服用的另一种药物存在潜在的相互作用。"),
    ("M", "Oh, that's always tricky. What did you do?",
     "哦，那种情况总是很棘手。你是怎么处理的？"),
    ("W", "I explained the issue to her as best I could and recommended she double-check with her doctor. And you know what? She actually followed my advice and the doctor ended up switching the patient's medication.",
     "我尽我所能向她解释了这个问题，并建议她与医生再次核对确认。你知道吗？她实际上采纳了我的建议，医生最终调整了患者的用药方案。"),
    ("M", "Ah, that's great. You must feel quite accomplished.",
     "啊，太好了。你一定很有成就感。"),
    ("W", "Totally. These moments are the highlights of my routine work, employing my pharmaceutical expertise to the benefit of people's health and well-being.",
     "当然。这些时刻是我日常工作中的亮点，运用我的药学专业知识造福人们的健康与幸福。"),
    ("M", "I fully agree. Unfortunately, the opposite is true when the patient is too stubborn and they refuse to listen to us.",
     "我完全同意。不幸的是，如果患者过于固执、拒绝听从我们的建议，情况就恰恰相反了。"),
    ("W", "So true. In other developments, we've had a lot of people coming in to get their flu shots, which is always good to see.",
     "确实如此。另外，最近有很多人来接种流感疫苗，看到这个总是令人欣慰。"),
    ("M", "Good, good. I've been working on a new medication therapy management program for our patients with chronic conditions. It helps patients manage their medications more effectively.",
     "很好，很好。我一直在为患有慢性疾病的患者开发一项新的药物治疗管理方案。它帮助患者更有效地管理他们的用药。"),
    ("W", "That sounds interesting.",
     "听起来很有意思。"),
    ("M", "We review all of their medications and make sure that they're taking them as prescribed. We also look for any potential drug interactions or side effects. Patient response has so far been very positive. Some have reported seeing improvements in their health, which is really rewarding to see.",
     "我们会检查他们的所有用药，确保他们按处方服药。我们还会排查任何潜在的药物相互作用或副作用。目前为止患者的反馈非常积极。一些人报告健康状况有所改善，看到这些真的很有成就感。"),
    ("W", "That's great to hear. Do you use text message reminders?",
     "听到这些太好了。你们使用短信提醒吗？"),
    ("M", "Yes, absolutely.",
     "是的，当然。"),
    ("W", "It's a great idea. Medication non-adherence is a big problem, especially for older patients.",
     "这是个好主意。不遵从医嘱用药是个大问题，尤其是对老年患者而言。"),
    ("M", "We're still in the early stages of the program, but I'm hopeful that it will make a real difference for our patients.",
     "这个方案仍处于早期阶段，但我希望它能为我们的患者带来真正的改变。"),
]

# 第 2 套：题目
SET2_QUESTIONS = [
    {
        "num": 1,
        "stem": "What is the man planning to do?",
        "options": ["Celebrate his 10th wedding anniversary.", "Celebrate his promotion in Barcelona.", "Give his wife a pleasant surprise.", "Ask for leave to visit Barcelona."],
        "stemZh": "男士打算做什么？",
        "optionsZh": ["庆祝他的十周年结婚纪念日。", "庆祝他在巴塞罗那获得晋升。", "给他的妻子一个惊喜。", "请假前往巴塞罗那游玩。"],
        "answer": "A",
        "analysis": "男士提到，下周是他结婚十周年纪念日，他向妻子简承诺会安排一次城市短途旅行，因为他每年都可以休年假。男士还提到，所以他正在尝试预订巴塞罗那的行程。由此可知，男士打算去巴塞罗那庆祝他的十周年结婚纪念日。A项是对录音信息的概括转述，故为答案。录音中并未提及男士获得晋升，B项无中生有，故排除；男士只提到计划带妻子出行庆祝结婚纪念日，并没有提到要给妻子惊喜，C项过度推断，故排除；D项是依据录音中I'm trying to book something in Barcelona设置的干扰，但录音中说的是男士可以“利用年假去巴塞罗那”，而不是“请假前往巴塞罗那”，故排除。",
    },
    {
        "num": 2,
        "stem": "Why is the man starting to feel a bit frantic?",
        "options": ["He is unable to find some inexpensive accommodation.", "There are few warm places to go at this time of year.", "There is so much for him to do before going on vacation.", "He is afraid Barcelona may not be so fabulous as expected."],
        "stemZh": "男士为何开始感到有些慌乱？",
        "optionsZh": ["他无法找到便宜的住宿。", "每年这个时候温暖的地方很少。", "去度假前他有很多事情要做。", "他担心巴塞罗那可能不如预期般美好。"],
        "answer": "A",
        "analysis": "男士提到，他还在忙着找住处，所有地方要么价格贵得离谱，要么已经全部订满，他开始感到有些慌乱了。由此可知，男士慌乱的原因是他无法找到便宜的住宿。A项是对录音信息的概括转述，故为答案。B项是依据it would be nice to celebrate somewhere warm设置的干扰，但录音中只表明了男士选择温暖的巴塞罗那作为出行地点，不存在温暖的出行地很少的问题，故排除；C项和D项在录音中均未被提及，故排除。",
    },
    {
        "num": 3,
        "stem": "What does the woman suggest the man do?",
        "options": ["Rent a car to drive into the city and scenic spots so as to save the expenses on transportation.", "Spend a couple of nights in a glamorous hotel and the rest of the week in less expensive places.", "Find all-inclusive accommodation to eliminate the need to pay for food and drinks.", "Stay in a hotel away from the coast where the accommodation is less expensive."],
        "stemZh": "女士给男士提了什么建议？",
        "optionsZh": ["租一辆车，驾车前往市区和景点，以节省交通费用。", "在豪华酒店住几晚，这周剩下的时间住在便宜的地方。", "寻找全包式住宿，省去餐饮费用。", "选择远离海岸的酒店，住宿更便宜。"],
        "answer": "B",
        "analysis": "女士提到，如果打算待一整周，为什么不选在某个非常豪华的地方住几晚，然后把剩下的时间安排在距离海岸稍远一些、住宿更便宜的地方。B项是对录音信息的同义转述，故为答案。A项中的“租车”以及C项中的“全包式住宿”均是男士听完女士建议后自己联想到的内容，并非女士给出的建议，故排除；D项是依据录音中a bit further up the coast where the accommodation is cheaper设置的干扰，但录音中女士建议的是在某个非常豪华的地方住几晚，然后把剩下的时间安排在距离海岸稍远一些、住宿更便宜的地方，而不只是“选择远离海岸的酒店”，故排除。",
    },
    {
        "num": 4,
        "stem": "What does the man say about his wife Jane?",
        "options": ["She is sure to like the cathedral.", "She is a romantic at heart.", "She is no good at logistics.", "She is scared of heights."],
        "stemZh": "男士是如何描述他的妻子简的？",
        "optionsZh": ["她一定会喜欢大教堂。", "她内心是个浪漫主义者。", "她不擅长事务安排。", "她害怕高处。"],
        "answer": "D",
        "analysis": "男士提到，妻子简对高处感到极度恐惧（Jane is terrified of heights）。D项是对录音中Jane is terrified of heights的同义转述，故为答案。录音中男士未提及“她（妻子简）一定会喜欢大教堂”，A项无中生有，故排除；B项是依据女士提到That sounds so romantic设置的干扰，但女士此处是感叹男士的计划听起来很浪漫，而不是“她（妻子简）内心是个浪漫主义者”，故排除；C项是依据男士提到的turning into a logistical nightmare设置的干扰，但录音中说的是，出行将“变成一场事务安排的噩梦”，而不是“她（妻子简）不擅长事务安排”，故排除。",
    },
    {
        "num": 5,
        "stem": "What do we learn about the speakers?",
        "options": ["They often share each other's experiences.", "They enjoy interacting with patients.", "They always deal with tricky things.", "They are both pharmacists."],
        "stemZh": "关于两位说话者，我们能了解到什么？",
        "optionsZh": ["二人经常互相分享彼此的经历。", "他们享受和患者交流。", "他们总是处理棘手的问题。", "两人都是药剂师。"],
        "answer": "D",
        "analysis": "男士提到，他一直在处理常规工作，包括配药、与患者讨论其用药方案等。女士提到，她也一样。由此可知，两人都是药剂师，故D项为正确答案。录音中未提及二人经常互相分享彼此的经历，A项无中生有，故排除；B项是依据录音中talking to patients设置的干扰，但录音中男士说的是他一直在处理常规工作，其中包括与患者讨论其用药方案，而不是“他们享受和患者交流”，故排除；C项是依据录音中男士说that's always tricky设置的干扰，但录音中男士是感叹女士遇到的病例棘手，而不是“他们总是处理棘手的问题”，故排除。",
    },
    {
        "num": 6,
        "stem": "What does the woman say about an interesting case she had?",
        "options": ["The doctor ended up admitting his mistake.", "The patient consulted another doctor.", "The patient actually took her advice.", "The doctor double-checked with her."],
        "stemZh": "女士就她遇到的一个有趣病例说了些什么？",
        "optionsZh": ["医生最终承认了自己的错误。", "患者咨询了另一位医生。", "患者实际上采纳了她的建议。", "医生与她再次核对确认。"],
        "answer": "C",
        "analysis": "女士提到，她（患者）实际上遵循了她的建议（followed my advice）。C项是对录音中followed my advice的同义转述，故为答案。录音中未提及医生最终承认了自己的错误，医生只是“调整了患者的用药方案”，故排除A项；录音中未提及患者咨询了另一位医生，故排除B项；D项是依据录音中double-check设置的干扰，但录音中说的是女士建议患者向医生再次核对确认一下，而不是医生与她再次核对确认，故排除。",
    },
    {
        "num": 7,
        "stem": "What does the man say he has been working on?",
        "options": ["A proposal for administering flu shots more effectively.", "A new medication therapy management program.", "A novel strategy to persuade stubborn patients.", "A therapy for patients with similar conditions."],
        "stemZh": "男士说他一直在从事什么工作？",
        "optionsZh": ["一项更高效接种流感疫苗的提案。", "一项新的药物治疗管理方案。", "一种劝说固执患者的新策略。", "一种针对患有相似病症患者的疗法。"],
        "answer": "B",
        "analysis": "男士提到，他一直在为患有慢性疾病的患者开发一项新的药物治疗管理方案（a new medication therapy management program）。B项是对录音中a new medication therapy management program的原词复现，故为答案。A项是依据录音中flu shots设置的干扰，但录音中说的是“接诊了许多前来接种流感疫苗的患者”，而不是提出“一项更高效接种流感疫苗的提案”，故排除；C项是依据录音中patient is too stubborn设置的干扰，但录音中男士说的是“患者过于固执”，而不是提出“一种劝说固执患者的新策略”，故排除；录音中男士提到他“一直在为患有慢性疾病的患者开发一项新的药物治疗管理方案”，并不只是为“患有相似病症”的患者，D项与录音不符，故排除。",
    },
    {
        "num": 8,
        "stem": "What is a big problem, especially for older patients, according to the woman?",
        "options": ["Inability to send text messages.", "Distrust in pharmaceutical experts.", "Medication non-adherence.", "Need for constant reminding."],
        "stemZh": "根据女士的说法，尤其对于老年患者而言，什么是一个大问题？",
        "optionsZh": ["无法发送短信。", "对药学专家不信任。", "不遵从医嘱用药。", "需要不断提醒。"],
        "answer": "C",
        "analysis": "女士提到，不遵从医嘱用药是一个大问题，尤其对老年患者而言（Medication non-adherence is a big problem, especially for older patients）。C项是对录音中Medication non-adherence的原词复现，故为答案。A项是依据录音中text message设置的干扰，但录音中女士是在询问男士“是否使用短信提醒”，而不是说老年患者“无法发送短信”，故排除；录音中未提及老年患者“对药学专家不信任”，B项无中生有，故排除；D项是依据录音中reminders设置的干扰，但录音中女士是在询问男士“是否使用短信提醒”，而不是说老年患者的大问题在于“需要不断提醒”，故排除。",
    },
]


def build_paper(set_number, conv1, conv2, questions, duration, audio_path):
    """构建一套 conversation paper（含时间戳估算）。"""
    # ---------- 组装句子 ----------
    sentences = []
    # 开场白（固定 ~0-36s，与现有数据一致）
    opening_ends = [2.4, 5.7, 6.6, 11.9, 15.7, 20.0, 27.9, 33.9]
    t = 0.11
    for i, (en, cn) in enumerate(OPENING):
        end = opening_ends[i]
        sentences.append({"en": en, "cn": cn, "start": round(t, 2), "end": round(end, 2)})
        t = end + 0.4

    # Conversation One 标题
    conv1_start = 34.9
    sentences.append({"en": "Conversation One", "cn": "对话一", "start": 34.91, "end": 36.16})
    conv1_sentence_start_idx = len(sentences)

    # 对话一的句子（时间从 36.6 开始，到 Q1 前）
    # 结构时间分配：对话一 + Q1-4 + Conversation Two + 对话二 + Q5-8 = duration - 36.6
    body_start = 36.6
    # 预留问题时间：每个问题约 16s（题目朗读+停顿）
    q_time = 16.0 * 8
    # Conversation Two 标题约 1.5s
    header2_time = 1.5
    body_total = duration - body_start - q_time - header2_time - 1.0  # 尾部余量

    # 按字符数分配对话时间
    total_chars = sum(len(en) for _, en, _ in conv1) + sum(len(en) for _, en, _ in conv2)
    conv1_chars = sum(len(en) for _, en, _ in conv1)
    conv1_time = body_total * conv1_chars / total_chars
    conv2_time = body_total - conv1_time

    # 对话一句子时间戳
    cur = body_start
    q1_idx = conv1_sentence_start_idx
    for spk, en, cn in conv1:
        seg = conv1_time * len(en) / conv1_chars
        sentences.append({"en": f"{spk}: {en}" if False else en, "cn": cn,
                           "start": round(cur, 2), "end": round(cur + seg - 0.2, 2)})
        cur += seg
    # 问题句子 Q1-4
    q_starts = {}
    for i, q in enumerate(questions[:4]):
        qsent = f"Question {q['num']}. {q['stem']}"
        q_starts[q['num']] = round(cur, 2)
        sentences.append({"en": qsent, "cn": f"问题{q['num']}。{q['stemZh']}",
                          "start": round(cur, 2), "end": round(cur + 3.5, 2)})
        cur += 16.0

    # Conversation Two 标题
    sentences.append({"en": "Conversation Two", "cn": "对话二",
                      "start": round(cur, 2), "end": round(cur + 1.4, 2)})
    cur += 1.6
    conv2_sentence_start_idx = len(sentences)

    # 对话二句子时间戳
    for spk, en, cn in conv2:
        seg = conv2_time * len(en) / sum(len(e) for _, e, _ in conv2)
        sentences.append({"en": en, "cn": cn, "start": round(cur, 2), "end": round(cur + seg - 0.2, 2)})
        cur += seg
    # 问题句子 Q5-8
    for q in questions[4:]:
        qsent = f"Question {q['num']}. {q['stem']}"
        q_starts[q['num']] = round(cur, 2)
        sentences.append({"en": qsent, "cn": f"问题{q['num']}。{q['stemZh']}",
                          "start": round(cur, 2), "end": round(cur + 3.5, 2)})
        cur += 16.0

    # ---------- 组装题目 ----------
    out_questions = []
    # 答案句索引（依据 [N] 标记所在对话的位置，指向对应对话中的句子）
    answer_idx = {
        # 第1套: Q1-Q4 在对话一(索引从conv1开始), Q5-Q8 在对话二
        1: 0, 2: 1, 3: 7, 4: 10, 5: 0, 6: 3, 7: 4, 8: 7,
    }
    for q in questions:
        n = q["num"]
        base = conv1_sentence_start_idx if n <= 4 else conv2_sentence_start_idx
        idx = answer_idx.get(n, 0)
        out_questions.append({
            "num": q["num"],
            "stem": q["stem"],
            "options": q["options"],
            "stemZh": q["stemZh"],
            "optionsZh": q["optionsZh"],
            "answer": q["answer"],
            "analysis": q["analysis"],
            "start": q_starts[n],
            "answerSentenceIndices": [base + idx],
        })

    paper = {
        "id": f"cet6-conversation-202606-s{set_number}",
        "exam": "cet6",
        "scope": "section",
        "category": "conversation",
        "categoryName": "长对话",
        "title": f"2026 年 06 月 · 第 {set_number} 套",
        "duration": round(duration, 2),
        "questions": out_questions,
        "sentences": sentences,
        "questionCount": 8,
        "audioPath": audio_path,
    }
    return paper


# ============================================================
# 生成并写入
# ============================================================
DUR1 = 402.34  # set1 音频实测时长
DUR2 = 410.15  # set2 音频实测时长

paper1 = build_paper(1, SET1_CONV1, SET1_CONV2, SET1_QUESTIONS, DUR1,
                     "/static/cet6/cet6_2026_06_set1_long_dialogue.m4a")
paper2 = build_paper(2, SET2_CONV1, SET2_CONV2, SET2_QUESTIONS, DUR2,
                     "/static/cet6/cet6_2026_06_set2_long_dialogue.m4a")

for set_number, paper in [(1, paper1), (2, paper2)]:
    path = f"/home/z/my-project/public/nangua-data/cet6-2026-June-s{set_number}.json"
    with open(path) as f:
        data = json.load(f)
    # 移除可能已存在的 conversation（幂等）
    data["papers"] = [p for p in data["papers"] if p["category"] != "conversation"]
    # conversation 应排在最前（Section A 在 Section B/C 之前）
    data["papers"].insert(0, paper)
    with open(path, "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"✓ 写入 {path}: {len(data['papers'])} papers, "
          f"总题数 {sum(len(p['questions']) for p in data['papers'])}, "
          f"conversation 句子数 {len(paper['sentences'])}")

# 验证
print("\n=== 验证 ===")
for set_number in [1, 2]:
    path = f"/home/z/my-project/public/nangua-data/cet6-2026-June-s{set_number}.json"
    with open(path) as f:
        data = json.load(f)
    cats = [p["category"] for p in data["papers"]]
    total_q = sum(len(p["questions"]) for p in data["papers"])
    print(f"s{set_number}: papers={cats}, 总题数={total_q} (期望 25)")
    conv = next(p for p in data["papers"] if p["category"] == "conversation")
    print(f"  conversation: {len(conv['questions'])} 题, answers: {''.join(q['answer'] for q in conv['questions'])}")
    print(f"  Q1-8 starts: {[conv['questions'][i]['start'] for i in range(8)]}")
    print(f"  最后一句 end: {conv['sentences'][-1]['end']} (音频时长 {conv['duration']})")
