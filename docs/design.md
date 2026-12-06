# HARU. サイト設計

## 情報設計

| URL | ページ |
| --- | --- |
| `/` | 写真、キャッチコピー、各ページへの入口 |
| `/works/` | 制作物と活動 |
| `/lab/` | 技術実験とアイデア |
| `/about/` | プロフィール、考え方、SNS |
| `/notes/` | 日々の記録 |
| `/words/` | 好きな言葉 |
| `/archive/` | 音楽とデザイン |
| `/now/` | 近況 |
| `/changelog/` | サイトの更新履歴 |

公開済みの `/works/homestat/`、`/works/oshiato/`、`/blog/`、`/blog/home-server/` は Content Collections から生成する。WORKS から既存の作品、NOTES から技術記事一覧へ移動できる。

## 表示と操作

「Life is an experiment.」をコンセプトに、黒と白、本人のポートレート、太い見出し、等幅の補助ラベルを組み合わせる。トップのグリッドと写真配置を画面幅680pxで切り替える。ARCHIVE の音楽はSpotifyの検索へ、デザインは各公式サイトへリンクする。

ヘッダーの `>_` は TERMINAL を開く。ページ名、`help`、`whoami`、`history`、`clear`、`exit` を入力できる。候補ボタンと上下キーにも対応する。履歴は開いているページのメモリに保持する。

CSS と Web Animations API で見出し、スクロールに合わせたカードの表示、白い面のページ遷移、ホバーとタップを演出する。端末で動きの軽減を指定した場合はアニメーションを省く。

## SEO と公開

各ページの title と description を共通レイアウトへ渡す。canonical とサイトマップは Astro の `site` に設定した `https://0ba.dev` を基準に生成する。Open Graph と Xカードには v0.5 原本の横長画像（1200×630）を使用する。SVG・ICOファビコンとホーム画面用PNGも原本の素材を使用する。サイトマップには既存の作品・記事も含め、robots.txt から参照する。

Astro 7 の静的出力を Cloudflare Workers が配信する。Worker 名と配信ディレクトリは `wrangler.jsonc`、ハッシュ付きビルドアセットのキャッシュは `public/_headers` に記述する。通常の本番更新は GitHub と連携した Workers Builds を使う。
