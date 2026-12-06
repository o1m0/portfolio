# HARU.（0ba.dev）

大庭羽流の個人ポートフォリオ。サイト構成は [設計書](docs/design.md) を参照。本文・プロフィール・写真は本人が選んだ内容を使う。

## 実装

- Astro 7 の静的出力を利用し、公開ファイルは `dist/` に生成する。
- 共通のレイアウト、ナビゲーション、SEO は `src/layouts/BaseLayout.astro`、サイトのスタイルは `src/styles/global.css` に置く。
- TERMINAL のコマンドはブラウザ内で処理する。新しいページを公開する場合はメニュー、TERMINAL、サイトマップのリンクも確認する。
- JavaScript が無効でも通常のリンクをたどれる構成にする。アニメーションは端末の軽減設定に従う。
- 公開済みの作品と記事のURLを維持する。記事の公開条件は Content Collections と既存の取得関数で管理する。

## 公開

`main` への push は本番公開につながる。ユーザーの指示に従って反映し、事前に `npm run build` とスマホ幅・PC幅の表示や操作を確認する。反映後は対象コミットの Workers Builds と `0ba.dev` の配信内容を照合する。Cloudflare の設定を変更する場合は、その変更についてユーザーの指示に従う。
