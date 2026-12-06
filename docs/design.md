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

記事一覧 `/blog/` と記事詳細は Content Collections から生成する。WORKS一覧にはつくみや、コードエディタ、個人サイトを掲載する。NOTES から技術記事一覧へ移動できる。

## 表示と操作

「静かで美しい。でも、触ってみると面白い。」を軸に、明るい共通ヘッダーの下から本人写真をもとに着色し、左右の風景を補った横長写真を広げる。空の中にサンセリフの見出しを重ね、人物と見出しの高さを分ける。46rem以下では写真を縦に切り取り、見出しの字幅と上下の位置を調整する。トップと作品の大見出しには Barlow Condensed、その他の英字見出しには Space Grotesk、本文には端末のサンセリフ、操作補助には等幅書体を使用する。

v0.5の目次は、横長のWORKSや縦に並ぶ小区画が視線を誘導していた。v0.6では見出しを細いセリフ体に替え、PCの写真を右側に収めた。v0.7では全面写真の空に見出しを置き、人物と目次への案内を中央の軸に揃える。写真の次は明るい紙面に切り替え、自己紹介から余白を挟んで非対称の目次へつなぐ。

WORKSは大きな作品名と説明、LABは実験の分類と公開状況、ABOUTは写真とプロフィール、NOTESは読書幅の紙面、WORDSは大胆な文字組みで見せる。ARCHIVEは音楽とデザインを2列に分け、各項目に公式サイトやレーベルのアーティスト写真、ジャケット、デザイン画像を添える。NOWとCHANGELOGは時系列で読む。ARCHIVEの音楽はSpotifyの検索へ、デザインは各公式サイトへリンクする。

MENUは右端から開く。Escapeキーで閉じ、MENUにフォーカスを戻す。ヘッダーの `>_` は TERMINAL を開く。ページ名、`help`、`whoami`、`history`、`clear`、`exit` を入力できる。候補ボタンと上下キーにも対応する。履歴は開いているページのメモリに保持する。

トップは初めから全体に写真を敷き、わずかに引きながら明るさを整える。見出し、日本語のコピー、目次への案内は時間差で現れる。スクロールでは最初に目次への案内、次に見出しが薄くなり、写真は通常のスクロールで画面を抜ける。明るい面が下から見えたら、プロフィールの肩書き、文章の2行、目次の見出しが順に現れる。位置に応じて進むため、止まれば演出も止まり、戻れば巻き戻る。ページ遷移では、遷移先名を載せた面が430msで画面を覆い、読み込みを開始する。遷移先でも同じ名前を初回表示から520ms見せ、その後680msで面が抜ける。動きの軽減を指定した端末では静止した表示と通常のリンクを使う。

## 参照した表現

| 公式サイト | ブラウザで観察した点とv0.7への反映 |
| --- | --- |
| [NOT A HOTEL](https://notahotel.com/) | PCではヒーローの写真がまだ画面上部に残る段階で、明るい面、ラインナップの見出し、作品写真が順に見える。スマートフォンでも写真が抜け切る前に次のセクションが入る。HARU.では本人写真が残っている間に次の白い面と文章を入れ、姿勢を保ったまま目次へつなぐ。 |
| [NOTA](https://nota.com/) | HOUSEなどのタブで写真と記号がまとまって切り替わる。HARU.では目次の各区画とARCHIVEの写真で、線と形の役割を変える。 |
| [Nothing](https://nothing.tech/) | ドット調のロゴ、製品写真、押せるコントロールが情報の階層を作る。HARU.では等幅文字、ドット、短い反応をLABに集める。 |
| [nendo](https://www.nendo.jp/) | 大きい作品写真と控えめな切り替え操作で作品に視線が集まる。HARU.では画面が落ち着いた後、メニューや黒白のホバーで反応する。 |

## ARCHIVE の画像出典

画像は公式サイトやレーベルが公開している配信元を参照し、通常はモノクロで表示する。マウスを重ねるか、キーボードで項目にフォーカスすると元の色が戻る。タッチ端末では画面中央に近いサムネイル1枚に色が戻る。楽曲ジャケットは全体を掲載する。

- アーティスト写真は [＝LOVE](https://equal-love.jp/)、[CANDY TUNE](https://asobisystem.com/talent/CANDYTUNE/)、[FRUITS ZIPPER](https://asobisystem.com/talent/fruitszipper/)、[iLiFE!](https://ilife-heroines.com/profile/) の公式サイト・所属事務所。
- ジャケットは [BUMP OF CHICKEN公式の「アカシア / Gravity」](https://www.bumpofchicken.com/discographies/87) と [Sony Musicの「光るなら」](https://www.sonymusic.co.jp/artist/goosehouse/discography/SRCL-8640)。
- デザインの画像は [NOTA](https://nota.com/)、[NOT A HOTEL](https://notahotel.com/)、[Nothing](https://nothing.tech/)、[nendo](https://www.nendo.jp/) の各公式サイト。

## SEO と公開

各ページの title と description を共通レイアウトへ渡す。canonical とサイトマップは Astro の `site` に設定した `https://0ba.dev` を基準に生成する。Open Graph と Xカードには v0.5 原本の横長画像（1200×630）を使用する。SVG・ICOファビコンとホーム画面用PNGには白地に黒の「H.」を使用する。サイトマップには公開ページと記事を含め、robots.txt から参照する。

Astro 7 の静的出力を Cloudflare Workers が配信する。Worker 名と配信ディレクトリは `wrangler.jsonc`、ハッシュ付きビルドアセットのキャッシュは `public/_headers` に記述する。通常の本番更新は GitHub と連携した Workers Builds を使う。
