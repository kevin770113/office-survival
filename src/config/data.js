export const SAVE_KEY = 'tw_office_survival_meta_v1';

export const PHASES = {
  TITLE: 'TITLE',
  DESTINY_DRAW: 'DESTINY_DRAW',
  MORNING_SHOP: 'MORNING_SHOP',
  DISASTER_NEWS: 'DISASTER_NEWS',
  WORK_SLOT: 'WORK_SLOT',
  CAREER_GAMBLE: 'CAREER_GAMBLE',
  DAY_SUMMARY: 'DAY_SUMMARY',
  GAME_OVER: 'GAME_OVER',
};

export const TIME_SLOTS = [
  { id: 'morning_meeting', time: '09:30', label: '早會修羅場' },
  { id: 'late_morning', time: '11:30', label: '上午硬撐中' },
  { id: 'afternoon', time: '14:30', label: '下午靈魂出竅' },
  { id: 'clock_out', time: '17:55', label: '終極下班關頭' },
];

export const BACKGROUNDS = [
  {
    id: 'home_dweller',
    name: '住家裡小資族',
    emoji: '🏠',
    startCash: 1200,
    dailyExpense: 80,
    startStress: 10,
    salaryMult: 1.0,
    desc: '初始現金 $1,200｜每日生活費 -$80｜初始壓力 10%（不易吃土，偶爾被長輩碎念）',
  },
  {
    id: 'taipei_renter',
    name: '北漂租屋族',
    emoji: '🏙️',
    startCash: 600,
    dailyExpense: 250,
    startStress: 20,
    salaryMult: 1.0,
    desc: '初始現金 $600｜每日房租水電 -$250｜初始壓力 20%（極易觸發月底吃土螺旋）',
  },
  {
    id: 'loan_veteran',
    name: '背學貸／房貸老鳥',
    emoji: '🏦',
    startCash: 400,
    dailyExpense: 350,
    startStress: 25,
    salaryMult: 1.25,
    desc: '初始現金 $400｜每日扣款 -$350｜基礎日薪 +25%｜初始壓力 25%（高風險高報酬）',
  },
];

export const COMPANY_TYPES = [
  {
    id: 'family',
    name: '家族傳產',
    emoji: '🏮',
    baseSalary: 380,
    stressMult: 1.0,
    resignBonus: -0.10,
    desc: '基礎日薪 $380｜節奏較慢，但長輩老闆奇葩規矩一堆（逼宮加薪成功率 -10%）',
  },
  {
    id: 'startup',
    name: '畫餅新創',
    emoji: '🥧',
    baseSalary: 450,
    stressMult: 1.0,
    resignBonus: 0.0,
    desc: '基礎日薪 $450｜專產無形資產空氣大餅與老闆盲目燒錢事件',
  },
  {
    id: 'tech',
    name: '血汗科技業',
    emoji: '💻',
    baseSalary: 600,
    stressMult: 1.20,
    resignBonus: 0.10,
    desc: '基礎日薪 $600｜所有壓力漲幅 +20%，但公司超缺人（逼宮加薪成功率 +10%）',
  },
];

export const INNATE_TRAITS = [
  {
    id: 'milk_tea_gut',
    name: '大冰奶體質',
    emoji: '🧋',
    desc: '喝大冰奶必衝廁所；帶薪拉屎降壓翻倍，但拉肚子有 30% 機率被扣薪 $150',
  },
  {
    id: 'poker_face',
    name: '天生撲克臉',
    emoji: '🗿',
    desc: '面無表情看起來超像在寫重要企劃，所有摸魚被抓包機率 -15%',
  },
  {
    id: 'lightning_rod',
    name: '人形避雷針',
    emoji: '⚡',
    desc: '容易吸到雷同事黑鍋，但反彈或陰陽怪氣反擊成功時額外降壓 -12%',
  },
  {
    id: 'elder_charm',
    name: '莫名有長輩緣',
    emoji: '👴',
    desc: '老闆巡田水抓包時，有 25% 機率「笑笑放你一馬」免扣薪',
  },
];

