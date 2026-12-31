import HTMLToPDFClient from './HTMLToPDFClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'HTML to PDF — Turn HTML Text Into a Simple PDF',
  description: 'Paste HTML and save its text and headings as a simple PDF. CSS styles and images are not included. Free, private, and runs in your browser.',
  route: '/html-to-pdf',
  keywords: ['HTML to PDF', 'convert HTML to PDF', 'HTML code to PDF', 'free HTML to PDF'],
});

const jsonLd = buildToolJsonLd({
  name: 'HTML to PDF Converter',
  description: 'Save the text and headings of pasted HTML as a simple PDF.',
  route: '/html-to-pdf',
  faqs: [
    {
      question: 'Can I convert raw HTML code to PDF?',
      answer: 'Yes! You can paste raw HTML code directly or enter text markup to render it into a PDF file.',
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
      <HTMLToPDFClient />
      <RelatedGuides route="/html-to-pdf" />
    </>
  );
}
