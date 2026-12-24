// 22 weighted species across Cats, Dogs, Exotic Pets, and Chinese Documentary Wildlife.
// Includes matched habitats, geometric SVG portraits, and factual conservation cards.

export const SPECIES = [
  // ======================== Cats (6) ========================
  {
    id: 'orange_cat',
    group: 'cat',
    realm: 'pet',
    speciesLabel: '猫咪',
    name: '中华田园橘猫',
    weight: 11,
    lifespanClass: 'standard',
    baseLifespan: [13, 17],
    traits: ['干饭永动机', '体质抗造', '易胖体质'],
    predispositions: ['urinary', 'obesity'],
    tagline: '十只橘猫九只胖，还有一只压塌炕。',
    portrait: { type: 'pet', earStyle: 'cat', base: '#E99A4E', innerEar: '#F6C7A3', muzzle: '#FCE8D2', stripe: '#C9752D', nose: '#D97268', cheeks: '#F4A68E', pattern: 'tabby' },
  },
  {
    id: 'lihua_cat',
    group: 'cat',
    realm: 'pet',
    speciesLabel: '猫咪',
    name: '中华田园狸花猫',
    weight: 10,
    lifespanClass: 'standard',
    baseLifespan: [13, 18],
    traits: ['捕猎王者', '警觉拉满', '弹跳惊人'],
    predispositions: ['stray_tough', 'urinary'],
    tagline: '表面是家里小可爱，骨子里是小区小老虎。',
    portrait: { type: 'pet', earStyle: 'cat', base: '#8B7968', innerEar: '#D6B6A4', muzzle: '#EFE8DC', stripe: '#3E332A', nose: '#B56B63', cheeks: null, pattern: 'tabby' },
  },
  {
    id: 'british_silver',
    group: 'cat',
    realm: 'pet',
    speciesLabel: '猫咪',
    name: '英短银渐层',
    weight: 7,
    lifespanClass: 'standard',
    baseLifespan: [12, 16],
    traits: ['圆脸发腮', '宅家达人', '佛系躺平'],
    predispositions: ['obesity', 'heart_screen'],
    tagline: '圆得像一团刚揉好的汤圆，能躺着绝不站着。',
    portrait: { type: 'pet', earStyle: 'cat_round', base: '#E7E9EC', innerEar: '#E7C1C5', muzzle: '#FFFFFF', stripe: '#8C959E', nose: '#CC7E83', cheeks: '#F4CFD2', pattern: 'tipped' },
  },
  {
    id: 'ragdoll',
    group: 'cat',
    realm: 'pet',
    speciesLabel: '猫咪',
    name: '布偶猫',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [12, 16],
    traits: ['颜值天花板', '粘人精', '玻璃胃'],
    predispositions: ['sensitive_gut', 'heart_screen'],
    tagline: '仙女颜值配小狗脾气，但肠胃是出了名的娇气。',
    portrait: { type: 'pet', earStyle: 'cat', base: '#F5EFE6', innerEar: '#E7C4C2', muzzle: '#FFFFFF', stripe: '#6F5B4F', nose: '#DF9599', cheeks: null, pattern: 'point_mask', eyeColor: '#4B8CC4' },
  },
  {
    id: 'american_shorthair',
    group: 'cat',
    realm: 'pet',
    speciesLabel: '猫咪',
    name: '美短虎斑',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [13, 17],
    traits: ['好奇宝宝', '跑酷冠军', '社牛小猫'],
    predispositions: ['foreign_body'],
    tagline: '塑料袋、逗猫棒、数据线，我都要先啃一口试试。',
    portrait: { type: 'pet', earStyle: 'cat', base: '#BFC4C8', innerEar: '#E3B9BA', muzzle: '#F2F4F6', stripe: '#42494F', nose: '#C97B7A', cheeks: null, pattern: 'tabby' },
  },
  {
    id: 'scottish_fold',
    group: 'cat',
    realm: 'pet',
    speciesLabel: '猫咪',
    name: '苏格兰折耳猫',
    weight: 4,
    lifespanClass: 'standard',
    baseLifespan: [10, 14],
    traits: ['软萌折耳', '爱大叔坐', '性格温顺'],
    predispositions: ['joint_ocd'],
    tagline: '圆溜溜的折叠小耳朵萌翻全场，其实更需要细心护关节。',
    portrait: { type: 'pet', earStyle: 'cat_fold', base: '#D8CFC2', innerEar: '#DFC3BF', muzzle: '#F5F0E8', stripe: '#9A8F80', nose: '#D48A88', cheeks: '#ECC8C4', pattern: 'solid' },
  },

  // ======================== Dogs (6) ========================
  {
    id: 'chinese_pastoral',
    group: 'dog',
    realm: 'pet',
    speciesLabel: '狗狗',
    name: '中华田园犬·大黄',
    weight: 10,
    lifespanClass: 'standard',
    baseLifespan: [13, 17],
    traits: ['看家护院', '不挑食', '超强适应'],
    predispositions: ['stray_tough'],
    tagline: '只要你叫我一声回家，我就用一辈子帮你守着门。',
    portrait: { type: 'pet', earStyle: 'dog_half', base: '#D69A50', innerEar: '#B57435', muzzle: '#F3E3CA', stripe: '#A76A2E', nose: '#2C241E', cheeks: null, pattern: 'solid' },
  },
  {
    id: 'corgi',
    group: 'dog',
    realm: 'pet',
    speciesLabel: '狗狗',
    name: '威尔士柯基',
    weight: 7,
    lifespanClass: 'standard',
    baseLifespan: [12, 15],
    traits: ['电动马达臀', '短腿长腰', '掉毛大户'],
    predispositions: ['spine_ivdd', 'obesity'],
    tagline: '腿短怎么了？跑起来我的电臀就是全小区最亮的风景。',
    portrait: { type: 'pet', earStyle: 'dog_big', base: '#DF8E42', innerEar: '#F2C0A4', muzzle: '#FFF9F0', stripe: '#C37229', nose: '#26211D', cheeks: '#F4B8A4', pattern: 'blaze' },
  },
  {
    id: 'golden_retriever',
    group: 'dog',
    realm: 'pet',
    speciesLabel: '狗狗',
    name: '金毛寻回犬',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [10, 14],
    traits: ['阳光大暖男', '见啥啃啥', '极度贪吃'],
    predispositions: ['toxic_food', 'foreign_body'],
    tagline: '我对全人类都友好——尤其对拿着烤肠的人类。',
    portrait: { type: 'pet', earStyle: 'dog_flop', base: '#E4BA6C', innerEar: '#C99848', muzzle: '#F8ECD2', stripe: '#C89948', nose: '#2A231E', cheeks: null, pattern: 'solid' },
  },
  {
    id: 'husky',
    group: 'dog',
    realm: 'pet',
    speciesLabel: '狗狗',
    name: '哈士奇',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [11, 15],
    traits: ['拆家艺术家', '撒手没', '脑回路清奇'],
    predispositions: ['foreign_body', 'toxic_food'],
    tagline: '吵架没输过，拆家没停过，智商全用在越狱上了。',
    portrait: { type: 'pet', earStyle: 'dog_point', base: '#FFFFFF', innerEar: '#E2C8C8', muzzle: '#FFFFFF', stripe: '#515A64', nose: '#2B2F34', cheeks: null, pattern: 'husky_mask', eyeColor: '#5B9BD5' },
  },
  {
    id: 'shiba',
    group: 'dog',
    realm: 'pet',
    speciesLabel: '狗狗',
    name: '柴犬',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [12, 16],
    traits: ['微笑表情包', '倔强拒走', '洁癖高冷'],
    predispositions: ['stubborn'],
    tagline: '我笑起来治愈全网，但下雨天出门遛弯？门都没有。',
    portrait: { type: 'pet', earStyle: 'dog_point', base: '#DA8D46', innerEar: '#F2CFAF', muzzle: '#FFF6E8', stripe: '#C1722D', nose: '#26211D', cheeks: '#F3B4A4', pattern: 'shiba_brows' },
  },
  {
    id: 'poodle_teddy',
    group: 'dog',
    realm: 'pet',
    speciesLabel: '狗狗',
    name: '泰迪（贵宾犬）',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [13, 17],
    traits: ['聪明戏精', '爱站立作揖', '不怎么掉毛'],
    predispositions: ['patella'],
    tagline: '小脑袋瓜转得飞快，一听到塑料袋响就能精准定位零食。',
    portrait: { type: 'pet', earStyle: 'dog_curly', base: '#B96A3D', innerEar: '#9C5229', muzzle: '#C97B4E', stripe: '#984E27', nose: '#241B16', cheeks: '#E69C82', pattern: 'curly' },
  },

  // ======================== Exotic Pets (4) ========================
  {
    id: 'cockatiel',
    group: 'bird',
    realm: 'exotic',
    speciesLabel: '小宠 · 鹦鹉',
    name: '玄凤鹦鹉',
    weight: 6,
    lifespanClass: 'standard',
    baseLifespan: [14, 20],
    traits: ['腮红小话痨', '爱吹口哨', '容易夜惊'],
    predispositions: ['fume_sensitive'],
    tagline: '自带两坨元气腮红，六点准时模仿手机闹钟叫全屋起床。',
    portrait: { type: 'cockatiel' },
  },
  {
    id: 'budgie',
    group: 'bird',
    realm: 'exotic',
    speciesLabel: '小宠 · 鹦鹉',
    name: '虎皮鹦鹉',
    weight: 5,
    lifespanClass: 'medium',
    baseLifespan: [7, 12],
    traits: ['叽喳社交狂', '沉迷照镜子', '怕厨房油烟'],
    predispositions: ['fume_sensitive'],
    tagline: '小小一只嘴炮输出拉满，每天对着镜子夸自己半小时。',
    portrait: { type: 'budgie' },
  },
  {
    id: 'corn_snake',
    group: 'snake',
    realm: 'exotic',
    speciesLabel: '小宠 · 爬宠',
    name: '玉米蛇',
    weight: 5,
    lifespanClass: 'standard',
    baseLifespan: [12, 18],
    traits: ['温顺小面条', '越狱大师', '定期蜕皮'],
    predispositions: ['temp_sensitive'],
    tagline: '花纹像彩色的玉米粒，脾气好到能缠在手腕上发呆。',
    portrait: { type: 'corn_snake' },
  },
  {
    id: 'syrian_hamster',
    group: 'hamster',
    realm: 'exotic',
    speciesLabel: '小宠 · 仓鼠',
    name: '金丝熊仓鼠',
    weight: 6,
    lifespanClass: 'short',
    baseLifespan: [2, 3],
    traits: ['颊囊收纳王', '独居小霸王', '凌晨跑轮健将'],
    predispositions: ['solitary'],
    tagline: '一辈子只有两三年，但每一晚都要在跑轮上跑出一场马拉松。',
    portrait: { type: 'syrian_hamster' },
  },

  // ======================== Iconic Wildlife (6) ========================
  {
    id: 'snow_leopard',
    group: 'wildlife',
    realm: 'wildlife',
    speciesLabel: '野生动物',
    name: '雪豹',
    weight: 8,
    lifespanClass: 'medium',
    baseLifespan: [10, 15],
    traits: ['雪山之王', '咬尾当围脖', '红外相机顶流'],
    predispositions: ['alpine_cold'],
    habitatPool: ['sanjiangyuan_cliff', 'qilian_cliff'],
    tagline: '住在雪线之上的隐士，偶尔凑近红外相机闻一闻就能上热搜。',
    portrait: { type: 'snow_leopard' },
    conservation: {
      badge: '高原旗舰物种 · 国家一级保护',
      title: '现实中的它们：中国这些年的守护',
      facts: [
        '全球约 60% 的雪豹栖息地位于中国；随着三江源、祁连山等国家公园体系建设，越来越多的雪豹活动影像被红外相机记录到。',
        '牧民转型为「生态管护员」并推行社区共管与野生动物肇事补偿机制，让守护雪豹和牧民生活能够共赢。',
      ],
      appeal: '走进高原时保持安全距离、不打扰野生动物、不留下垃圾，就是对雪山之王最好的尊重。',
    },
  },
  {
    id: 'tibetan_antelope',
    group: 'wildlife',
    realm: 'wildlife',
    speciesLabel: '野生动物',
    name: '藏羚羊',
    weight: 8,
    lifespanClass: 'medium',
    baseLifespan: [8, 12],
    traits: ['可可西里精灵', '万里迁徙', '耐寒疾跑'],
    predispositions: ['migration'],
    habitatPool: ['kekexili', 'qiangtang'],
    tagline: '每年初夏，母羊们会顶着风雪跋涉数百公里，只为去卓乃湖迎接新生命。',
    portrait: { type: 'tibetan_antelope' },
    conservation: {
      badge: '保护奇迹 · 濒危 → 近危',
      title: '现实中的它们：中国这些年的守护',
      facts: [
        '从上世纪一度因盗猎锐减，到可可西里巡山队员几十年坚守反盗猎，如今藏羚羊野外种群已恢复至 30 万只以上。',
        '青藏铁路专门修建了 33 处野生动物迁徙通道，并坚持季节性交通管控，护送成群母羊平安去往产仔地。',
      ],
      appeal: '拒绝购买沙图什披肩及任何野生动物制品，自驾穿越高原路段时主动减速礼让迁徙羊群。',
    },
  },
  {
    id: 'plateau_pika',
    group: 'wildlife',
    realm: 'wildlife',
    speciesLabel: '野生动物',
    name: '高原鼠兔',
    weight: 7,
    lifespanClass: 'short',
    baseLifespan: [1, 3],
    traits: ['草原基石', '打哈欠表情包', '冬天不冬眠'],
    predispositions: ['keystone'],
    habitatPool: ['sanjiangyuan_meadow', 'qiangtang'],
    tagline: '常被误当成「老鼠」，其实是兔形目小精灵，更是高原食物链的核心。',
    portrait: { type: 'plateau_pika' },
    conservation: {
      badge: '高寒生态基石 · 食物链枢纽',
      title: '现实中的它们：中国这些年的守护',
      facts: [
        '科学家们近年来重新认识了高原鼠兔：它们挖洞有助于翻松土壤、涵养水源，废弃洞穴还为雪雀和藏狐提供了免费「婚房」。',
        '三江源与羌塘生态保护愈发强调「生态系统整体平衡」，减少盲目消杀、科学恢复草场健康度。',
      ],
      appeal: '每一只不起眼的小生命都是草原网络里的关键一环，不随意投喂也不干扰洞口，就是保护整片高原。',
    },
  },
  {
    id: 'yak',
    group: 'wildlife',
    realm: 'wildlife',
    speciesLabel: '野生动物',
    name: '高原牦牛',
    weight: 7,
    lifespanClass: 'standard',
    baseLifespan: [15, 20],
    traits: ['高原之舟', '零下30℃抗寒', '厚毛铠甲'],
    predispositions: ['alpine_cold'],
    habitatPool: ['plateau_pasture', 'kekexili_yak'],
    tagline: '风雪越高，我走得越稳；身披厚毛，脚踏冰川。',
    portrait: { type: 'yak' },
    conservation: {
      badge: '雪域守护者 · 高原生态平衡',
      title: '现实中的它们：中国这些年的守护',
      facts: [
        '青藏高原近年来持续推进草原禁牧休牧与草畜平衡，既保护高寒草甸不被过度啃食，也让野生有蹄类与牧群共享更健康的草场。',
        '在三江源、羌塘与可可西里核心区，野牦牛作为国家一级保护动物，种群也在严格栖息地保护下稳步恢复。',
      ],
      appeal: '去高原旅行时尊重牧区草场、不追逐拍照惊扰牛群、把塑料瓶带下山，留住那片干净的草甸。',
    },
  },
  {
    id: 'tibetan_fox',
    group: 'wildlife',
    realm: 'wildlife',
    speciesLabel: '野生动物',
    name: '藏狐',
    weight: 7,
    lifespanClass: 'medium',
    baseLifespan: [6, 10],
    traits: ['方脸看破红尘', '鼠兔盯梢专家', '拎包住二手洞'],
    predispositions: ['meadow_hunter'],
    habitatPool: ['sanjiangyuan_meadow', 'qiangtang'],
    tagline: '顶着一张「看透红尘」的方脸火遍全网，其实人家只是颊毛特别蓬松。',
    portrait: { type: 'tibetan_fox' },
    conservation: {
      badge: '国家二级保护 · 草原表情包顶流',
      title: '现实中的它们：中国这些年的守护',
      facts: [
        '随着三江源国家公园等高寒湿地与草甸保护推进，完整保留的鼠兔种群与低干扰荒原，让藏狐的栖息地更加稳固。',
        '如今越来越多人通过自然纪录片认识了这张「方脸」，公众对高原食肉动物及其猎物的整体生态观正在形成。',
      ],
      appeal: '刷到可爱野生动物时记得「云吸即可」，去野外遇见请关掉闪光灯、不追拍幼崽、不投喂人类零食。',
    },
  },
  {
    id: 'giant_panda',
    group: 'wildlife',
    realm: 'wildlife',
    speciesLabel: '野生动物',
    name: '大熊猫',
    weight: 7,
    lifespanClass: 'standard',
    baseLifespan: [16, 22],
    traits: ['国宝滚滚', '日炫12小时竹子', '滚下树装没事'],
    predispositions: ['bamboo_life'],
    habitatPool: ['qinling', 'wolong'],
    tagline: '以前靠实力在竹林里稳稳生存，现在还顺手萌翻了全世界。',
    portrait: { type: 'giant_panda' },
    conservation: {
      badge: '保护奇迹 · 濒危 → 易危',
      title: '现实中的它们：中国这些年的守护',
      facts: [
        '中国持续几十年推进天然林保护、退耕还林与栖息地修复，野外大熊猫种群已从上世纪 80 年代约 1,100 只恢复至近 1,900 只。',
        '2021 年正式设立大熊猫国家公园，把原来碎片化的竹林与山脉用生态廊道重新连起来，让不同山头的滚滚也能相见。',
      ],
      appeal: '保护大熊猫的同时，同一片山林里的川金丝猴、羚牛和小熊猫也都一起受益——这就是「伞护物种」的意义。',
    },
  },
];