export const MORNING_ITEMS = [
  {
    id: 'iced_americano',
    name: '超商冰美式',
    emoji: '☕',
    price: 65,
    desc: '開局壓力 -15%，今日早會抗壓提升（早會壓力漲幅 -30%）',
  },
  {
    id: 'breakfast_milk_tea',
    name: '早餐店大冰奶',
    emoji: '🧋',
    price: 35,
    desc: '開局壓力 -8%，暗藏 50% 機率上午觸發「腸胃警報（神級帶薪拉屎或開會翻車）」',
  },
  {
    id: 'privacy_film',
    name: '防窺螢幕貼',
    emoji: '🕶️',
    price: 120,
    desc: '今日所有摸魚被老闆抓包機率減半',
  },
  {
    id: 'vitamin_b',
    name: '高單位 B 群',
    emoji: '💊',
    price: 80,
    desc: '今日「認真上班」壓力漲幅 -25%',
  },
];

export const DAILY_ENVIRONMENTS = [
  { id: 'env_monday', name: '週一藍色憂鬱', emoji: '🌧️', stressDelta: 5, catchBonus: 0, desc: '一進電梯就想請假，全時段基礎壓力略增。' },
  { id: 'env_makeup', name: '補班地獄日', emoji: '📅', stressDelta: 8, catchBonus: 0, desc: '全台灣都在崩潰的週六補班，空氣充滿怨氣。' },
  { id: 'env_stock_crash', name: '老闆昨晚股票慘賠', emoji: '📉', stressDelta: 4, catchBonus: 0.12, desc: '老闆臉超臭，巡田水頻率上升（抓包率 +12%）。' },
  { id: 'env_ac_broken', name: '冷氣又滴水報修', emoji: '🥵', stressDelta: 6, catchBonus: 0, desc: '室內悶到像蒸籠，全體社畜脾氣暴躁。' },
  { id: 'env_boss_away', name: '老闆出差去打高爾夫', emoji: '⛳', stressDelta: -4, catchBonus: -0.15, desc: '山中無老虎！今日摸魚抓包率 -15%。' },
  { id: 'env_payday_eve', name: '發薪日前夕幻覺', emoji: '✨', stressDelta: -3, catchBonus: 0, desc: '離領錢只差一點點，大家勉強擠出微笑。' },
  { id: 'env_fire_drill', name: '突擊消防演練', emoji: '🚒', stressDelta: 2, catchBonus: -0.05, desc: '大家趁機在樓梯間放空十分鐘。' },
  { id: 'env_calm_wed', name: '神秘平靜小週末', emoji: '🍵', stressDelta: 0, catchBonus: 0, desc: '難得沒有災難預告的普通一天。' },
];

export const LEGENDARY_GEARS = {
  ergonomic_chair: {
    id: 'ergonomic_chair',
    name: '人體工學護腰神椅',
    emoji: '🪑',
    price: 1800,
    desc: '永久降低「認真上班」壓力漲幅 30%，大幅避開職業病結局',
  },
  taichi_scroll: {
    id: 'taichi_scroll',
    name: '太極甩鍋奧義書',
    emoji: '📜',
    price: 2200,
    desc: '反彈雷同事與主管黑鍋的成功率 +35%',
  },
  anc_headphones: {
    id: 'anc_headphones',
    name: '降噪防彈耳機',
    emoji: '🎧',
    price: 2500,
    desc: '完全免疫「施工／主管精神喊話」類群體精神傷害',
  },
  dividend_charm: {
    id: 'dividend_charm',
    name: '高股息零股護身符',
    emoji: '📈',
    price: 3000,
    desc: '每天下班固定配息 +$150，專治延遲發薪與折價券代薪',
  },
};

export const LEGENDARY_GEAR_LIST = Object.values(LEGENDARY_GEARS);

/**
 * 10 Boss Wasteful / Hellish Company Disasters
 * severity: 'normal' (-8 companyHealth) | 'major' (-15 companyHealth)
 */
