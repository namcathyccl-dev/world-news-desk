// 新聞來源同可信度分類。加來源：喺 FEEDS 加一行 RSS；想改可信度就改 TIERS。
// 分類係編輯判斷：睇有冇公開編輯守則、更正制度同實地記者，唔代表每篇都啱。
export const TIERS = {
  official: ['官方機構', `USGS|usgs
WHO|who|world health organization|world health organization (who)
聯合國新聞|un news|united nations|聯合國新聞
GDACS|gdacs
NASA|nasa
IAEA|iaea
UNICEF|unicef
UNHCR|unhcr
紅十字會|icrc|ifrc`],
  agency: ['通訊社', `路透社|reuters
美聯社|ap news|ap|associated press
法新社|afp|afp.com
韓聯社|yonhap news agency|yonhap|韓聯社
共同社|kyodo news|kyodo
中央社|cna 中央社|中央社|中央社 cna|focus taiwan
彭博|bloomberg|bloomberg.com`],
  trusted: ['主要傳媒', `BBC|bbc|bbc news|bbc 中文|bbc news 中文|bbc.com
衛報|the guardian|guardian
半島電視台|al jazeera|aljazeera.com
德國之聲|dw|dw.com|deutsche welle
France 24|france 24
NPR|npr
PBS|pbs|pbs news
紐約時報|the new york times|new york times|紐約時報中文網
華盛頓郵報|the washington post|washington post
華爾街日報|wsj|the wall street journal
金融時報|financial times|ft
經濟學人|the economist
CBC|cbc|cbc news
ABC 澳洲|abc news (australia)|australian broadcasting corporation|abc.net.au
CNN|cnn
CBS|cbs news
NBC|nbc news
ABC 美國|abc news
Sky News|sky news
ITV|itv news|itvx
Euronews|euronews|euronews.com
日本時報|the japan times
NHK|nhk|nhk world|nhk world-japan
CNA 亞洲新聞台|channelnewsasia|channel newsasia
海峽時報|the straits times
印度教徒報|the hindu
南華早報|south china morning post|scmp
香港電台|rthk|news.rthk.hk|香港電台
明報|明報|明報新聞網|明報新聞網 - 即時新聞 instant news
公視|公視新聞網|公視
以色列時報|the times of israel
Globe and Mail|the globe and mail
Politico|politico|politico.eu
CNBC|cnbc`],
  state: ['國家控制媒體', `新華社|xinhua|新華網|新华网|新华社
CGTN|cgtn|cctv
環球時報|global times|環球網
中國日報|china daily
人民日報|people's daily|人民網|人民网
RT|rt|rt.com|russia today
塔斯社|tass
Sputnik|sputnik
Press TV|press tv|presstv
伊朗官媒|irna|tasnim|tasnim news agency|fars news|mehr news agency
朝中社|kcna`],
};
const norm = s => s.toLowerCase().replace(/^(www\.|the )/, '').replace(/\.(com|co\.uk|org)$/, '').trim();
const LOOK = new Map();
for (const [tier, [, rows]] of Object.entries(TIERS)) for (const r of rows.split('\n')) { const [name, ...alias] = r.split('|'); for (const a of [name, ...alias]) LOOK.set(norm(a), { name, tier }); }
// 同一機構唔同寫法當一個來源；.gov / .int 網站當官方
export function identify(s) {
  return LOOK.get(norm(s)) ?? { name: s, tier: /\.gov(\.\w\w)?\)?$/i.test(s) ? 'official' : 'other' };
}

const GN = (site, name) => [name, `https://news.google.com/rss/search?q=${encodeURIComponent(`site:${site} when:1d`)}&hl=en-US&gl=US&ceid=US:en`];
export const FEEDS = [
  // 路透社同美聯社冇公開 RSS，經 Google News 攞佢哋自己網站嘅報道
  GN('reuters.com/world', '路透社'), GN('apnews.com', '美聯社'), GN('afp.com', '法新社'),
  ['韓聯社', 'https://en.yna.co.kr/RSS/international.xml'],
  ['中央社', 'https://feeds.feedburner.com/rsscna/intworld'],
  ['衛報', 'https://www.theguardian.com/world/rss'],
  ['半島電視台', 'https://www.aljazeera.com/xml/rss/all.xml'],
  ['德國之聲', 'https://rss.dw.com/xml/rss-en-world'],
  ['France 24', 'https://www.france24.com/en/rss'],
  ['NPR', 'https://feeds.npr.org/1004/rss.xml'],
  ['紐約時報', 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml'],
  ['華盛頓郵報', 'https://feeds.washingtonpost.com/rss/world'],
  ['CBC', 'https://www.cbc.ca/webfeed/rss/rss-world'],
  ['ABC 澳洲', 'https://www.abc.net.au/news/feed/51120/rss.xml'],
  ['CBS', 'https://www.cbsnews.com/latest/rss/world'],
  ['Sky News', 'https://feeds.skynews.com/feeds/rss/world.xml'],
  ['Euronews', 'https://www.euronews.com/rss?level=theme&name=news'],
  ['日本時報', 'https://www.japantimes.co.jp/feed/'],
  ['CNA 亞洲新聞台', 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6311'],
  ['海峽時報', 'https://www.straitstimes.com/news/world/rss.xml'],
  ['印度教徒報', 'https://www.thehindu.com/news/international/feeder/default.rss'],
  ['南華早報', 'https://www.scmp.com/rss/5/feed'],
  ['香港電台', 'https://rthk.hk/rthk/news/rss/c_expressnews_cinternational.xml'],
  ['香港電台', 'https://rthk.hk/rthk/news/rss/c_expressnews_clocal.xml'],
  ['聯合國新聞', 'https://news.un.org/feed/subscribe/en/news/all/rss.xml'],
  ['WHO', 'https://www.who.int/rss-feeds/news-english.xml'],
  ['GDACS', 'https://www.gdacs.org/xml/rss.xml'],
];