export const HABITATS = [
  // Pet homes
  { id: 'worker_apt', realm: 'pet', name: '独居打工人小窝', shortName: '打工人小窝', desc: '一室一厅有点小，但铲屎官下班第一件事就是喊我名字。', stray: false, weights: { default: 30, strayBreed: 18 }, initialBonus: { health: 2, happy: 4, bond: 10 }, startFlags: ['indoor'] },
  { id: 'warm_family', realm: 'pet', name: '温馨多口之家', shortName: '多口之家', desc: '家里人多热闹，总有人偷偷从桌子底下塞吃的给我。', stray: false, weights: { default: 28, strayBreed: 18 }, initialBonus: { health: 0, happy: 10, bond: 8 }, startFlags: ['indoor', 'family_home'] },
  { id: 'science_home', realm: 'pet', name: '精致科学养宠家庭', shortName: '科学养宠家', desc: '恒温饮水机、定时体检、按斤称粮，连指甲钳都分好几种。', stray: false, weights: { default: 24, strayBreed: 10 }, initialBonus: { health: 10, happy: 2, bond: 6 }, startFlags: ['indoor', 'science_care'] },
  { id: 'rural_yard', realm: 'pet', name: '带院子的农村老家', shortName: '农村老家', desc: '院子很大、阳光充足，每天能追蝴蝶还能跟隔壁狗唠嗑。', stray: false, weights: { default: 10, strayBreed: 28 }, initialBonus: { health: 4, happy: 12, bond: 4 }, startFlags: ['yard_life'] },
  { id: 'stray_start', realm: 'pet', name: '老旧小区流浪开局', shortName: '流浪开局', desc: '出生在车棚角落，风吹雨打全靠自己，就看能不能遇见对的人。', stray: true, weights: { default: 3, strayBreed: 26 }, initialBonus: { health: -10, happy: -8, bond: -12 }, startFlags: ['stray'] },

  // Exotic pet homes
  { id: 'desk_corner', realm: 'exotic', name: '年轻白领书桌角落', shortName: '书桌小天地', desc: '温暖安静的小角落，人类每天敲字累了第一眼就是看我。', stray: false, weights: { default: 40 }, initialBonus: { health: 4, happy: 6, bond: 8 }, startFlags: ['indoor'] },
  { id: 'cozy_flat', realm: 'exotic', name: '温馨合租阳光客厅', shortName: '阳光客厅角', desc: '早上能晒到暖烘烘的斜阳，偶尔还要躲开隔壁室友的围观。', stray: false, weights: { default: 35 }, initialBonus: { health: 2, happy: 10, bond: 6 }, startFlags: ['indoor'] },
  { id: 'science_exotic', realm: 'exotic', name: '讲究温湿度的精致小窝', shortName: '精致恒温窝', desc: '温湿度计、防越狱锁扣、专用垫料样样齐全，住得像五星级。', stray: false, weights: { default: 25 }, initialBonus: { health: 10, happy: 6, bond: 6 }, startFlags: ['indoor', 'science_care'] },

  // Wildlife habitats
  { id: 'sanjiangyuan_cliff', realm: 'wildlife', name: '三江源雪线岩崖', shortName: '三江源', desc: '海拔四千五百米的冰川与裸岩，风硬如刀，视野却壮阔得像画。', stray: false, initialBonus: { health: 4, happy: 6, bond: 8 }, startFlags: ['wild'] },
  { id: 'qilian_cliff', realm: 'wildlife', name: '祁连山高寒峭壁', shortName: '祁连山', desc: '冰峰映着青草坡，红外相机偶尔藏在不起眼的石头缝后。', stray: false, initialBonus: { health: 6, happy: 4, bond: 6 }, startFlags: ['wild'] },
  { id: 'kekexili', realm: 'wildlife', name: '可可西里无人区腹地', shortName: '可可西里', desc: '辽阔荒凉的高寒草原，远方是一望无际的雪峰与迁徙古道。', stray: false, initialBonus: { health: 2, happy: 6, bond: 10 }, startFlags: ['wild'] },
  { id: 'qiangtang', realm: 'wildlife', name: '羌塘高原草甸', shortName: '羌塘草原', desc: '天空蓝得几乎透亮，风吹过矮草，到处是藏着小洞的草原世界。', stray: false, initialBonus: { health: 4, happy: 8, bond: 6 }, startFlags: ['wild'] },
  { id: 'sanjiangyuan_meadow', realm: 'wildlife', name: '三江源高寒草甸', shortName: '三江源', desc: '冰川融水养活了连绵绿草，地底下是一座热闹非凡的小迷宫。', stray: false, initialBonus: { health: 4, happy: 8, bond: 8 }, startFlags: ['wild'] },
  { id: 'plateau_pasture', realm: 'wildlife', name: '青藏高原牧民草场', shortName: '高原草场', desc: '伴着经幡和风声长大，夏天吃嫩草，冬天披雪走过垭口。', stray: false, initialBonus: { health: 6, happy: 8, bond: 8 }, startFlags: ['wild', 'pasture'] },
  { id: 'kekexili_yak', realm: 'wildlife', name: '雪域荒原（野牦牛群）', shortName: '雪域荒原', desc: '天生自由身，跟着庞大的牛群在冰原边缘穿行。', stray: false, initialBonus: { health: 8, happy: 6, bond: 4 }, startFlags: ['wild'] },
  { id: 'qinling', realm: 'wildlife', name: '秦岭箭竹秘境', shortName: '秦岭竹海', desc: '云雾绕着苍翠山谷，漫山遍野都是啃不完的脆嫩竹笋。', stray: false, initialBonus: { health: 8, happy: 10, bond: 8 }, startFlags: ['wild'] },
  { id: 'wolong', realm: 'wildlife', name: '大熊猫国家公园卧龙林区', shortName: '卧龙林区', desc: '雨后竹林清香四溢，生态廊道把邻居家的山头都连了起来。', stray: false, initialBonus: { health: 10, happy: 8, bond: 10 }, startFlags: ['wild'] },
];

