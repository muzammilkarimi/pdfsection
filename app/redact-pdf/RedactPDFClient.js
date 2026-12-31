'use client';

import Link from 'next/link';
import ToolPageLayout from '@/components/ToolPageLayout';

const linkStyle = { color: 'var(--primary)', fontWeight: '600' };
const headingStyle = { fontSize: '18px', fontWeight: '700', color: 'var(--ink)', margin: 0 };

// Redaction is paused. The previous version drew boxes on the page and left the content
// under them in the file. Bring the tool back only once tests prove that content is gone.
export default function RedactPDFClient() {
  return (
    <ToolPageLayout
      title="Redact PDF"
      description="Redact PDF is paused while we rebuild it."
      icon="redact"
      iconColor="var(--tool-security)"
    >
      <div
        style={{
          maxWidth: '640px',
          margin: '0 auto',
          backgroundColor: 'var(--surface-1)',
          border: '1px solid var(--hairline-strong)',
          borderRadius: 'var(--rounded-lg)',
          padding: 'var(--space-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-sm)',
          color: 'var(--ink-muted)',
          fontSize: '15px',
          lineHeight: '1.6',
        }}
      >
        <h2 style={headingStyle}>This tool is paused</h2>
        <p style={{ margin: 0 }}>
          It covered text with a black box but didn&apos;t remove the text underneath. We said the text was
          permanently removed, and that was wrong. We&apos;re sorry.
        </p>
        <h2 style={headingStyle}>If you used it before</h2>
        <p style={{ margin: 0 }}>
          Treat files you redacted here as if the hidden text can still be read. If you shared one, ask the
          person to delete it, and send a safe copy instead.
        </p>
        <h2 style={headingStyle}>If you need to redact a PDF now</h2>
        <p style={{ margin: 0 }}>
          Our guide explains{' '}
          <Link href="/blog/how-to-redact-sensitive-information-in-pdf" style={linkStyle}>
            how to redact a PDF safely
          </Link>{' '}
          and how to check the result.
        </p>
      </div>
    </ToolPageLayout>
  );
}
