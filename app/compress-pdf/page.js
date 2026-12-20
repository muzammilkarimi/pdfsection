import CompressPDFClient from './CompressPDFClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'Compress PDF Online Free — Reduce PDF File Size',
  description: 'Compress PDF online for free and reduce file size to fit email limits. See the estimated size before you start. No upload, no sign-up.',
  route: '/compress-pdf',
  keywords: ['compress PDF online', 'compress PDF free', 'reduce PDF size', 'reduce PDF file size', 'shrink PDF', 'PDF compressor'],
});

const jsonLd = buildToolJsonLd({
  name: 'Compress PDF Tool',
  description: 'Make a PDF smaller in your browser, with an estimated size for each compression level.',
  route: '/compress-pdf',
  faqs: [
    {
      question: 'How much can I compress my PDF?',
      answer: 'It depends on what is inside. Scans and photos usually shrink the most, and text documents may hardly change. The tool shows an estimate for each level before you start.',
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
      <CompressPDFClient />
      <RelatedGuides route="/compress-pdf" />
    </>
  );
}
