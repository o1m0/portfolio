# HARU. — Life is an experiment.

大庭羽流の個人サイト。制作物、技術実験、プロフィール、好きな言葉や音楽、近況をまとめています。

## ローカルで確認する

Node.js 22.12.0 以上と npm が必要です。

```sh
npm ci
npm run dev
npm run build
npm run preview
```

`npm run build` で生成する `dist/` を Cloudflare Workers の Static Assets で配信します。GitHub の `main` に push すると Workers Builds が本番を更新します。

- [公開サイト](https://0ba.dev/)
- [設計書](docs/design.md)
- [リポジトリの作業方針](AGENTS.md)
