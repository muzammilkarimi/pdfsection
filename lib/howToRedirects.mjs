/**
 * /how-to pages removed in December 2026 because they were near-copies of each other, and where each
 * one goes now. Keep these: Google and old links still use the URLs.
 */
const REMOVED_HOW_TO_PAGES = {
  'compress-pdf-to-200kb': '/how-to/compress-pdf-to-100kb',
  'compress-pdf-to-500kb': '/compress-pdf',
  'compress-pdf-to-1mb': '/compress-pdf',
  'compress-pdf-to-2mb': '/compress-pdf',
  'compress-pdf-without-losing-quality': '/compress-pdf',
  'grayscale-pdf-ink-saver': '/grayscale-pdf',
  'bates-stamping-pdf-free': '/bates-numbering-pdf',
  'add-watermark-to-pdf-pages-free': '/add-watermark',
  'stamp-draft-confidential-on-pdf': '/add-watermark',
  'add-page-numbers-to-pdf-free': '/add-page-numbers',
  'insert-page-numbers-in-pdf-document': '/add-page-numbers',
  'remove-password-from-pdf-without-software': '/blog/how-to-unlock-pdf-for-editing',
  'unlock-password-protected-pdf-online': '/unlock-pdf',
  'encrypt-pdf-with-password-online': '/protect-pdf',
  'add-password-protection-to-pdf-free': '/protect-pdf',
  'digital-signature-pdf-generator': '/sign-pdf',
  'permanently-black-out-sensitive-text-in-pdf': '/blog/how-to-redact-sensitive-information-in-pdf',
  'redact-confidential-information-pdf-online': '/blog/how-to-redact-sensitive-information-in-pdf',
  'merge-pdf-files-online-free': '/merge-pdf',
  'combine-multiple-pdf-into-one': '/merge-pdf',
  'merge-scanned-pdf-pages': '/merge-pdf',
  'split-pdf-pages-online-free': '/split-pdf',
  'extract-pages-from-pdf-document': '/extract-pages',
  'split-large-pdf-file': '/split-pdf',
  'rotate-pdf-pages-online-free': '/rotate-pdf',
  'change-pdf-page-orientation-permanently': '/rotate-pdf',
  'crop-pdf-margins-online-free': '/crop-pdf',
  'compare-two-pdf-files-for-differences': '/compare-pdf',
  'convert-docx-to-pdf-online-free': '/word-to-pdf',
  'convert-pdf-to-editable-word-document': '/pdf-to-word',
  'convert-jpg-images-to-pdf-online': '/jpg-to-pdf',
  'convert-pdf-pages-to-jpg-images': '/pdf-to-jpg',
  'ai-summarize-long-pdf-document': '/ai-summarizer',
  'translate-pdf-document-to-hindi-urdu-arabic': '/translate-pdf',
};

export const HOW_TO_REDIRECTS = Object.entries(REMOVED_HOW_TO_PAGES).map(([slug, destination]) => ({
  source: `/how-to/${slug}`,
  destination,
  permanent: true,
}));