function renderPetSvg(species) {
  const p = species.portrait;
  const eyeColor = p.eyeColor || '#26211D';
  let ears = '';
  let headShape = `<ellipse cx="50" cy="56" rx="28" ry="25" fill="${p.base}" stroke="#2B241E" stroke-width="2.2"/>`;
  let markings = '';

  if (p.earStyle === 'cat') {
    ears = `<path d="M26 42 L20 17 L41 31 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 38 L24 23 L37 32 Z" fill="${p.innerEar}"/><path d="M74 42 L80 17 L59 31 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M72 38 L76 23 L63 32 Z" fill="${p.innerEar}"/>`;
  } else if (p.earStyle === 'cat_round') {
    ears = `<path d="M25 43 Q19 21 40 31 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 39 Q24 26 36 32 Z" fill="${p.innerEar}"/><path d="M75 43 Q81 21 60 31 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M72 39 Q76 26 64 32 Z" fill="${p.innerEar}"/>`;
    headShape = `<ellipse cx="50" cy="56" rx="31" ry="26" fill="${p.base}" stroke="#2B241E" stroke-width="2.2"/>`;
  } else if (p.earStyle === 'cat_fold') {
    ears = `<path d="M24 44 Q21 29 37 33 Q29 41 24 44 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M76 44 Q79 29 63 33 Q71 41 76 44 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/>`;
    headShape = `<ellipse cx="50" cy="56" rx="30" ry="26" fill="${p.base}" stroke="#2B241E" stroke-width="2.2"/>`;
  } else if (p.earStyle === 'dog_big') {
    ears = `<path d="M28 43 L14 14 Q34 19 42 34 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 40 L20 21 Q32 24 38 35 Z" fill="${p.innerEar}"/><path d="M72 43 L86 14 Q66 19 58 34 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M71 40 L80 21 Q68 24 62 35 Z" fill="${p.innerEar}"/>`;
  } else if (p.earStyle === 'dog_point') {
    ears = `<path d="M27 42 L22 15 L42 32 Z" fill="${p.stripe}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 39 L26 22 L38 33 Z" fill="${p.innerEar}"/><path d="M73 42 L78 15 L58 32 Z" fill="${p.stripe}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M71 39 L74 22 L62 33 Z" fill="${p.innerEar}"/>`;
  } else if (p.earStyle === 'dog_half') {
    ears = `<path d="M25 42 Q12 31 18 22 Q32 24 41 34 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/><path d="M75 42 Q88 31 82 22 Q68 24 59 34 Z" fill="${p.base}" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/>`;
  } else if (p.earStyle === 'dog_flop') {
    ears = `<ellipse cx="21" cy="57" rx="10" ry="20" transform="rotate(14 21 57)" fill="${p.stripe}" stroke="#2B241E" stroke-width="2.2"/><ellipse cx="79" cy="57" rx="10" ry="20" transform="rotate(-14 79 57)" fill="${p.stripe}" stroke="#2B241E" stroke-width="2.2"/>`;
  } else if (p.earStyle === 'dog_curly') {
    ears = `<circle cx="22" cy="46" r="10" fill="${p.base}" stroke="#2B241E" stroke-width="2.1"/><circle cx="19" cy="58" r="10.5" fill="${p.base}" stroke="#2B241E" stroke-width="2.1"/><circle cx="78" cy="46" r="10" fill="${p.base}" stroke="#2B241E" stroke-width="2.1"/><circle cx="81" cy="58" r="10.5" fill="${p.base}" stroke="#2B241E" stroke-width="2.1"/>`;
    headShape = `<ellipse cx="50" cy="57" rx="26" ry="24" fill="${p.base}" stroke="#2B241E" stroke-width="2.2"/><circle cx="39" cy="34" r="9" fill="${p.base}" stroke="#2B241E" stroke-width="2"/><circle cx="50" cy="31" r="10" fill="${p.base}" stroke="#2B241E" stroke-width="2"/><circle cx="61" cy="34" r="9" fill="${p.base}" stroke="#2B241E" stroke-width="2"/>`;
  }

  if (p.pattern === 'tabby') {
    markings = `<path d="M50 32 V40 M43 33 L45 40 M57 33 L55 40" stroke="${p.stripe}" stroke-width="3" stroke-linecap="round"/><path d="M23 55 H31 M69 55 H77" stroke="${p.stripe}" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>`;
  } else if (p.pattern === 'point_mask') {
    markings = `<ellipse cx="38" cy="53" rx="11" ry="9" fill="${p.stripe}" opacity="0.88"/><ellipse cx="62" cy="53" rx="11" ry="9" fill="${p.stripe}" opacity="0.88"/><path d="M50 56 L42 74 H58 Z" fill="${p.muzzle}"/>`;
  } else if (p.pattern === 'husky_mask') {
    markings = `<path d="M23 52 Q25 32 50 31 Q75 32 77 52 Q65 44 50 47 Q35 44 23 52 Z" fill="${p.stripe}"/><path d="M46 31 H54 L50 47 Z" fill="#FFFFFF"/>`;
  } else if (p.pattern === 'blaze') {
    markings = `<path d="M45 32 H55 L58 64 H42 Z" fill="${p.muzzle}"/>`;
  } else if (p.pattern === 'shiba_brows') {
    markings = `<ellipse cx="40" cy="46" rx="4" ry="2.6" fill="#FFF6E8"/><ellipse cx="60" cy="46" rx="4" ry="2.6" fill="#FFF6E8"/>`;
  } else if (p.pattern === 'tipped') {
    markings = `<path d="M43 33 Q50 36 57 33" stroke="${p.stripe}" stroke-width="2.2" fill="none" opacity="0.45"/>`;
  }

  const cheeks = p.cheeks
    ? `<ellipse cx="32" cy="60" rx="5" ry="3.2" fill="${p.cheeks}" opacity="0.68"/><ellipse cx="68" cy="60" rx="5" ry="3.2" fill="${p.cheeks}" opacity="0.68"/>`
    : '';

  const muzzle =
    species.group === 'cat'
      ? `<ellipse cx="50" cy="65" rx="12" ry="8.5" fill="${p.muzzle}"/><path d="M50 59.5 L46.8 63 H53.2 Z" fill="${p.nose}"/><path d="M44 66 Q47 69 50 65.5 Q53 69 56 66" stroke="#2B241E" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M16 59 H27 M17 64 H27 M73 59 H84 M73 64 H83" stroke="#2B241E" stroke-width="1.3" stroke-linecap="round" opacity="0.55"/>`
      : `<ellipse cx="50" cy="65" rx="13.5" ry="10" fill="${p.muzzle}"/><ellipse cx="50" cy="60.5" rx="4.8" ry="3.5" fill="${p.nose}"/><path d="M50 64 V67 M43.5 67.5 Q47 71 50 67 Q53 71 56.5 67.5" stroke="#2B241E" stroke-width="2" fill="none" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ears}${headShape}${markings}${cheeks}<circle cx="38.5" cy="53.5" r="3.8" fill="${eyeColor}"/><circle cx="39.8" cy="52.2" r="1.2" fill="#FFFFFF"/><circle cx="61.5" cy="53.5" r="3.8" fill="${eyeColor}"/><circle cx="62.8" cy="52.2" r="1.2" fill="#FFFFFF"/>${muzzle}</svg>`;
}