export const BOSS_DISASTERS = [
  {
    id: 'dis_fengshui_door',
    category: '迷信風水',
    icon: '🔥',
    shortName: '跨火爐大門',
    title: '老闆花 200 萬改風水大門',
    desc: '老闆請大師把大門改朝北，還規定員工早會進門前要跨電子火爐去晦氣。',
    healthDamage: 8,
    debuffText: '早會壓力額外 +6%',
    debuffKey: 'morning_stress',
  },
  {
    id: 'dis_ac_29',
    category: '迷信風水',
    icon: '🪭',
    shortName: '29度手搖扇',
    title: '為聚財氣宣布冷氣限溫 29 度',
    desc: '老闆說太冷會吹散財運，每人改發一把印有公司 Logo 的塑膠手搖扇。',
    healthDamage: 8,
    debuffText: '全時段基礎漲壓 +5%',
    debuffKey: 'all_stress_5',
  },
  {
    id: 'dis_meme_coin',
    category: '盲目燒錢',
    icon: '🎟️',
    shortName: '8折券代薪',
    title: '老闆 All-in 迷因幣慘賠，改發折價券代薪！',
    desc: '週轉金瞬間蒸發，老闆含淚宣布今後 50% 日薪改發「老闆自創品牌 8 折券」。',
    healthDamage: 15,
    debuffText: '現金日薪實領減半（50% 變無用折價券）',
    debuffKey: 'voucher_salary',
  },
  {
    id: 'dis_excel_ai',
    category: '盲目燒錢',
    icon: '🤖',
    shortName: 'Excel做AI',
    title: '熱炒店喝醉接下「台灣版 AI」大案',
    desc: '老闆拍胸脯保證下週上線，隔天叫你先用 Excel 巨集把人工智慧刻出來。',
    healthDamage: 15,
    debuffText: '認真上班壓力 +6%，急件壓迫感升級',
    debuffKey: 'excel_ai_crunch',
  },
  {
    id: 'dis_crystal_cave',
    category: '迷信風水',
    icon: '🔮',
    shortName: '天價水晶洞',
    title: '會議室搬進 80 萬紫水晶洞',
    desc: '老闆刷公司卡買了巨型能量水晶洞，結果茶水間連濾芯都沒錢換。',
    healthDamage: 8,
    debuffText: '茶水間摸魚降壓效果變弱',
    debuffKey: 'pantry_nerf',
  },
  {
    id: 'dis_tp_realname',
    category: '親戚摳門',
    icon: '🧻',
    shortName: '衛生紙實名制',
    title: '小姨子空降財務長：衛生紙實名制！',
    desc: '規定去廁所前要先填表領取 3 格衛生紙，超量自費。',
    healthDamage: 8,
    debuffText: '帶薪拉屎降壓減半、抓包率 +10%',
    debuffKey: 'toilet_nerf',
  },
  {
    id: 'dis_hotspot',
    category: '親戚摳門',
    icon: '📶',
    shortName: '自開手機熱點',
    title: '連公司 Wi-Fi 都要省！全員開個人熱點',
    desc: '財務長剪斷光纖合約，要大家把手機吃到飽分享給公司電腦連。',
    healthDamage: 8,
    debuffText: '每日生活費變相增加 +$50',
    debuffKey: 'extra_expense_50',
  },
  {
    id: 'dis_delayed_pay',
    category: '親戚摳門',
    icon: '⏳',
    shortName: '延遲發薪地獄',
    title: '會計宣布「彈性延遲 2 天發薪」',
    desc: '老闆說這叫共體時艱，今天起賺的日薪要「再撐過 2 天公司沒倒」才領得到！',
    healthDamage: 15,
    debuffText: '今日起日薪延遲 2 天入帳（進入待領薪水佇列）',
    debuffKey: 'delayed_salary',
  },
  {
    id: 'dis_cctv',
    category: '親戚摳門',
    icon: '📹',
    shortName: '高清監控鏡頭',
    title: '天花板加裝 360 度 4K 螢幕監控',
    desc: '主管宣稱是為了「關懷員工坐姿」，其實連你逛哪個拍賣網都看得一清二楚。',
    healthDamage: 8,
    debuffText: '所有摸魚被抓包率 +10%',
    debuffKey: 'cctv_catch',
  },
  {
    id: 'dis_nft_coffee',
    category: '盲目燒錢',
    icon: '🪙',
    shortName: '公司幣咖啡機',
    title: '老闆花百萬開發「員工內部虛擬幣」',
    desc: '以後加班沒加班費，改發 100 枚「未來上市就能換豪宅」的空氣積分。',
    healthDamage: 15,
    debuffText: '厭世敷衍被扣績效機率提高',
    debuffKey: 'air_points',
  },
];

/**
 * 24 Taiwan Workplace Events across the 4 time slots (zero profanity, peak sarcastic humor)
 */
