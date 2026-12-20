import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PSEO_PAGES } from '@/lib/seoRegistry';
import { HOW_TO_REDIRECTS } from '../lib/howToRedirects.mjs';
import { LIVE_TOOLS } from '@/lib/tools';
import { BLOG_POSTS } from '@/lib/blog';

const pages = new Set([
  ...LIVE_TOOLS.map((tool) => tool.route),
  ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
  ...PSEO_PAGES.map((page) => `/how-to/${page.slug}`),
]);

test('every removed how-to page redirects once, to a page that exists', () => {
  assert.equal(HOW_TO_REDIRECTS.length, 34);
  for (const { source, destination, permanent } of HOW_TO_REDIRECTS) {
    assert.ok(pages.has(destination), `${source} goes to missing page ${destination}`);
    assert.ok(!pages.has(source), `${source} is redirected but still listed`);
    assert.equal(permanent, true);
  }
});

test('every link inside a guide goes to a page that exists', () => {
  for (const page of PSEO_PAGES) {
    for (const [, href] of page.guide.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      assert.ok(pages.has(href), `${page.slug} links to missing page ${href}`);
    }
  }
});
