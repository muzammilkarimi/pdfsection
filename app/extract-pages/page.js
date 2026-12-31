import ExtractPagesClient from './ExtractPagesClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'Extract Pages from PDF — Save Only Certain Pages',
  description: 'Save only certain pages of a PDF as a new file. Click the pages you want and download them. Free, no sign-up, and your file is never uploaded.',
  route: '/extract-pages',
  keywords: ['Extract pages from PDF', 'save certain pages of a PDF', 'save one page of a PDF', 'save specific PDF pages', 'PDF page extractor', 'extract PDF online', 'free PDF page extractor'],
});

const jsonLd = buildToolJsonLd({
  name: 'Extract PDF Pages Tool',
  description: 'Save selected pages of a PDF as a new PDF file.',
  route: '/extract-pages',
  faqs: [
    {
      question: 'How do I extract pages from a PDF?',
      answer: 'Select the pages you want to keep and click Extract Pages to download them as a new PDF document.',
    },
  ],
});

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ExtractPagesClient />
      <RelatedGuides route="/extract-pages" />
    </>
  );
}
