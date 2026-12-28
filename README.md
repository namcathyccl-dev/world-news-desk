# 世界新聞台

將世界新聞自動分成紅、橙、黃、綠四級，附來源連結、Google 熱搜排名、Mastodon 同 Hacker News 熱度、hashtags。

- GitHub Actions 每 15 分鐘收集一次新聞（繁忙時可能遲少少），再更新 GitHub Pages。全程冇用 AI，唔使密碼或 API key。
- `rules.mjs`：分級規則，想調校級別就改呢個檔。
- `sources.mjs`：新聞來源同可信度分類。
- `collect.mjs`：收集、合併同評分。
- `zh.json`：英文標題對中文標題，可以自己加。
- `site/index.html`：網站版面。

即刻更新：Actions → 更新新聞 → Run workflow。
