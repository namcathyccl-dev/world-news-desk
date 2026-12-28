// 分級規則。改呢個檔就可以調校紅橙黃綠。分數上限：嚴重 55、報道 25、搜尋 10、社交 10。
export const LEVELS = [['red', 62], ['orange', 45], ['yellow', 25], ['green', 0]];

// [分數, 標籤, 英文, 中文]。只計最高嗰項，死傷另加分。
export const SEVERITY = [
  [42, '戰爭或軍事攻擊', /\b(war|invasion|invades?|air ?strikes?|air raids?|missiles?|shelling|bombard\w*|pounds|offensive|(russian|israeli|houthi) (attacks?|strikes)|(strikes?|attacks?) on (gaza|lebanon|russia|ukraine|iran|kyiv)|shot down|shoots? down|intercepted missile|military action|hit mines?|(tankers?|ships?|vessels?)\b.*\bmines?|mines?\b.*\b(tankers?|ships?|vessels?|hormuz)|naval mines?|tankers? (hit|attacked|struck)|resumes? .*attacks?|exchange strikes|drone attacks?|nuclear (test|strike|weapon))\b/i, /空襲|開戰|戰爭|入侵|導彈|飛彈|砲擊|炮擊|轟炸|核試|軍事打擊|擊斃|動武|觸雷|水雷/],
  [40, '政變或政府倒台', /\b(coup|martial law|government collapses?|assassinat(ed|ion of))\b/i, /政變|戒嚴|遇刺|政府倒台/],
  [38, '恐襲或大規模槍擊', /\b(terror(ist)? attacks?|mass shooting|suicide bomb\w*|hostages?|gunm[ae]n)\b/i, /恐襲|恐怖襲擊|自殺式|人質|槍擊/],
  [36, '疫情', /\b(outbreak|pandemic|epidemic|ebola|cholera|mers(-cov)?|h5n1|bird flu|mpox|marburg)\b/i, /疫情|爆發.*病|伊波拉|霍亂|大流行|中東呼吸綜合症|禽流感/],
  [32, '重大災難', /\b(earthquake|tsunami|hurricane|typhoon|cyclone|floods?|landslides?|avalanches?|wildfires?|eruption|heatwave|famine)\b/i, /地震|海嘯|颱風|水災|洪水|洪災|山泥傾瀉|雪崩|山火|火山爆發|熱浪|饑荒/],
  [32, '重大事故', /\b((plane|train|bus) crash|crashes|stampede|derail\w*|explosions?|blasts?|crush|sinks|collapse[sd]?|oil spills?)\b/i, /墜機|空難|爆炸|出軌|沉沒|倒塌|人踩人|踩踏/],
  [30, '軍事緊張或武裝衝突', /\b(troops|militia|military (aircraft|commanders?|commander|buildup)|warships?|ceasefire|truce|clashes|rebels?|boko haram|soldiers|houthis?|hezbollah|hamas)\b/i, /停火|軍機|軍艦|艦艇|民兵|武裝|真主黨|哈馬斯|胡塞/],
  [28, '金融市場震盪', /\b(market crash|stocks? (plunge|tumble|crash)|bank (collapse|failure)|default(s|ed)? on|recession|circuit breaker)\b/i, /股災|暴跌|熔斷|銀行倒閉|債務違約|經濟衰退/],
  [24, '選舉或政權交接', /\b(election|elected|resigns?|resignation|step(s|ping)? down|impeach\w*|secretary-general)\b/i, /大選|選舉|辭職|請辭|彈劾|秘書長|當選/],
  [22, '制裁、貿易或外交角力', /\b(sanctions?|tariffs?|export (controls?|curbs?|ban)|trade (war|barrier\w*|deal)|embargo|summit)\b/i, /制裁|關稅|出口管制|出口法案|貿易戰|禁止.*匯款|峰會/],
  [20, '示威或騷亂', /\b(protest\w*|riots?|unrest|strike action|arrest threat|evacuat\w*|flee)\b/i, /示威|抗議|騷亂|暴動|撤離|逃亡/],
  [20, '網絡攻擊', /\b(cyber ?attacks?|hack(ed|ers?)?|data breach|ransomware)\b/i, /網攻|網絡攻擊|黑客|駭客|外洩/],
  [16, '一般事故', /\b(helicopter crash|(house|home|hotel|factory) fire|fire kills|stabb(ed|ing)|shooting)\b/i, /惡火|大火|火警|直升機/],
  [16, '政策或經濟', /\b(central bank|interest rates?|inflation|bill|supreme court|parliament|debt)\b/i, /央行|加息|減息|通脹|法案|最高法院|國會|股市/],
];
// 軟新聞最高只可以去到黃色，免得娛樂熱搜頂上紅色。
export const SOFT = /\b(dies aged|dead at|dies at|actor|actress|singer|celebrity|box office|football|soccer|nba|nfl|premier league|cricket|tennis|draft|movie|album|concert film|lottery|touchdown|kick-off|yacht race|arsenal|lakers|nfl|mlb|playoffs?|where to watch|live score|quarterback|[a-z]+ vs\.? [a-z]+)\b|水晶宮|阿仙奴|兵工廠|明星|藝人|歌手|影后|影帝|票房|足球|英超|籃球|演唱會|六合彩/i;

