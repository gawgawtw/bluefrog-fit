/**
 * 全台灣 16 縣市 World Gym 免費團體課分店唯一來源（共 111 店）
 *
 * 分店清單與官方網址 slug 參考自 LionsKao/worldgym (MIT License)
 * https://github.com/LionsKao/worldgym/blob/main/worker/src/branches-seed.js
 */

export const REGION_LABELS = {
  "基隆": "基隆市",
  "台北": "台北市",
  "新北": "新北市",
  "桃園": "桃園市",
  "新竹": "新竹縣市",
  "苗栗": "苗栗縣",
  "台中": "台中市",
  "彰化": "彰化縣",
  "南投": "南投縣",
  "雲林": "雲林縣",
  "嘉義": "嘉義縣市",
  "台南": "台南市",
  "高雄": "高雄市",
  "屏東": "屏東縣",
  "宜蘭": "宜蘭縣",
  "花蓮": "花蓮縣"
};

export const REGION_ORDER = [
  "基隆市", "台北市", "新北市", "桃園市", "新竹縣市", "苗栗縣",
  "台中市", "彰化縣", "南投縣", "雲林縣", "嘉義縣市",
  "台南市", "高雄市", "屏東縣", "宜蘭縣", "花蓮縣"
];

const RAW_BRANCHES = [
  { slug: "keelung-xinyi", name: "信義", shortRegion: "基隆" },

  { slug: "taipei-101", name: "101", shortRegion: "台北" },
  { slug: "taipei-daan", name: "大安", shortRegion: "台北" },
  { slug: "taipei-nanjing", name: "南京", shortRegion: "台北" },
  { slug: "taipei-tonling", name: "統領", shortRegion: "台北" },
  { slug: "taipei-guangfu", name: "光復", shortRegion: "台北" },
  { slug: "taipei-minquan-east", name: "民權東", shortRegion: "台北" },
  { slug: "taipei-minsheng", name: "民生", shortRegion: "台北" },
  { slug: "taipei-minsheng-yuanhuan", name: "民生圓環", shortRegion: "台北" },
  { slug: "taipei-station", name: "站前", shortRegion: "台北" },
  { slug: "taipei-ximen", name: "西門", shortRegion: "台北" },
  { slug: "taipei-gongguan", name: "公館", shortRegion: "台北" },
  { slug: "taipei-changchun", name: "長春", shortRegion: "台北" },
  { slug: "taipei-dazhi", name: "大直", shortRegion: "台北" },
  { slug: "taipei-songren", name: "松仁", shortRegion: "台北" },
  { slug: "taipei-songlong", name: "松隆", shortRegion: "台北" },
  { slug: "taipei-shilin", name: "士林", shortRegion: "台北" },
  { slug: "taipei-tienmu", name: "天母", shortRegion: "台北" },
  { slug: "taipei-tienmu-dexing", name: "天母德行", shortRegion: "台北" },
  { slug: "taipei-beitou-zhonghe", name: "北投中和", shortRegion: "台北" },
  { slug: "taipei-neihu", name: "內湖", shortRegion: "台北" },
  { slug: "taipei-neihu-fuhwa", name: "內湖福華", shortRegion: "台北" },
  { slug: "taipei-neihu-gangqia", name: "港墘", shortRegion: "台北" },

  { slug: "new-taipei-sanchong", name: "三重", shortRegion: "新北" },
  { slug: "new-taipei-banqiao-shuangshi", name: "板橋雙十", shortRegion: "新北" },
  { slug: "new-taipei-banciao-chongcing", name: "板橋重慶", shortRegion: "新北" },
  { slug: "new-taipei-banqiao-fuzhong", name: "板橋府中", shortRegion: "新北" },
  { slug: "new-taipei-banqiao-zhongshan", name: "板橋中山", shortRegion: "新北" },
  { slug: "new-taipei-hsinzhuang", name: "新莊", shortRegion: "新北" },
  { slug: "new-taipei-beihsinzhuang", name: "北新莊", shortRegion: "新北" },
  { slug: "new-taipei-zhonghe", name: "中和", shortRegion: "新北" },
  { slug: "new-taipei-jingping", name: "景平", shortRegion: "新北" },
  { slug: "new-taipei-yonghe", name: "永和", shortRegion: "新北" },
  { slug: "new-taipei-yonghe-minquan", name: "永和民權", shortRegion: "新北" },
  { slug: "new-taipei-hsindian", name: "新店", shortRegion: "新北" },
  { slug: "new-taipei-danshui", name: "淡水", shortRegion: "新北" },
  { slug: "new-taipei-tucheng", name: "土城", shortRegion: "新北" },
  { slug: "new-taipei-tucheng-haishan", name: "土城海山", shortRegion: "新北" },
  { slug: "new-taipei-linkou", name: "林口", shortRegion: "新北" },
  { slug: "new-taipei-xizhi", name: "汐止", shortRegion: "新北" },
  { slug: "new-taipei-xike", name: "汐科", shortRegion: "新北" },

  { slug: "taoyuan-fuxing", name: "復興", shortRegion: "桃園" },
  { slug: "taoyuan-dayou", name: "大有", shortRegion: "桃園" },
  { slug: "taoyuan-guoqiang", name: "國強", shortRegion: "桃園" },
  { slug: "taoyuan-yiwen", name: "藝文", shortRegion: "桃園" },
  { slug: "taoyuan-taimall", name: "台茂", shortRegion: "桃園" },
  { slug: "taoyuan-neili", name: "內壢", shortRegion: "桃園" },
  { slug: "taoyuan-zhongli-zhongyuan", name: "中壢中原", shortRegion: "桃園" },
  { slug: "taoyuan-pingzhen", name: "平鎮", shortRegion: "桃園" },
  { slug: "taoyuan-yangmei", name: "楊梅", shortRegion: "桃園" },
  { slug: "taoyuan-bade", name: "八德", shortRegion: "桃園" },

  { slug: "hsinchu-zhonghua", name: "新竹中華", shortRegion: "新竹" },
  { slug: "hsinchu-zhongzheng", name: "中正", shortRegion: "新竹" },
  { slug: "hsinchu-xiangshan", name: "香山", shortRegion: "新竹" },
  { slug: "hsinchu-zhubei", name: "竹北", shortRegion: "新竹" },
  { slug: "hsinchu-zhubei-huaxing", name: "竹北華興", shortRegion: "新竹" },
  { slug: "hsinchu-xinfeng", name: "新豐", shortRegion: "新竹" },

  { slug: "miaoli-toufen", name: "頭份", shortRegion: "苗栗" },
  { slug: "miaoli-zhunan", name: "竹南", shortRegion: "苗栗" },
  { slug: "miaoli-zhongzheng", name: "苗栗中正", shortRegion: "苗栗" },
  { slug: "miaoli-yuanli", name: "苑裡", shortRegion: "苗栗" },

  { slug: "taichung-e-chung", name: "一中", shortRegion: "台中" },
  { slug: "taichung-xuefu", name: "學府", shortRegion: "台中" },
  { slug: "taichung-meicun", name: "美村", shortRegion: "台中" },
  { slug: "taichung-chongde", name: "崇德", shortRegion: "台中" },
  { slug: "taichung-dongshan", name: "東山", shortRegion: "台中" },
  { slug: "taichung-xitun", name: "西屯", shortRegion: "台中" },
  { slug: "taichung-liming", name: "黎明", shortRegion: "台中" },
  { slug: "taichung-wuri", name: "烏日", shortRegion: "台中" },
  { slug: "taichung-fengyuan", name: "豐原", shortRegion: "台中" },
  { slug: "taichung-daya", name: "大雅", shortRegion: "台中" },
  { slug: "taichung-taiping", name: "太平", shortRegion: "台中" },
  { slug: "taichung-shalu", name: "沙鹿", shortRegion: "台中" },
  { slug: "taichung-qingshui", name: "清水", shortRegion: "台中" },
  { slug: "taichung-dajia", name: "大甲", shortRegion: "台中" },

  { slug: "changhua-heping", name: "和平", shortRegion: "彰化" },
  { slug: "changhua-yuanlin", name: "員林", shortRegion: "彰化" },
  { slug: "changhua-lukang", name: "鹿港", shortRegion: "彰化" },
  { slug: "changhua-xihu", name: "溪湖", shortRegion: "彰化" },

  { slug: "nantou-caotun", name: "草屯", shortRegion: "南投" },

  { slug: "yunlin-douliu", name: "斗六", shortRegion: "雲林" },
  { slug: "yunlin-huwei", name: "虎尾", shortRegion: "雲林" },

  { slug: "chiayi-minzu", name: "民族", shortRegion: "嘉義" },
  { slug: "chiayi-xingye", name: "興業", shortRegion: "嘉義" },

  { slug: "tainan-focus", name: "FOCUS", shortRegion: "台南" },
  { slug: "tainan-shulin", name: "樹林", shortRegion: "台南" },
  { slug: "tainan-ximen", name: "台南西門", shortRegion: "台南" },
  { slug: "tainan-haian", name: "海安", shortRegion: "台南" },
  { slug: "tainan-zhonghua-east", name: "中華東", shortRegion: "台南" },
  { slug: "tainan-anping", name: "安平", shortRegion: "台南" },
  { slug: "tainan-annan", name: "安南", shortRegion: "台南" },
  { slug: "tainan-yongkang", name: "永康", shortRegion: "台南" },
  { slug: "tainan-yongkang-yongda", name: "永康永大", shortRegion: "台南" },
  { slug: "tainan-rende", name: "仁德", shortRegion: "台南" },
  { slug: "tainan-shanhua", name: "善化", shortRegion: "台南" },
  { slug: "tainan-xinying", name: "新營", shortRegion: "台南" },

  { slug: "kaohsiung-sogo", name: "SOGO", shortRegion: "高雄" },
  { slug: "kaohsiung-baocheng", name: "寶成", shortRegion: "高雄" },
  { slug: "kaohsiung-zhonghua", name: "中華", shortRegion: "高雄" },
  { slug: "kaohsiung-datong-heping", name: "大統和平", shortRegion: "高雄" },
  { slug: "kaohsiung-zuoying", name: "左營", shortRegion: "高雄" },
  { slug: "kaohsiung-yangming", name: "陽明", shortRegion: "高雄" },
  { slug: "kaohsiung-fengshan-zhongshan", name: "鳳山中山", shortRegion: "高雄" },
  { slug: "kaohsiung-fengshan-wujia", name: "鳳山五甲", shortRegion: "高雄" },
  { slug: "kaohsiung-gangshan", name: "岡山", shortRegion: "高雄" },

  { slug: "pingtung-ziyou", name: "自由", shortRegion: "屏東" },
  { slug: "pingtung-chaozhou", name: "潮州", shortRegion: "屏東" },

  { slug: "yilan-youai", name: "友愛", shortRegion: "宜蘭" },
  { slug: "yilan-luodong", name: "羅東", shortRegion: "宜蘭" },

  { slug: "hualian-guolian", name: "國聯", shortRegion: "花蓮" },
  { slug: "hualien-jian", name: "吉安", shortRegion: "花蓮" }
];

function buildBranchDisplayName(shortRegion, name) {
  const base = name.startsWith(shortRegion) ? name : `${shortRegion}${name}`;
  return `${base}店`;
}

export const BRANCH_LIST = RAW_BRANCHES.map((item) => ({
  slug: item.slug,
  shortRegion: item.shortRegion,
  region: REGION_LABELS[item.shortRegion],
  shortName: item.name,
  branch: buildBranchDisplayName(item.shortRegion, item.name)
}));

export const TAIWAN_BRANCHES = REGION_ORDER.reduce((acc, region) => {
  acc[region] = BRANCH_LIST.filter((b) => b.region === region).map((b) => b.branch);
  return acc;
}, {});
