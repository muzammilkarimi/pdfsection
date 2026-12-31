import EditPDFClient from './EditPDFClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'Edit PDF Online Free — PDF Text Editor',
  description: 'Edit PDF text online for free. Click a line to change it, or add text (including Hindi), images, shapes and highlights. No sign-up and no upload.',
  route: '/edit-pdf',
  keywords: ['Edit PDF', 'PDF text editor online', 'edit PDF text online', 'PDF editor online', 'add text to PDF', 'annotate PDF', 'free online PDF editor', 'Hindi PDF editor online', 'add Hindi text to PDF'],
});

const jsonLd = buildToolJsonLd({
  name: 'PDF Editor',
  description: 'Online PDF editor for adding text, drawings, shapes, and annotations directly to PDF documents.',
  route: '/edit-pdf',
  faqs: [
    {
      question: 'Can I add text or annotations to my PDF?',
      answer: 'Yes! PDF Section allows you to click anywhere on a PDF page to type text, draw, or add shapes.',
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
      <EditPDFClient />
      <RelatedGuides route="/edit-pdf" />
    </>
  );
}