// 評論、分析、懶人包最高只到黃色。
export const OPINION = /^(opinion|analysis|editorial|why|how|what|who|could|can|is|the sickening|inside)\b|\b(what we know|explained|video game|briefing|what does|won.t be won|campaign assessment|political system change)\b|社評|評論|專欄|春秋|觀點|懶人包|完整版|破解|預言|靈媒|命理|星座/i;

export const CATEGORIES = [
  ['衝突', /\b(war|strikes?|attacks?|missiles?|raids?|troops|militia|military|ceasefire|battle|hezbollah|hamas|houthis?)\b|空襲|戰爭|攻擊|砲擊|軍|停火|真主黨|動武/i],
  ['災難', /\b(earthquake|floods?|typhoon|hurricane|avalanches?|landslides?|heatwave|wildfires?|crash|crush|explosions?|el ni[nñ]o|storm)\b|地震|水災|洪水|颱風|熱浪|山火|爆炸|墜機|風暴/i],
  ['健康', /\b(ebola|virus|outbreak|disease|vaccine|hospital|health)\b|疫情|病毒|疫苗|醫院/i],
  ['財經', /\b(markets?|stocks?|economy|central bank|trade|tariffs?|debt|inflation|export|shares|oil prices?)\b|股市|經濟|央行|貿易|關稅|出口|匯款|華爾街/i],
  ['科技科學', /\b(ai|chips?|tech|hack\w*|cyber\w*|space\w*|astronauts?|nasa|scientists?|study|black holes?|nvidia)\b|科技|晶片|太空|網攻|輝達|人工智能/i],
  ['文娛體育', SOFT],
  ['政治', /\b(election|president|minister|government|parliament|court|protest\w*|un |secretary-general|law)\b|總統|總理|選舉|政府|法院|國會|彈劾|抗議/i],
];

// [hashtag, 地區, 英文, 中文]
export const PLACES = `Ukraine|歐洲|ukrain\\w*|kyiv|烏克蘭|基輔
Russia|歐洲|russia\\w*|putin|kremlin|俄羅斯|俄軍|普京|普丁
Israel|中東|israel\\w*|netanyahu|tel aviv|以色列
Gaza|中東|gaza|hamas|加沙|加薩|哈馬斯
Lebanon|中東|leban\\w*|hezbollah|beirut|黎巴嫩|真主黨
Iran|中東|iran\\w*|tehran|hormuz|伊朗|霍爾木茲
Iraq|中東|iraq\\w*|baghdad|伊拉克
Syria|中東|syria\\w*|敘利亞
Yemen|中東|yemen\\w*|houthis?|也門|葉門|胡塞
SaudiArabia|中東|saudi|沙特|沙烏地
Turkey|中東|turkey|turkish|erdogan|土耳其
China|亞洲|china|chinese|beijing|xi jinping|中國|中共|北京|習近平
HongKong|亞洲|hong kong|香港|本港
Taiwan|亞洲|taiwan\\w*|taipei|台灣|臺灣|台海
Japan|亞洲|japan\\w*|tokyo|日本|東京
SouthKorea|亞洲|south korea\\w*|korean|seoul|南韓|韓國
NorthKorea|亞洲|north korea\\w*|kim jong|pyongyang|北韓|朝鮮|金正恩
India|亞洲|india|indian|modi|himalaya\\w*|印度
Pakistan|亞洲|pakistan\\w*|巴基斯坦
Bangladesh|亞洲|bangladesh\\w*|hasina|孟加拉
Cambodia|亞洲|cambodia\\w*|柬埔寨
Malaysia|亞洲|malaysia\\w*|馬來西亞|巫統
Philippines|亞洲|philippines?|filipino|菲律賓
Thailand|亞洲|thailand|thai|泰國
Indonesia|亞洲|indonesia\\w*|印尼
Myanmar|亞洲|myanmar|緬甸
Maldives|亞洲|maldiv\\w*|馬爾地夫|馬爾代夫
Afghanistan|亞洲|afghan\\w*|taliban|阿富汗
Singapore|亞洲|singapore\\w*|新加坡
Serbia|歐洲|serbia\\w*|塞爾維亞
UK|歐洲|uk|britain|british|london|英國|倫敦
France|歐洲|france|french|macron|法國
Germany|歐洲|german\\w*|berlin|德國
Spain|歐洲|spain|spanish|西班牙
Italy|歐洲|ital(y|ian)|意大利|義大利
EU|歐洲|european|eu|brussels|歐盟|歐洲
DRC|非洲|congo\\w*|kinshasa|剛果
Sudan|非洲|sudan\\w*|rsf|蘇丹
Somalia|非洲|somali\\w*|索馬利亞|索馬里
Cameroon|非洲|cameroon\\w*|喀麥隆
Nigeria|非洲|nigeria\\w*|尼日利亞|奈及利亞
SouthAfrica|非洲|south africa\\w*|南非
Mozambique|非洲|mozambique|莫桑比克
Chad|非洲|chad|乍得|查德
Egypt|非洲|egypt\\w*|埃及
Cuba|美洲|cuba\\w*|havana|古巴
Mexico|美洲|mexic\\w*|墨西哥
Venezuela|美洲|venezuela\\w*|委內瑞拉
Bolivia|美洲|bolivia\\w*|玻利維亞
Paraguay|美洲|paraguay\\w*|巴拉圭
Brazil|美洲|brazil\\w*|巴西
Ecuador|美洲|ecuador\\w*|厄瓜多爾
Canada|美洲|canad\\w*|加拿大
Trump|美洲|trump|特朗普|川普
USA|美洲|u\\.s\\.|us|american|washington|white house|pentagon|美國|美軍|華爾街|白宮
Australia|大洋洲|australia\\w*|sydney|澳洲|悉尼
NewZealand|大洋洲|new zealand|新西蘭|紐西蘭
UN|全球|u\\.n\\.|un|united nations|聯合國
ElNino|全球|el ni[nñ]o|厄爾尼諾|聖嬰
Ebola|全球|ebola|伊波拉`.split('\n').map(l => {
  const [tag, region, ...p] = l.split('|'); const src = l.slice(tag.length + region.length + 2);
  const parts = src.match(/(?:\([^)]*\)|[^|])+/g);
  const en = parts.filter(x => !/[\u4e00-\u9fff]/.test(x)), zh = parts.filter(x => /[\u4e00-\u9fff]/.test(x));
  // us / uk / un / eu 要大楷先算，避免撞正普通英文字
  const caps = en.filter(x => /^(us|uk|un|eu|rsf)$/.test(x)).map(x => x.toUpperCase()), low = en.filter(x => !/^(us|uk|un|eu|rsf)$/.test(x));
  return { tag, region, test: t => (low.length && new RegExp(`(?<!\\w)(${low.join('|')})(?!\\w)`, 'i').test(t)) || (caps.length && new RegExp(`\\b(${caps.join('|')})\\b`).test(t)) || (zh.length && new RegExp(zh.join('|')).test(t)) };
});

