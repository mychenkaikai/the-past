import rss from '@astrojs/rss';
import { getPublishedPosts } from '../lib/posts';
import { getHomePath, getPostPath } from '../lib/routes';

export async function GET(context) {
  const posts = await getPublishedPosts();
  
  return rss({
    title: '怀旧数字博物馆',
    description: '写童年、旧电脑、流行歌曲和游戏的个人随笔。',
    site: new URL(getHomePath(), context.site || context.url),
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: getPostPath(post.slug),
    })),
    customData: `<language>zh-cn</language>`,
  });
}
