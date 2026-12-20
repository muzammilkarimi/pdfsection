'use client';

import dynamic from 'next/dynamic';

// Code-split each tool, but keep server rendering on so the H1, steps and FAQ are in the HTML crawlers receive
const TOOLS = {
  compress: dynamic(() => import('@/app/compress-pdf/CompressPDFClient')),
  sign: dynamic(() => import('@/app/sign-pdf/SignPDFClient')),
  'bates-numbering-pdf': dynamic(() => import('@/app/bates-numbering-pdf/BatesNumberingPDFClient')),
  'grayscale-pdf': dynamic(() => import('@/app/grayscale-pdf/GrayscalePDFClient')),
};

export default function HowToClientDispatcher({ toolId }) {
  const Tool = TOOLS[toolId];
  return Tool ? <Tool /> : null;
}
