# HARU. — Life is an experiment.

大庭羽流の個人サイト。制作物、技術実験、プロフィール、好きな言葉や音楽、近況をまとめています。

v0.7のテーマは「静かで美しい。でも、触ってみると面白い。」です。全面のモノクロ写真から、非対称の目次、作品名と活動内容を見せるWORKS、実験を分類したLABへ進めます。MENUは右から開き、ARCHIVEには音楽とデザインのモノクロサムネイルを掲載しています。ヘッダーの `>_` からはTERMINALで各ページを開けます。

## ローカルで確認する

Node.js 22.12.0 以上と npm が必要です。

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

起動後は [ローカルプレビュー](http://127.0.0.1:4321/) を開きます。編集中は `npm run dev` で変更を確認できます。

`npm run build` で生成する `dist/` を Cloudflare Workers の Static Assets で配信します。GitHub の `main` に push すると Workers Builds が本番を更新します。

- [公開サイト](https://0ba.dev/)
- [設計書](docs/design.md)
- [リポジトリの作業方針](AGENTS.md)
