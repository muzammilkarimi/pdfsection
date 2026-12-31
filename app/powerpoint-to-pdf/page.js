import OfficeToPDFClient from '@/components/OfficeToPDFClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'PPTX to PDF Converter — Convert PowerPoint Free',
  description: 'Convert PPTX to PDF for free, without PowerPoint. Keeps slide backgrounds, pictures, tables and text. No sign-up, no watermark, and no upload.',
  route: '/powerpoint-to-pdf',
  keywords: ['PowerPoint to PDF', 'PPTX to PDF', 'convert PPTX to PDF', 'slides to PDF', 'free PowerPoint converter'],
});

const jsonLd = buildToolJsonLd({
  name: 'PowerPoint to PDF Converter',
  description: 'Convert PowerPoint slide presentations into clean PDF documents.',
  route: '/powerpoint-to-pdf',
  faqs: [
    {
      question: 'Will each PowerPoint slide become a PDF page?',
      answer: 'Yes, each slide in your PPTX presentation is mapped directly into a page in the generated PDF document.',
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
      <OfficeToPDFClient toolId="powerpoint-to-pdf" />
      <RelatedGuides route="/powerpoint-to-pdf" />
    </>
  );
}
