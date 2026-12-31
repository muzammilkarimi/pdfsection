import RedactPDFClient from './RedactPDFClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import { SEO_TOOL_CONTENT } from '@/lib/seoMetadata';
import RelatedGuides from '@/components/RelatedGuides';

const description =
  'Black out private text and images in a PDF so they are removed from the file, not just covered. Free, and runs in your browser.';

export const metadata = buildToolMetadata({
  title: 'Redact PDF Free — Remove Private Text for Good',
  description,
  route: '/redact-pdf',
  keywords: ['redact PDF', 'black out text in PDF', 'redact PDF free', 'remove sensitive information from PDF'],
});

const jsonLd = buildToolJsonLd({
  name: 'Redact PDF',
  description,
  route: '/redact-pdf',
  faqs: SEO_TOOL_CONTENT['redact-pdf'].faqs.map(({ q, a }) => ({ question: q, answer: a })),
});

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RedactPDFClient />
      <RelatedGuides route="/redact-pdf" />
    </>
  );
}
