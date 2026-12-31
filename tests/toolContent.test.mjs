import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEO_TOOL_CONTENT_BY_ROUTE } from '@/lib/seoToolContent';
import { LIVE_TOOLS } from '@/lib/tools';
import { BLOG_POSTS } from '@/lib/blog';

test('every link inside a tool guide goes to a page that exists', () => {
  const pages = new Set([...LIVE_TOOLS.map((tool) => tool.route), ...BLOG_POSTS.map((post) => `/blog/${post.slug}`)]);
  const guides = Object.entries(SEO_TOOL_CONTENT_BY_ROUTE).filter(([, content]) => content.guide);
  assert.ok(guides.length >= 3);
  for (const [name, content] of guides) {
    // guideText.js shows a link inside bold as raw text
    assert.ok(!content.guide.includes('**['), `${name} has a link inside bold text`);
    for (const [, href] of content.guide.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      assert.ok(pages.has(href), `${name} links to missing page ${href}`);
    }
  }
});