export const WORKPLACE_EVENTS = [
  // 09:30 早會修羅場
  {
    id: 'ev_m1', slot: 'morning_meeting', tag: 'shout',
    title: '早會精神喊話：公司就是你的家',
    quote: '老闆拍桌：「別跟我談幾點下班，把公司當家的人，才配擁有無形資產空氣一份！」',
    workStress: 16, slackStress: 8,
  },
  {
    id: 'ev_m2', slot: 'morning_meeting', tag: 'pie',
    title: '三小時無議程同步會議',
    quote: '主管：「今天我們先開個會，討論明天開會要決定什麼時候開下週的會。」',
    workStress: 15, slackStress: 7,
  },
  {
    id: 'ev_m3', slot: 'morning_meeting', tag: 'pie',
    title: 'PPT 字體大小政變',
    quote: '老闆盯著簡報十秒：「這頁字體給我一種不夠『狼性』的感覺，全部重排！」',
    workStress: 14, slackStress: 7,
  },
  {
    id: 'ev_m4', slot: 'morning_meeting', tag: 'blame',
    title: '雷同事搶先甩鍋秀',
    quote: '甩鍋力學諾貝爾獎得主搶麥：「這個進度延遲，主要是因為某人沒主動提醒我。」',
    workStress: 17, slackStress: 9,
  },
  {
    id: 'ev_m5', slot: 'morning_meeting', tag: 'shout',
    title: '早會突擊檢查打卡儀容',
    quote: '主管：「你的黑眼圈太重了，會影響團隊正能量，記得微笑面對低薪。」',
    workStress: 13, slackStress: 6,
  },
  {
    id: 'ev_m6', slot: 'morning_meeting', tag: 'pie',
    title: '空降顧問大談元宇宙願景',
    quote: '顧問畫了三個圓圈：「只要打通底層邏輯賦能閉環，年底我們就超越矽谷！」',
    workStress: 14, slackStress: 6,
  },

  // 11:30 上午硬撐中
  {
    id: 'ev_l1', slot: 'late_morning', tag: 'urgent',
    title: '客戶傳來「五彩斑斕的黑」',
    quote: '窗口訊息：「這個版本很棒，但我們想要低調奢華、極簡卻又充滿細節的感覺。」',
    workStress: 16, slackStress: 8,
  },
  {
    id: 'ev_l2', slot: 'late_morning', tag: 'blame',
    title: '前輩留下來的祖傳地獄檔案',
    quote: '打開資料夾看到：最終版_v2_真的最終_打死不改_2024_final_NEW.xlsx。',
    workStress: 15, slackStress: 8,
  },
  {
    id: 'ev_l3', slot: 'late_morning', tag: 'shout',
    title: '樓上裝潢電鑽交響樂',
    quote: '頭頂鑽地機精準對著你的天靈蓋開鑽，主管還在旁邊大喊要你專心聽他講話。',
    workStress: 15, slackStress: 7,
  },
  {
    id: 'ev_l4', slot: 'late_morning', tag: 'blame',
    title: '午休前 5 分鐘被塞「小忙」',
    quote: '同事笑咪咪：「這個超簡單啦，你順手幫我整理三千筆報表就好，不會花你兩分鐘！」',
    workStress: 16, slackStress: 8,
  },
  {
    id: 'ev_l5', slot: 'late_morning', tag: 'urgent',
    title: '系統突然斷線檔案沒存',
    quote: '看著轉圈圈的藍色游標，你深刻體會到什麼叫做「佛系人生，一切皆空」。',
    workStress: 18, slackStress: 9,
  },
  {
    id: 'ev_l6', slot: 'late_morning', tag: 'pie',
    title: '公司團購強制湊單',
    quote: '福委私訊：「老闆親戚賣的高價養生黑木耳露，一人認購兩箱支持一下喔！」',
    workStress: 12, slackStress: 6,
  },

  // 14:30 下午靈魂出竅
  {
    id: 'ev_a1', slot: 'afternoon', tag: 'urgent',
    title: '老闆看了一篇農場文決定轉型',
    quote: '老闆丟連結：「我看別家都在做這個，你下午三點前幫我生一份完整商業計畫！」',
    workStress: 17, slackStress: 9,
  },
  {
    id: 'ev_a2', slot: 'afternoon', tag: 'shout',
    title: '無預警下午茶心靈雞湯時間',
    quote: '主管沒買飲料，改發每人一張印有「努力不一定成功，但不努力會被開除」的小卡。',
    workStress: 14, slackStress: 7,
  },
  {
    id: 'ev_a3', slot: 'afternoon', tag: 'blame',
    title: '跨部門踢皮球大賽決賽',
    quote: '對方回覆：「這不在我們 KPI 範圍內喔，已 CC 雙方主管請貴單位全權負責。」',
    workStress: 16, slackStress: 8,
  },
  {
    id: 'ev_a4', slot: 'afternoon', tag: 'urgent',
    title: '冷氣出風口精準直吹後頸',
    quote: '同事說好熱要調 20 度，你穿著羽絨衣在座位上懷疑人生。',
    workStress: 12, slackStress: 6,
  },
  {
    id: 'ev_a5', slot: 'afternoon', tag: 'pie',
    title: '年度績效自評表突然提前交',
    quote: '請用 800 字證明你在沒有資源、沒有預算的情況下，如何為公司創造奇蹟。',
    workStress: 15, slackStress: 7,
  },
  {
    id: 'ev_a6', slot: 'afternoon', tag: 'blame',
    title: '印表機卡紙且墨水歸零',
    quote: '所有人假裝沒看到紅色警示燈，把這場危機留給最後一個按列印的倒楣鬼。',
    workStress: 13, slackStress: 6,
  },

  // 17:55 終極下班關頭
  {
    id: 'ev_c1', slot: 'clock_out', tag: 'urgent',
    title: '17:55 老闆突然站到你身後',
    quote: '「大家先別急著走，剛剛我靈光一閃，我們花個十分鐘聊聊明年大方向！」',
    workStress: 20, slackStress: 10,
  },
  {
    id: 'ev_c2', slot: 'clock_out', tag: 'blame',
    title: '17:58 收到「明天一早要」的急件',
    quote: '對方備註：「不好意思這麼晚寄，如果不急的話今天下班前給我就可以了喔 ^_^」',
    workStress: 19, slackStress: 9,
  },
  {
    id: 'ev_c3', slot: 'clock_out', tag: 'pie',
    title: '群組跳出「辛苦了」潛規則考驗',
    quote: '主管 17:59 在大群發了一句「今天大家辛苦了」，沒人敢當第一個起身關電腦的勇者。',
    workStress: 15, slackStress: 8,
  },
  {
    id: 'ev_c4', slot: 'clock_out', tag: 'shout',
    title: '加班沒錢但有免費隔夜便當',
    quote: '老闆：「為了感謝大家付出，茶水間還有中午多訂的冷掉排骨便當可以吃喔！」',
    workStress: 16, slackStress: 8,
  },
  {
    id: 'ev_c5', slot: 'clock_out', tag: 'blame',
    title: '同事把電腦關機才問你進度',
    quote: '「啊對了，我等等有約要先閃，剩下收尾交給你囉，你最罩了！」',
    workStress: 18, slackStress: 9,
  },
  {
    id: 'ev_c6', slot: 'clock_out', tag: 'urgent',
    title: '突襲版權與報表急改',
    quote: '「客戶說剛才那個數字感覺不夠吉利，麻煩把 4 全部想辦法修飾掉，今晚要！」',
    workStress: 17, slackStress: 9,
  },
];

