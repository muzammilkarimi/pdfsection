import ScanPDFClient from './ScanPDFClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'Scan to PDF — Camera and Photos to PDF, Free',
  description: 'Scan documents to PDF with your phone or laptop camera, or convert photos you already have. Several pages in one PDF, no app, and nothing is uploaded.',
  route: '/scan-to-pdf',
  keywords: ['Scan to PDF', 'camera to PDF', 'cam to PDF', 'photo to PDF scanner', 'convert scans to PDF', 'camera scan to PDF', 'document scan converter', 'free scan to PDF'],
});

const jsonLd = buildToolJsonLd({
  name: 'Scan to PDF Tool',
  description: 'Convert camera photos and document scans into clean PDF files.',
  route: '/scan-to-pdf',
  faqs: [
    {
      question: 'Can I convert mobile camera photos to PDF?',
      answer: 'Yes! Upload photo scans from your phone or camera and convert them into a PDF document.',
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
      <ScanPDFClient />
      <RelatedGuides route="/scan-to-pdf" />
    </>
  );
}