const NUM = '(\\d[\\d,]*)';
const WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozens: 24, hundreds: 200 };
export const deathPoints = d => d >= 100 ? 20 : d >= 30 ? 15 : d >= 10 ? 10 : d >= 3 ? 7 : 4;
export function deaths(t) {
  t = t.replace(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozens|hundreds)( of)?\b/gi, (_, w) => WORDS[w.toLowerCase()]);
  const pats = [`kill(?:s|ed|ing)?(?: at least| more than| over| nearly| about| around)? ${NUM}(?!\\s*(?:%|-year|million|billion))`, `${NUM} (?:people |soldiers |workers |others )?(?:were |are |have been )?(?:killed|dead|die[sd]?)\\b`, `death toll\\D{0,30}?${NUM}`, `${NUM}\\s*(?:人)?(?:死亡|死|喪生|遇難|罹難)`, `(?:死亡|喪生|遇難)\\s*${NUM}\\s*人`, `${NUM}\\s*(?:人|名)[\u4e00-\u9fff]{0,6}?(?:死亡|喪生|遇難|罹難|喪命)`];
  return Math.max(0, ...pats.flatMap(p => [...t.matchAll(new RegExp(p, 'gi'))].map(m => +m[1].replace(/,/g, '')).filter(n => n < 1e6 && !(n >= 1990 && n <= 2035))));
}
export function severity(text) {
  const hit = SEVERITY.find(([, , en, zh]) => en.test(text) || zh.test(text));
  const past = /\b(executed?s?|sentenced|trial|anniversary)\b|處決|死刑|判刑|周年/i.test(text), d = past ? 0 : deaths(text), one = !past && /\b(kills?|killed|dead|deadly|deaths?)\b|死|喪生|遇難/i.test(text);
  const big = d >= 10 && (hit?.[0] ?? 6) < 26;
  const add = d || one ? deathPoints(d) : 0;
  const soft = SOFT.test(text);
  return { base: big ? 26 : hit?.[0] ?? 6, points: Math.min(55, (big ? 26 : hit?.[0] ?? 6) + add), label: big ? '重大傷亡' : hit?.[1] ?? '一般消息', deaths: d, soft: soft && !(d >= 3) };
}
export const levelOf = s => LEVELS.find(([, min]) => s >= min)[0];