export const EAT_DIRT_MEMES = [
  '月底戶頭剩 8 元，你默默偷裝公司飲水機熱水，泡了一包過期三個月的科學麵。',
  '房東半夜連傳七張早安長輩圖催租，你的理智線發出清脆的斷裂聲。',
  '刷悠遊卡進捷運站時發出「餘額不足」的巨響，後方十個人同時對你行注目禮。',
  '打開外送 App 看完運費後，決定深呼吸喝兩大口開水假裝已經吃過晚餐。',
];

export const ENDINGS = {
  office_buddha: {
    id: 'office_buddha',
    emoji: '🧘',
    title: '看破紅塵的社畜神',
    subtitle: '隱藏紀念結局｜撐過 25 天傳說封神',
    quote: '「經歷過無數折價券與延遲發薪後，肉身成佛，任何畫餅都已無法動搖你。」',
    caption: '萬般畫餅皆是空，準時打卡才是真。',
    accent: '#D97706',
  },
  last_watchman: {
    id: 'last_watchman',
    emoji: '🏃‍♂️',
    title: '最後的守夜人',
    subtitle: '公司先倒結局｜老闆連夜跑路',
    quote: '「你還沒瘋，但老闆昨晚已經帶著能量水晶洞連夜跑路了！」',
    caption: '今天打卡鐘沒通電，因為電費也沒繳。',
    accent: '#2563EB',
  },
  legal_table_flip: {
    id: 'legal_table_flip',
    emoji: '💥',
    title: '合法掀桌大將軍',
    subtitle: '離職信賭輸結局｜瀟灑拍桌走人',
    quote: '「把鍵盤敲成兩半瀟灑走人，雖然明天要喝西北風。」',
    caption: '老闆：太好了，剛好省我一筆資遣費！',
    accent: '#DC2626',
  },
  park_cardboard: {
    id: 'park_cardboard',
    emoji: '📦',
    title: '公園紙箱見習生',
    subtitle: '吃土破產結局｜財務與精神雙潰堤',
    quote: '「戶頭剩 3 塊錢、連捷運都進不去，正式拎著小被被入住大安森林公園。」',
    caption: '至少公園的椅子不用搶，也沒有早會。',
    accent: '#B45309',
  },
  er_vip: {
    id: 'er_vip',
    emoji: '🚑',
    title: '急診室 VIP',
    subtitle: '物理送醫結局｜硬撐不補給原地斷電',
    quote: '「在影印機旁原地斷電，上救護車時手裡還死抓著公司筆電。」',
    caption: '護理師：先生你先把簡報關掉再打點滴。',
    accent: '#E11D48',
  },
  body_wrecked: {
    id: 'body_wrecked',
    emoji: '🏥',
    title: '全身零件報廢',
    subtitle: '職業病大滿貫結局｜沒有護腰神椅的代價',
    quote: '「集齊脊椎側彎、胃潰瘍與乾眼症，醫生強制宣告永久臥床復健。」',
    caption: '薪水還沒存到，復健科已經變終身會員。',
    accent: '#7C3AED',
  },
  meeting_madness: {
    id: 'meeting_madness',
    emoji: '🤪',
    title: '會議室精神勝利',
    subtitle: '原地發瘋結局｜週會聽到靈魂升天',
    quote: '「週會聽到一半突然站上桌子狂笑，被兩名穿白袍人員水平抬走。」',
    caption: '歹勢，我們這個三不五時就會跑出來，歹勢。',
    accent: '#EA580C',
  },
};

