import { getCollection } from 'astro:content';

// 記事：新しい順。本番（npm run build）では draft: true を除き、開発サーバーでは下書きも出す
export async function getPosts() {
  return (await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
}
