import API from '../../lib/api';
import { toAbsoluteMediaUrl } from '../../lib/runtime-url';

function parseTags(value) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag || '').trim()).filter(Boolean);
  }

  if (typeof value !== 'string' || !value.trim()) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((tag) => String(tag || '').trim()).filter(Boolean);
    }
  } catch (_) {}

  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDateParts(value) {
  if (!value) {
    return { day: '--', month: '---', year: '----', full: '' };
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { day: '--', month: '---', year: '----', full: '' };
  }

  return {
    day: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }),
    year: date.toLocaleDateString('en-IN', { year: 'numeric' }),
    full: date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
  };
}

function estimateReadTime(text) {
  const words = stripHtml(text).split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 220));
}

function pickPrimaryTag(postTags, isFeatured) {
  if (postTags[0]) return postTags[0];
  return isFeatured ? 'Featured' : 'Industry Insights';
}

export function normalizeBlog(post = {}) {
  const tags = parseTags(post.tags);
  const plainContent = stripHtml(post.content);
  const excerpt =
    post.excerpt ||
    (plainContent ? `${plainContent.slice(0, 164)}${plainContent.length > 164 ? '...' : ''}` : 'Insights from our latest company updates.');
  const publishedSource = post.published_at || post.created_at;
  const published = formatDateParts(publishedSource);
  const authorName = post.author_name || 'Admin Team';
  const authorInitials = authorName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AT';

  return {
    ...post,
    tags,
    primaryTag: pickPrimaryTag(tags, post.is_featured),
    excerpt,
    plainContent,
    published,
    image: toAbsoluteMediaUrl(post.featured_image || ''),
    authorName,
    authorInitials,
    readTime: estimateReadTime(post.content || post.excerpt || ''),
  };
}

export async function getAllBlogs(search = '') {
  try {
    const query = search ? `/blogs?search=${encodeURIComponent(search)}` : '/blogs';
    const res = await API.get(query);
    return Array.isArray(res.data) ? res.data.map(normalizeBlog) : [];
  } catch (_) {
    return [];
  }
}

export async function getBlogBySlug(slug) {
  try {
    const res = await API.get(`/blogs/slug/${slug}`);
    return res.data ? normalizeBlog(res.data) : null;
  } catch (_) {
    return null;
  }
}

export async function getSiteSettings() {
  try {
    const res = await API.get('/settings/site');
    return res.data || {};
  } catch (_) {
    return {};
  }
}