export const SARCASTIC_QUOTES_POOL = [
  '恭喜獲得無形資產空氣一份，請妥善保管。',
  '甩鍋力學諾貝爾獎得主今天也在穩定發揮。',
  '薪水像月經，一個月來一次、一週就流光。',
  '上班是為了下班，下班是為了明天能繼續上班。',
  '老闆畫的餅太硬，牙醫建議先保意外險再啃。',
  '不要把工作帶回家，因為家裡沒有免費冷氣。',
  '只要我眼神夠死，主管就看不出我在放空。',
  '帶薪拉屎是現代文明最偉大的勞動平權發明。',
  '會議開得越久，產出越接近絕對零度。',
  '能用一封信講完的事，絕對要開兩小時的會。',
  '你的耐心正在以光速蒸發，請抓緊理智線。',
  '別問為什麼做這個，問就是「大方向策略調整」。',
  '所謂彈性工時，就是上班準時、下班看老闆心情。',
  '咖啡不是提神飲料，是維持人類社會運作的機油。',
  '今天也是努力讓自己看起來很忙的和平一天。',
  '當主管說「大家是一家人」，代表快要沒加班費了。',
  '你的 Excel 表格已經比公司的未來還有條理。',
  '珍奶加雞排治百病，唯一副作用是月底戶頭變瘦。',
  '每一張已讀不回的背後，都是一顆瀕臨爆炸的心臟。',
  '在這裡待越久，你對「緊急」二字的定義就越麻木。',
  '別怕犯錯，反正雷同事犯的錯比你大十倍。',
  '老闆說今年共體時艱，但停車場剛多了台新休旅車。',
  '公司最大的資產是員工，折舊率每年高達 90%。',
  '只要我不看薪資條，我就不會知道自己多便宜。',
  '每天 17:55 都是對人性與友誼的終極壓力測試。',
  '別跟畫餅談感情，它只會在你餓的時候蒸發。',
  '你離財富自由還差兩千萬，離原地發瘋只差一場會。',
  '這家公司的架構圖，比迷宮還難找到負責的人。',
  '上班逛網拍不是浪費時間，是提前為復健採買物資。',
  '能夠笑著說「好的收到」，是成年人最高級的修養。',
  '既然改變不了世界，不如先去茶水間偷吃兩塊餅乾。',
];
