import PDFFormsClient from './PDFFormsClient';
import { buildToolMetadata, buildToolJsonLd } from '@/lib/seoUtils';
import RelatedGuides from '@/components/RelatedGuides';

export const metadata = buildToolMetadata({
  title: 'Fill PDF Form Online — Free PDF Form Filler, No Upload',
  description: 'Fill in PDF forms in your browser. Type into text fields, tick checkboxes, pick dropdown and radio options, then download the filled PDF. Free, no upload, no sign-up.',
  route: '/pdf-forms',
  keywords: ['fill PDF form', 'fill PDF form online', 'PDF form filler', 'fillable PDF', 'free PDF form filler'],
});

// The FAQPage schema comes from ToolPageLayout, built from the visible FAQs in lib/seoToolContent.js.
const jsonLd = buildToolJsonLd({
  name: 'Fill PDF Form',
  description: 'Fill in the text fields, checkboxes, dropdowns and radio buttons of a fillable PDF form in your browser.',
  route: '/pdf-forms',
});

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PDFFormsClient />
      <RelatedGuides route="/pdf-forms" />
    </>
  );
}
