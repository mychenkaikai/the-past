import { getCollection, type CollectionEntry } from 'astro:content';

export type PublishedPost = CollectionEntry<'posts'>;

export interface CategoryTreeEntry {
  slug: string;
  title: string;
  date: Date;
}

export interface CategoryTree {
  [category: string]: {
    [subcategory: string]: CategoryTreeEntry[];
  };
}

export async function getPublishedPosts() {
  const posts = await getCollection('posts', ({ data }) => data.draft !== true);

  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.slug.localeCompare(b.slug));
}

export function buildCategoryTree(posts: PublishedPost[]) {
  const categoryTree: CategoryTree = {};

  posts.forEach((post) => {
    const category = post.data.category;
    const subcategory = post.data.subcategory || '未分类';

    if (!categoryTree[category]) {
      categoryTree[category] = {};
    }

    if (!categoryTree[category][subcategory]) {
      categoryTree[category][subcategory] = [];
    }

    categoryTree[category][subcategory].push({
      slug: post.slug,
      title: post.data.title,
      date: post.data.date,
    });
  });

  Object.values(categoryTree).forEach((subcategories) => {
    Object.values(subcategories).forEach((entries) => {
      entries.sort((a, b) => b.date.getTime() - a.date.getTime());
    });
  });

  return categoryTree;
}

export async function getCategoryTree() {
  return buildCategoryTree(await getPublishedPosts());
}

export function getTags(posts: PublishedPost[]) {
  return [...new Set(posts.flatMap((post) => post.data.tags))];
}

export function getPostsByTag(posts: PublishedPost[], tag: string) {
  return posts.filter((post) => post.data.tags.includes(tag));
}

export async function getTagIndex() {
  const posts = await getPublishedPosts();

  return getTags(posts).map((tag) => ({
    tag,
    posts: getPostsByTag(posts, tag),
  }));
}

// These essays belong together even when they sit in different archive folders.
const readingGroups: PublishedPost['slug'][][] = [
  ['lamb-skewers-gloves', 'after-school-store', 'power-outage-night'],
  ['school-computer-room', 'first-internet-cafe', 'lan-party-red-alert-cs'],
  ['qianqian-listen-mp3', 'old-music', 'audio-video-store'],
  ['qq-zone-homepage', '90s-web-design', 'forum-signature-avatar'],
  ['flashget', 'netants', 'xunlei-5'],
  ['vcd-era', 'weekend-dvd-rental', 'old-tv'],
  ['game-consoles', 'retro-games', 'arcade-hall'],
];

export function getRelatedPosts(post: PublishedPost, posts: PublishedPost[]) {
  const { category, subcategory, tags } = post.data;
  const group = readingGroups.find(slugs => slugs.includes(post.slug));
  const candidates = posts.filter(candidate => candidate.slug !== post.slug);
  const selected = candidates.filter(candidate => group?.includes(candidate.slug));
  if (selected.length === 2) return selected;

  const score = ({ data }: PublishedPost) => {
    const shared = data.tags.filter(tag => tags.includes(tag)).length;
    return shared * 2 + (data.category === category ? 2 : 0) +
      (subcategory && data.subcategory === subcategory ? 3 : 0);
  };

  const matches = candidates
    .filter(candidate => !selected.includes(candidate))
    .map(candidate => ({ candidate, score: score(candidate) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2 - selected.length)
    .map(({ candidate }) => candidate);
  return [...selected, ...matches];
}
