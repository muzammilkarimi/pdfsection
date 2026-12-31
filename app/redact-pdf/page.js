import { buildToolMetadata } from '@/lib/seoUtils';
import RedactPDFClient from './RedactPDFClient';

// Paused tool: keep it out of search results until it removes the content under each box.
export const metadata = {
  ...buildToolMetadata({
    title: 'Redact PDF — Paused',
    description: 'Redact PDF is paused while we rebuild it. If you used it before, check the files you shared.',
    route: '/redact-pdf',
  }),
  robots: { index: false, follow: true },
};

export default function RedactPDFPage() {
  return <RedactPDFClient />;
}
