import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIVE_TOOLS, getToolByRoute } from '@/lib/tools';
import { PSEO_PAGES } from '@/lib/seoRegistry';
import { SEO_TOOL_CONTENT_BY_ROUTE } from '@/lib/seoToolContent';
import { HOW_TO_REDIRECTS } from '../lib/howToRedirects.mjs';

test('Redact PDF is paused and nothing sends visitors to it as a working tool', () => {
  assert.equal(getToolByRoute('/redact-pdf').status, 'preview');
  assert.ok(!LIVE_TOOLS.some((tool) => tool.route === '/redact-pdf'));
  assert.ok(!HOW_TO_REDIRECTS.some(({ destination }) => destination === '/redact-pdf'));
  const guides = [...PSEO_PAGES, ...Object.values(SEO_TOOL_CONTENT_BY_ROUTE)].map((page) => page.guide || '');
  assert.ok(!guides.some((guide) => guide.includes('(/redact-pdf)')));
});