export function renderSpeciesSvg(species) {
  const t = species.portrait.type;
  if (t === 'pet') return renderPetSvg(species);

  const wrap = (inner) => `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

  if (t === 'cockatiel') {
    return wrap(`
      <path d="M47 34 Q42 12 31 12 Q44 20 50 32" fill="#F2CE54" stroke="#2B241E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M51 33 Q52 13 42 8 Q54 19 56 32" fill="#F6DC73" stroke="#2B241E" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="50" cy="67" rx="23" ry="20" fill="#B6B9BC" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="50" cy="52" r="22" fill="#F8E27D" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="35" cy="57" r="6.5" fill="#EA7B3C" opacity="0.9"/>
      <circle cx="65" cy="57" r="6.5" fill="#EA7B3C" opacity="0.9"/>
      <circle cx="40" cy="48" r="3.4" fill="#26211D"/><circle cx="41.2" cy="46.8" r="1.1" fill="#FFF"/>
      <circle cx="60" cy="48" r="3.4" fill="#26211D"/><circle cx="61.2" cy="46.8" r="1.1" fill="#FFF"/>
      <path d="M45 54 Q50 51 55 54 Q52 63 50 64 Q48 63 45 54 Z" fill="#C9C1B8" stroke="#2B241E" stroke-width="2" stroke-linejoin="round"/>
    `);
  }

  if (t === 'budgie') {
    return wrap(`
      <ellipse cx="50" cy="70" rx="22" ry="18" fill="#5CB5D6" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="50" cy="50" r="22" fill="#8DD3EC" stroke="#2B241E" stroke-width="2.2"/>
      <path d="M31 44 Q50 28 69 44 Q50 38 31 44 Z" fill="#F6E99C"/>
      <path d="M41 34 H47 M53 34 H59 M38 39 H43 M57 39 H62" stroke="#2B241E" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
      <circle cx="40" cy="49" r="3.3" fill="#26211D"/><circle cx="41.1" cy="47.8" r="1" fill="#FFF"/>
      <circle cx="60" cy="49" r="3.3" fill="#26211D"/><circle cx="61.1" cy="47.8" r="1" fill="#FFF"/>
      <ellipse cx="50" cy="54" rx="5.5" ry="2.8" fill="#3B82C4"/>
      <path d="M46 56 Q50 54 54 56 Q52 63 50 65 Q48 63 46 56 Z" fill="#E3C77C" stroke="#2B241E" stroke-width="1.8" stroke-linejoin="round"/>
    `);
  }

  if (t === 'corn_snake') {
    return wrap(`
      <path d="M22 76 C22 60 78 60 78 76 C78 86 22 86 22 76 Z" fill="#E47A4B" stroke="#2B241E" stroke-width="2.2"/>
      <ellipse cx="37" cy="75" rx="7" ry="4" fill="#B64329" stroke="#2B241E" stroke-width="1.6"/>
      <ellipse cx="62" cy="75" rx="7" ry="4" fill="#B64329" stroke="#2B241E" stroke-width="1.6"/>
      <path d="M50 68 V54" stroke="#E47A4B" stroke-width="18" stroke-linecap="round"/>
      <path d="M41 64 V54 M59 64 V54" stroke="#2B241E" stroke-width="2.2"/>
      <ellipse cx="50" cy="43" rx="20" ry="16" fill="#EC8A58" stroke="#2B241E" stroke-width="2.2"/>
      <path d="M43 34 L50 42 L57 34 L50 29 Z" fill="#B64329" stroke="#2B241E" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="39" cy="43" r="4" fill="#E89D42" stroke="#2B241E" stroke-width="1.6"/><circle cx="39" cy="43" r="1.9" fill="#26211D"/>
      <circle cx="61" cy="43" r="4" fill="#E89D42" stroke="#2B241E" stroke-width="1.6"/><circle cx="61" cy="43" r="1.9" fill="#26211D"/>
      <path d="M50 58 V63 L47 67 M50 63 L53 67" stroke="#C83E3B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `);
  }

  if (t === 'syrian_hamster') {
    return wrap(`
      <circle cx="29" cy="34" r="9" fill="#E7C292" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="29" cy="34" r="4.8" fill="#F2B8B5"/>
      <circle cx="71" cy="34" r="9" fill="#E7C292" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="71" cy="34" r="4.8" fill="#F2B8B5"/>
      <ellipse cx="50" cy="59" rx="34" ry="26" fill="#E9BC84" stroke="#2B241E" stroke-width="2.2"/>
      <ellipse cx="32" cy="64" rx="14" ry="12" fill="#FFF7EB"/>
      <ellipse cx="68" cy="64" rx="14" ry="12" fill="#FFF7EB"/>
      <ellipse cx="50" cy="67" rx="18" ry="14" fill="#FFF7EB"/>
      <ellipse cx="31" cy="62" rx="5" ry="3.2" fill="#F4AEA8" opacity="0.65"/>
      <ellipse cx="69" cy="62" rx="5" ry="3.2" fill="#F4AEA8" opacity="0.65"/>
      <circle cx="39" cy="52" r="4" fill="#26211D"/><circle cx="40.3" cy="50.7" r="1.3" fill="#FFF"/>
      <circle cx="61" cy="52" r="4" fill="#26211D"/><circle cx="62.3" cy="50.7" r="1.3" fill="#FFF"/>
      <ellipse cx="50" cy="59.5" rx="3.4" ry="2.4" fill="#DF8585"/>
      <path d="M45 63.5 Q47.5 66 50 63 Q52.5 66 55 63.5" stroke="#2B241E" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M18 59 H26 M19 64 H27 M74 59 H82 M73 64 H81" stroke="#2B241E" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
    `);
  }

  if (t === 'snow_leopard') {
    return wrap(`
      <circle cx="25" cy="36" r="10" fill="#CFD4D8" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="25" cy="36" r="5" fill="#9FA6AC"/>
      <circle cx="75" cy="36" r="10" fill="#CFD4D8" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="75" cy="36" r="5" fill="#9FA6AC"/>
      <ellipse cx="50" cy="57" rx="31" ry="25" fill="#DDE1E3" stroke="#2B241E" stroke-width="2.2"/>
      <ellipse cx="36" cy="40" rx="4.2" ry="3" fill="none" stroke="#3F454A" stroke-width="2.4"/>
      <ellipse cx="64" cy="40" rx="4.2" ry="3" fill="none" stroke="#3F454A" stroke-width="2.4"/>
      <circle cx="50" cy="38" r="2.6" fill="#3F454A"/>
      <ellipse cx="26" cy="56" rx="3.6" ry="2.6" fill="none" stroke="#3F454A" stroke-width="2"/>
      <ellipse cx="74" cy="56" rx="3.6" ry="2.6" fill="none" stroke="#3F454A" stroke-width="2"/>
      <ellipse cx="50" cy="66" rx="13.5" ry="9.5" fill="#F4F6F6"/>
      <circle cx="38" cy="53" r="4" fill="#7D968A" stroke="#2B241E" stroke-width="1.4"/><circle cx="38" cy="53" r="1.9" fill="#1F2421"/>
      <circle cx="62" cy="53" r="4" fill="#7D968A" stroke="#2B241E" stroke-width="1.4"/><circle cx="62" cy="53" r="1.9" fill="#1F2421"/>
      <path d="M50 60 L46.2 63.5 H53.8 Z" fill="#5D5957"/>
      <path d="M44 67 Q47 70 50 66 Q53 70 56 67" stroke="#2B241E" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      <path d="M16 61 H27 M17 66 H27 M73 61 H84 M73 66 H83" stroke="#2B241E" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>
    `);
  }

  if (t === 'tibetan_antelope') {
    return wrap(`
      <path d="M42 36 Q38 22 33 8" stroke="#332B26" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M58 36 Q62 22 67 8" stroke="#332B26" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M38 19 H41 M59 19 H62 M36 25 H40 M60 25 H64" stroke="#6E6258" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M34 45 L16 37 Q22 50 35 51 Z" fill="#D9B58C" stroke="#2B241E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M66 45 L84 37 Q78 50 65 51 Z" fill="#D9B58C" stroke="#2B241E" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="50" cy="57" rx="18" ry="25" fill="#DFBE97" stroke="#2B241E" stroke-width="2.2"/>
      <ellipse cx="50" cy="72" rx="13" ry="11" fill="#3B332E"/>
      <ellipse cx="50" cy="75" rx="7.5" ry="5" fill="#2A2420"/>
      <circle cx="41" cy="52" r="3.4" fill="#26211D"/><circle cx="42.1" cy="50.9" r="1.1" fill="#FFF"/>
      <circle cx="59" cy="52" r="3.4" fill="#26211D"/><circle cx="60.1" cy="50.9" r="1.1" fill="#FFF"/>
      <path d="M46 76 Q50 79 54 76" stroke="#C8BEB3" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    `);
  }

  if (t === 'plateau_pika') {
    return wrap(`
      <circle cx="28" cy="36" r="12" fill="#B99C7C" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="28" cy="36" r="7" fill="#E4CBB2"/>
      <circle cx="72" cy="36" r="12" fill="#B99C7C" stroke="#2B241E" stroke-width="2.2"/>
      <circle cx="72" cy="36" r="7" fill="#E4CBB2"/>
      <ellipse cx="50" cy="60" rx="28" ry="23" fill="#C7AC8C" stroke="#2B241E" stroke-width="2.2"/>
      <ellipse cx="50" cy="68" rx="14" ry="9" fill="#EFE4D4"/>
      <circle cx="38" cy="55" r="3.8" fill="#26211D"/><circle cx="39.2" cy="53.8" r="1.2" fill="#FFF"/>
      <circle cx="62" cy="55" r="3.8" fill="#26211D"/><circle cx="63.2" cy="53.8" r="1.2" fill="#FFF"/>
      <ellipse cx="50" cy="63.5" rx="3" ry="2.1" fill="#6F5648"/>
      <path d="M45 67.5 Q47.5 70 50 66.5 Q52.5 70 55 67.5" stroke="#2B241E" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    `);
  }

  if (t === 'yak') {
    return wrap(`
      <path d="M27 42 Q12 36 16 17 Q24 27 33 34" fill="#EFE6D5" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M73 42 Q88 36 84 17 Q76 27 67 34" fill="#EFE6D5" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="50" cy="58" rx="30" ry="26" fill="#473A32" stroke="#2B241E" stroke-width="2.2"/>
      <path d="M24 44 Q33 28 50 32 Q67 28 76 44 Q64 49 50 43 Q36 49 24 44 Z" fill="#2F2620"/>
      <ellipse cx="50" cy="70" rx="16" ry="11" fill="#7D6C5E" stroke="#2B241E" stroke-width="1.8"/>
      <circle cx="44" cy="68" r="2.2" fill="#241C17"/><circle cx="56" cy="68" r="2.2" fill="#241C17"/>
      <circle cx="37" cy="55" r="3.4" fill="#1E1815"/><circle cx="38" cy="54" r="1" fill="#FFF"/>
      <circle cx="63" cy="55" r="3.4" fill="#1E1815"/><circle cx="64" cy="54" r="1" fill="#FFF"/>
      <path d="M44 74 Q50 77 56 74" stroke="#241C17" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    `);
  }

  if (t === 'tibetan_fox') {
    return wrap(`
      <path d="M23 41 L19 18 L39 33 Z" fill="#B59B7E" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M25 38 L23 24 L35 33 Z" fill="#E6D5BF"/>
      <path d="M77 41 L81 18 L61 33 Z" fill="#B59B7E" stroke="#2B241E" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M75 38 L77 24 L65 33 Z" fill="#E6D5BF"/>
      <rect x="17" y="34" width="66" height="44" rx="18" fill="#C9B093" stroke="#2B241E" stroke-width="2.2"/>
      <path d="M18 57 Q34 62 50 56 Q66 62 82 57 L82 65 Q76 78 50 78 Q24 78 18 65 Z" fill="#EFE4D2"/>
      <rect x="33" y="48" width="11" height="4" rx="2" fill="#26211D"/>
      <rect x="56" y="48" width="11" height="4" rx="2" fill="#26211D"/>
      <path d="M50 58 L46 62 H54 Z" fill="#26211D"/>
      <path d="M42 68 H58" stroke="#2B241E" stroke-width="2" stroke-linecap="round"/>
    `);
  }

  // Giant panda
  return wrap(`
    <circle cx="26" cy="31" r="11" fill="#262422"/>
    <circle cx="74" cy="31" r="11" fill="#262422"/>
    <ellipse cx="50" cy="57" rx="31" ry="26" fill="#FFFFFF" stroke="#2B241E" stroke-width="2.2"/>
    <ellipse cx="36" cy="54" rx="9" ry="7.2" transform="rotate(-18 36 54)" fill="#262422"/>
    <ellipse cx="64" cy="54" rx="9" ry="7.2" transform="rotate(18 64 54)" fill="#262422"/>
    <circle cx="37.5" cy="52.5" r="2.6" fill="#FFFFFF"/><circle cx="37.5" cy="52.5" r="1.4" fill="#181614"/>
    <circle cx="62.5" cy="52.5" r="2.6" fill="#FFFFFF"/><circle cx="62.5" cy="52.5" r="1.4" fill="#181614"/>
    <ellipse cx="50" cy="62" rx="5" ry="3.4" fill="#262422"/>
    <path d="M44 68 Q47 71 50 67.5 Q53 71 56 68" stroke="#2B241E" stroke-width="2" fill="none" stroke-linecap="round"/>
  `);
}
