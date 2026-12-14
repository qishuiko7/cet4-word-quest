/**
 * 内置 CET-4 高频词库
 *
 * 字段说明：
 *   id       唯一编号，用于进度记录与错词本索引
 *   word     英文单词
 *   phonetic 国际音标
 *   pos      词性缩写
 *   meaning  中文释义（多义项用「；」分隔，第一个为最常用义）
 *   example  英文例句
 *   exampleCn 例句中文翻译
 *
 * 说明：词库为静态数据，新增词条只需在数组末尾追加，
 * 页面逻辑按 id 索引，无需改动其他文件。
 */

const WORDS = [
  { id: 1, word: 'abandon', phonetic: '/əˈbændən/', pos: 'v.', meaning: '放弃；抛弃', example: 'They had to abandon the plan.', exampleCn: '他们不得不放弃这个计划。' },
  { id: 2, word: 'ability', phonetic: '/əˈbɪləti/', pos: 'n.', meaning: '能力；才能', example: 'She has the ability to solve hard problems.', exampleCn: '她有解决难题的能力。' },
  { id: 3, word: 'absolute', phonetic: '/ˈæbsəluːt/', pos: 'adj.', meaning: '绝对的；完全的', example: 'The room was in absolute darkness.', exampleCn: '房间里一片漆黑。' },
  { id: 4, word: 'absorb', phonetic: '/əbˈzɔːrb/', pos: 'v.', meaning: '吸收；吸引', example: 'Plants absorb water through their roots.', exampleCn: '植物通过根部吸收水分。' },
  { id: 5, word: 'academic', phonetic: '/ˌækəˈdemɪk/', pos: 'adj.', meaning: '学术的；学院的', example: 'His academic record is excellent.', exampleCn: '他的学业成绩很优秀。' },
  { id: 6, word: 'accelerate', phonetic: '/əkˈseləreɪt/', pos: 'v.', meaning: '加速；促进', example: 'The car accelerated smoothly.', exampleCn: '汽车平稳地加速了。' },
  { id: 7, word: 'access', phonetic: '/ˈækses/', pos: 'n./v.', meaning: '通道；使用权；访问', example: 'Students have free access to the library.', exampleCn: '学生可以免费使用图书馆。' },
  { id: 8, word: 'accommodate', phonetic: '/əˈkɑːmədeɪt/', pos: 'v.', meaning: '容纳；提供住宿；适应', example: 'The hall can accommodate 500 people.', exampleCn: '这个大厅能容纳五百人。' },
  { id: 9, word: 'accompany', phonetic: '/əˈkʌmpəni/', pos: 'v.', meaning: '陪伴；伴随', example: 'She accompanied me to the station.', exampleCn: '她陪我去了车站。' },
  { id: 10, word: 'accomplish', phonetic: '/əˈkɑːmplɪʃ/', pos: 'v.', meaning: '完成；实现', example: 'We accomplished the task on time.', exampleCn: '我们按时完成了任务。' },
  { id: 11, word: 'accurate', phonetic: '/ˈækjərət/', pos: 'adj.', meaning: '准确的；精确的', example: 'The report gives an accurate picture.', exampleCn: '这份报告给出了准确的描述。' },
  { id: 12, word: 'accuse', phonetic: '/əˈkjuːz/', pos: 'v.', meaning: '指责；控告', example: 'He was accused of cheating.', exampleCn: '他被指控作弊。' },
  { id: 13, word: 'achieve', phonetic: '/əˈtʃiːv/', pos: 'v.', meaning: '实现；达到', example: 'She achieved her goal at last.', exampleCn: '她终于实现了目标。' },
  { id: 14, word: 'acknowledge', phonetic: '/əkˈnɑːlɪdʒ/', pos: 'v.', meaning: '承认；致谢', example: 'He acknowledged his mistake.', exampleCn: '他承认了自己的错误。' },
  { id: 15, word: 'acquire', phonetic: '/əˈkwaɪər/', pos: 'v.', meaning: '获得；学到', example: 'Children acquire language quickly.', exampleCn: '儿童学习语言很快。' },
  { id: 16, word: 'adapt', phonetic: '/əˈdæpt/', pos: 'v.', meaning: '适应；改编', example: 'It takes time to adapt to a new city.', exampleCn: '适应一座新城市需要时间。' },
  { id: 17, word: 'adequate', phonetic: '/ˈædɪkwət/', pos: 'adj.', meaning: '充足的；适当的', example: 'The food supply is adequate.', exampleCn: '食物供应是充足的。' },
  { id: 18, word: 'adjust', phonetic: '/əˈdʒʌst/', pos: 'v.', meaning: '调整；适应', example: 'Please adjust the volume.', exampleCn: '请调整一下音量。' },
  { id: 19, word: 'admire', phonetic: '/ədˈmaɪər/', pos: 'v.', meaning: '钦佩；欣赏', example: 'I admire her courage.', exampleCn: '我钦佩她的勇气。' },
  { id: 20, word: 'adopt', phonetic: '/əˈdɑːpt/', pos: 'v.', meaning: '采用；收养', example: 'The company adopted a new policy.', exampleCn: '公司采用了新政策。' },
  { id: 21, word: 'advocate', phonetic: '/ˈædvəkeɪt/', pos: 'v./n.', meaning: '提倡；拥护者', example: 'She advocates healthy eating.', exampleCn: '她提倡健康饮食。' },
  { id: 22, word: 'affect', phonetic: '/əˈfekt/', pos: 'v.', meaning: '影响；感动', example: 'Weather affects our mood.', exampleCn: '天气会影响我们的情绪。' },
  { id: 23, word: 'afford', phonetic: '/əˈfɔːrd/', pos: 'v.', meaning: '负担得起；提供', example: 'We cannot afford a new car.', exampleCn: '我们买不起新车。' },
  { id: 24, word: 'aggressive', phonetic: '/əˈɡresɪv/', pos: 'adj.', meaning: '好斗的；积极进取的', example: 'He took an aggressive approach.', exampleCn: '他采取了积极进取的做法。' },
  { id: 25, word: 'alter', phonetic: '/ˈɔːltər/', pos: 'v.', meaning: '改变；修改', example: 'Nothing can alter the fact.', exampleCn: '什么也无法改变这个事实。' },
  { id: 26, word: 'alternative', phonetic: '/ɔːlˈtɜːrnətɪv/', pos: 'n./adj.', meaning: '替代方案；可供选择的', example: 'We need an alternative plan.', exampleCn: '我们需要一个备选方案。' },
  { id: 27, word: 'ambiguous', phonetic: '/æmˈbɪɡjuəs/', pos: 'adj.', meaning: '模棱两可的', example: 'His answer was ambiguous.', exampleCn: '他的回答模棱两可。' },
  { id: 28, word: 'ambition', phonetic: '/æmˈbɪʃn/', pos: 'n.', meaning: '抱负；野心', example: 'Her ambition is to become a doctor.', exampleCn: '她的抱负是成为一名医生。' },
  { id: 29, word: 'analyze', phonetic: '/ˈænəlaɪz/', pos: 'v.', meaning: '分析；解析', example: 'Let us analyze the data first.', exampleCn: '我们先分析一下数据。' },
  { id: 30, word: 'anticipate', phonetic: '/ænˈtɪsɪpeɪt/', pos: 'v.', meaning: '预期；预料', example: 'We anticipate a busy season.', exampleCn: '我们预计会迎来旺季。' },
  { id: 31, word: 'anxiety', phonetic: '/æŋˈzaɪəti/', pos: 'n.', meaning: '焦虑；担心', example: 'Exam anxiety is common among students.', exampleCn: '考试焦虑在学生中很常见。' },
  { id: 32, word: 'apparent', phonetic: '/əˈpærənt/', pos: 'adj.', meaning: '明显的；表面上的', example: 'It was apparent that he was tired.', exampleCn: '很明显他累了。' },
  { id: 33, word: 'appeal', phonetic: '/əˈpiːl/', pos: 'v./n.', meaning: '呼吁；吸引；上诉', example: 'The design appeals to young people.', exampleCn: '这个设计吸引年轻人。' },
  { id: 34, word: 'appreciate', phonetic: '/əˈpriːʃieɪt/', pos: 'v.', meaning: '感激；欣赏；理解', example: 'I appreciate your help.', exampleCn: '我很感激你的帮助。' },
  { id: 35, word: 'approach', phonetic: '/əˈproʊtʃ/', pos: 'n./v.', meaning: '方法；接近', example: 'We tried a different approach.', exampleCn: '我们尝试了另一种方法。' },
  { id: 36, word: 'appropriate', phonetic: '/əˈproʊpriət/', pos: 'adj.', meaning: '合适的；恰当的', example: 'Wear appropriate clothes for the weather.', exampleCn: '根据天气穿合适的衣服。' },
  { id: 37, word: 'approve', phonetic: '/əˈpruːv/', pos: 'v.', meaning: '批准；赞成', example: 'The committee approved the budget.', exampleCn: '委员会批准了预算。' },
  { id: 38, word: 'arrange', phonetic: '/əˈreɪndʒ/', pos: 'v.', meaning: '安排；整理', example: 'She arranged the meeting for Friday.', exampleCn: '她把会议安排在周五。' },
  { id: 39, word: 'artificial', phonetic: '/ˌɑːrtɪˈfɪʃl/', pos: 'adj.', meaning: '人造的；人工的', example: 'Artificial intelligence is changing work.', exampleCn: '人工智能正在改变工作方式。' },
  { id: 40, word: 'aspect', phonetic: '/ˈæspekt/', pos: 'n.', meaning: '方面；外观', example: 'Consider every aspect of the problem.', exampleCn: '考虑问题的每个方面。' },
  { id: 41, word: 'assess', phonetic: '/əˈses/', pos: 'v.', meaning: '评估；评定', example: 'Teachers assess students every term.', exampleCn: '老师每学期评估学生。' },
  { id: 42, word: 'assign', phonetic: '/əˈsaɪn/', pos: 'v.', meaning: '分配；指派', example: 'The teacher assigned us a project.', exampleCn: '老师给我们布置了一个项目。' },
  { id: 43, word: 'assume', phonetic: '/əˈsuːm/', pos: 'v.', meaning: '假定；承担', example: 'Do not assume everyone agrees.', exampleCn: '不要假定所有人都同意。' },
  { id: 44, word: 'attach', phonetic: '/əˈtætʃ/', pos: 'v.', meaning: '附上；贴上', example: 'Please attach your photo.', exampleCn: '请附上你的照片。' },
  { id: 45, word: 'attempt', phonetic: '/əˈtempt/', pos: 'v./n.', meaning: '尝试；企图', example: 'He made an attempt to explain.', exampleCn: '他试图解释。' },
  { id: 46, word: 'attitude', phonetic: '/ˈætɪtuːd/', pos: 'n.', meaning: '态度；看法', example: 'A positive attitude helps a lot.', exampleCn: '积极的态度很有帮助。' },
  { id: 47, word: 'attract', phonetic: '/əˈtrækt/', pos: 'v.', meaning: '吸引；引起', example: 'The show attracted a big crowd.', exampleCn: '这场演出吸引了一大群人。' },
  { id: 48, word: 'authority', phonetic: '/əˈθɔːrəti/', pos: 'n.', meaning: '权威；当局', example: 'The local authority approved it.', exampleCn: '当地政府批准了此事。' },
  { id: 49, word: 'available', phonetic: '/əˈveɪləbl/', pos: 'adj.', meaning: '可获得的；有空的', example: 'Is the room still available?', exampleCn: '这个房间还有空吗？' },
  { id: 50, word: 'avoid', phonetic: '/əˈvɔɪd/', pos: 'v.', meaning: '避免；躲开', example: 'Try to avoid rush hour.', exampleCn: '尽量避开高峰时段。' },
  { id: 51, word: 'aware', phonetic: '/əˈwer/', pos: 'adj.', meaning: '意识到的；知道的', example: 'I was not aware of the change.', exampleCn: '我并不知道这个变动。' },
  { id: 52, word: 'balance', phonetic: '/ˈbæləns/', pos: 'n./v.', meaning: '平衡；余额', example: 'Keep a balance between work and life.', exampleCn: '在工作与生活之间保持平衡。' },
  { id: 53, word: 'barrier', phonetic: '/ˈbæriər/', pos: 'n.', meaning: '障碍；屏障', example: 'Language can be a barrier.', exampleCn: '语言可能成为障碍。' },
  { id: 54, word: 'behave', phonetic: '/bɪˈheɪv/', pos: 'v.', meaning: '表现；行为', example: 'The children behaved well.', exampleCn: '孩子们表现得很好。' },
  { id: 55, word: 'benefit', phonetic: '/ˈbenɪfɪt/', pos: 'n./v.', meaning: '益处；受益', example: 'Reading benefits the mind.', exampleCn: '阅读对心智有益。' },
  { id: 56, word: 'boost', phonetic: '/buːst/', pos: 'v./n.', meaning: '促进；提高', example: 'The news boosted confidence.', exampleCn: '这个消息提升了信心。' },
  { id: 57, word: 'brief', phonetic: '/briːf/', pos: 'adj./v.', meaning: '简短的；简要介绍', example: 'He gave a brief introduction.', exampleCn: '他做了简短的介绍。' },
  { id: 58, word: 'budget', phonetic: '/ˈbʌdʒɪt/', pos: 'n./v.', meaning: '预算', example: 'We must stay within budget.', exampleCn: '我们必须控制在预算内。' },
  { id: 59, word: 'burden', phonetic: '/ˈbɜːrdn/', pos: 'n./v.', meaning: '负担；使负重', example: 'Debt became a heavy burden.', exampleCn: '债务成了沉重的负担。' },
  { id: 60, word: 'capable', phonetic: '/ˈkeɪpəbl/', pos: 'adj.', meaning: '有能力的；能干的', example: 'She is capable of leading the team.', exampleCn: '她有能力领导这个团队。' },
  { id: 61, word: 'capacity', phonetic: '/kəˈpæsəti/', pos: 'n.', meaning: '容量；能力', example: 'The stadium has a capacity of 60000.', exampleCn: '这座体育场能容纳六万人。' },
  { id: 62, word: 'capture', phonetic: '/ˈkæptʃər/', pos: 'v.', meaning: '捕获；捕捉', example: 'The photo captures the moment well.', exampleCn: '这张照片很好地捕捉了那一刻。' },
  { id: 63, word: 'category', phonetic: '/ˈkætəɡɔːri/', pos: 'n.', meaning: '类别；范畴', example: 'Books fall into many categories.', exampleCn: '书籍分成许多类别。' },
  { id: 64, word: 'challenge', phonetic: '/ˈtʃælɪndʒ/', pos: 'n./v.', meaning: '挑战；质疑', example: 'Learning a language is a challenge.', exampleCn: '学一门语言是个挑战。' },
  { id: 65, word: 'character', phonetic: '/ˈkærəktər/', pos: 'n.', meaning: '性格；角色；字符', example: 'He has a strong character.', exampleCn: '他性格坚强。' },
  { id: 66, word: 'circumstance', phonetic: '/ˈsɜːrkəmstæns/', pos: 'n.', meaning: '情况；环境', example: 'Under no circumstances should you quit.', exampleCn: '任何情况下你都不该放弃。' },
  { id: 67, word: 'claim', phonetic: '/kleɪm/', pos: 'v./n.', meaning: '声称；索赔', example: 'He claims to know the answer.', exampleCn: '他声称知道答案。' },
  { id: 68, word: 'climate', phonetic: '/ˈklaɪmət/', pos: 'n.', meaning: '气候；氛围', example: 'The climate here is mild.', exampleCn: '这里的气候温和。' },
  { id: 69, word: 'commit', phonetic: '/kəˈmɪt/', pos: 'v.', meaning: '犯（错）；承诺；投入', example: 'She committed herself to the project.', exampleCn: '她全身心投入这个项目。' },
  { id: 70, word: 'compare', phonetic: '/kəmˈper/', pos: 'v.', meaning: '比较；对比', example: 'Compare the two designs carefully.', exampleCn: '仔细比较这两个设计。' },
  { id: 71, word: 'compete', phonetic: '/kəmˈpiːt/', pos: 'v.', meaning: '竞争；比赛', example: 'Ten teams competed for the prize.', exampleCn: '十支队伍角逐这个奖项。' },
  { id: 72, word: 'complex', phonetic: '/kəmˈpleks/', pos: 'adj./n.', meaning: '复杂的；综合体', example: 'This is a complex problem.', exampleCn: '这是一个复杂的问题。' },
  { id: 73, word: 'concentrate', phonetic: '/ˈkɑːnsntreɪt/', pos: 'v.', meaning: '集中；专注', example: 'I cannot concentrate with noise.', exampleCn: '有噪音我没法集中注意力。' },
  { id: 74, word: 'conclude', phonetic: '/kənˈkluːd/', pos: 'v.', meaning: '得出结论；结束', example: 'We concluded that it was safe.', exampleCn: '我们得出结论认为它是安全的。' },
  { id: 75, word: 'confirm', phonetic: '/kənˈfɜːrm/', pos: 'v.', meaning: '确认；证实', example: 'Please confirm your booking.', exampleCn: '请确认你的预订。' },
  { id: 76, word: 'consequence', phonetic: '/ˈkɑːnsəkwens/', pos: 'n.', meaning: '后果；结果', example: 'Think about the consequences.', exampleCn: '想想后果。' },
  { id: 77, word: 'consider', phonetic: '/kənˈsɪdər/', pos: 'v.', meaning: '考虑；认为', example: 'Consider all the options first.', exampleCn: '先考虑所有选项。' },
  { id: 78, word: 'consist', phonetic: '/kənˈsɪst/', pos: 'v.', meaning: '由……组成', example: 'The team consists of five members.', exampleCn: '这个团队由五名成员组成。' },
  { id: 79, word: 'constant', phonetic: '/ˈkɑːnstənt/', pos: 'adj.', meaning: '持续的；恒定的', example: 'She lives in constant fear.', exampleCn: '她一直生活在恐惧中。' },
  { id: 80, word: 'contribute', phonetic: '/kənˈtrɪbjuːt/', pos: 'v.', meaning: '贡献；促成', example: 'Everyone contributed an idea.', exampleCn: '每个人都贡献了一个想法。' },
  { id: 81, word: 'convince', phonetic: '/kənˈvɪns/', pos: 'v.', meaning: '使信服；说服', example: 'He convinced me to join.', exampleCn: '他说服我加入了。' },
  { id: 82, word: 'cooperate', phonetic: '/koʊˈɑːpəreɪt/', pos: 'v.', meaning: '合作；配合', example: 'The two sides agreed to cooperate.', exampleCn: '双方同意合作。' },
  { id: 83, word: 'crucial', phonetic: '/ˈkruːʃl/', pos: 'adj.', meaning: '至关重要的', example: 'Sleep is crucial for health.', exampleCn: '睡眠对健康至关重要。' },
  { id: 84, word: 'decline', phonetic: '/dɪˈklaɪn/', pos: 'v./n.', meaning: '下降；婉拒', example: 'Sales declined last quarter.', exampleCn: '上季度销量下降了。' },
  { id: 85, word: 'dedicate', phonetic: '/ˈdedɪkeɪt/', pos: 'v.', meaning: '献身；致力于', example: 'He dedicated his life to teaching.', exampleCn: '他把一生献给了教学。' },
  { id: 86, word: 'definite', phonetic: '/ˈdefɪnət/', pos: 'adj.', meaning: '明确的；肯定的', example: 'We need a definite answer.', exampleCn: '我们需要一个明确的答复。' },
  { id: 87, word: 'demonstrate', phonetic: '/ˈdemənstreɪt/', pos: 'v.', meaning: '证明；演示', example: 'Let me demonstrate how it works.', exampleCn: '让我演示一下它怎么用。' },
  { id: 88, word: 'derive', phonetic: '/dɪˈraɪv/', pos: 'v.', meaning: '源于；获得', example: 'The word derives from Latin.', exampleCn: '这个词源自拉丁语。' },
  { id: 89, word: 'despite', phonetic: '/dɪˈspaɪt/', pos: 'prep.', meaning: '尽管；不管', example: 'Despite the rain, they went out.', exampleCn: '尽管下雨，他们还是出去了。' },
  { id: 90, word: 'determine', phonetic: '/dɪˈtɜːrmɪn/', pos: 'v.', meaning: '决定；确定', example: 'Genes determine eye color.', exampleCn: '基因决定眼睛的颜色。' },
  { id: 91, word: 'distinguish', phonetic: '/dɪˈstɪŋɡwɪʃ/', pos: 'v.', meaning: '区分；辨别', example: 'Can you distinguish the two sounds?', exampleCn: '你能分辨这两个音吗？' },
  { id: 92, word: 'efficient', phonetic: '/ɪˈfɪʃnt/', pos: 'adj.', meaning: '高效的；效率高的', example: 'This method is more efficient.', exampleCn: '这个方法效率更高。' },
  { id: 93, word: 'eliminate', phonetic: '/ɪˈlɪmɪneɪt/', pos: 'v.', meaning: '消除；淘汰', example: 'We must eliminate waste.', exampleCn: '我们必须消除浪费。' },
  { id: 94, word: 'emphasize', phonetic: '/ˈemfəsaɪz/', pos: 'v.', meaning: '强调；着重', example: 'The teacher emphasized practice.', exampleCn: '老师强调了练习的重要性。' },
  { id: 95, word: 'enhance', phonetic: '/ɪnˈhæns/', pos: 'v.', meaning: '增强；提高', example: 'Music can enhance your mood.', exampleCn: '音乐能改善你的心情。' },
  { id: 96, word: 'essential', phonetic: '/ɪˈsenʃl/', pos: 'adj.', meaning: '必要的；本质的', example: 'Water is essential to life.', exampleCn: '水对生命必不可少。' },
  { id: 97, word: 'estimate', phonetic: '/ˈestɪmeɪt/', pos: 'v./n.', meaning: '估计；估算', example: 'We estimate the cost at 500 yuan.', exampleCn: '我们估计费用为五百元。' },
  { id: 98, word: 'evaluate', phonetic: '/ɪˈvæljueɪt/', pos: 'v.', meaning: '评价；评估', example: 'We evaluate results every month.', exampleCn: '我们每月评估结果。' },
  { id: 99, word: 'evident', phonetic: '/ˈevɪdənt/', pos: 'adj.', meaning: '明显的；显而易见的', example: 'The progress is evident.', exampleCn: '进步是显而易见的。' },
  { id: 100, word: 'expand', phonetic: '/ɪkˈspænd/', pos: 'v.', meaning: '扩大；扩展', example: 'The company plans to expand.', exampleCn: '公司计划扩张。' }
];

module.exports = {
  WORDS: WORDS,
  /** 按 id 查词，找不到返回 null */
  findById: function (id) {
    for (var i = 0; i < WORDS.length; i++) {
      if (WORDS[i].id === id) {
        return WORDS[i];
      }
    }
    return null;
  },
  /** 词库总数 */
  count: function () {
    return WORDS.length;
  }
};
