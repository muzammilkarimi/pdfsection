/**
 * The /how-to guides. Each one needs a question of its own and an answer that is not just the
 * tool page reworded: near-copies were removed in December 2026 (see lib/howToRedirects.mjs).
 *
 * `guide` is the article, in the same markdown-like text as blog posts. Claims were checked against
 * the tool code on 2026-12-20: recheck them when a tool changes.
 */

export const PSEO_PAGES = [
  {
    slug: 'compress-pdf-to-100kb',
    toolId: 'compress',
    title: 'Compress PDF to 100KB or 200KB — Free, No Upload',
    description: 'See the estimated size before you compress, and what to do when a scanned PDF will not go under 100KB or 200KB. Free, and your file stays in your browser.',
    toolTitle: 'Compress PDF to 100KB',
    toolDescription: 'See the estimated size at each level before you compress. Your file stays in your browser.',
    guideHeading: 'Getting a PDF under 100KB or 200KB',
    subtitle: 'For upload forms with a strict size limit.',
    steps: [
      'Open your PDF. The tool estimates the finished size for Light, Balanced and Smallest.',
      'Pick the first level whose estimate is under your limit. For 100KB that is usually Smallest.',
      'Click Compress PDF, then check the final size and read through the pages before you submit.'
    ],
    guide: `
### Will Your PDF Fit in 100KB?

Divide the limit by the number of pages. That is all the space each page gets:

* **1 page:** 100KB for the page. Realistic for most scans.
* **2 to 3 pages:** about 33 to 50KB a page. Often possible with Smallest, with softer text.
* **5 pages:** 20KB a page. Hard for scans, and small print may become unreadable.
* **10 pages or more:** 10KB a page or less. Not realistic for scans, so remove pages or ask for another way to submit.

With a 200KB limit, each page gets twice as much space. PDFs exported from Word or Google Docs are different: they store text as text, so many are small before you compress them.

### If It Is Still Too Big

Try these in order:

1. **Remove pages nobody asked for.** Blank backs and cover sheets use up the limit. Delete them with [Remove Pages](/remove-pages).
2. **Send only the page they need.** [Extract Pages](/extract-pages) saves it as a separate file.
3. **Scan again at a lower setting.** A 150 DPI grayscale scan is far smaller than a 300 DPI color one and is normally still readable. Crop the desk or background out of the photo too.
4. **Export it again.** If you have the original document, saving it as a PDF usually beats scanning a printout.
5. **Split it.** If the form accepts more than one file, use [Split PDF](/split-pdf).

### What You Lose at the Smallest Level

Balanced and Smallest save every page as an image. That makes scans much smaller, but you can no longer select or search the text, and links and form fields stop working. Light keeps all of these, but it saves much less on scans.

Keep your original file, and fill in or sign the form before you compress it.

### Why a Form Rejects a File That Looks Small Enough

Some websites count 1KB as 1,000 bytes and others as 1,024. If your file shows 99KB and is still rejected, aim for 95KB or less. Also check the other rules: many forms limit the file name, the page count or the file type as well.
`,
    faqs: [
      { question: 'Can I type in 100KB as a target size?', answer: 'No. You choose one of three levels, and the tool shows an estimated size for each one before you compress.' },
      { question: 'Why did my PDF not get any smaller?', answer: 'It was probably small already. If compressing would make the file bigger, the tool keeps your original.' },
      { question: 'Can I compress an Aadhaar or other ID scan here?', answer: 'Yes. The file is compressed on your own device and is not uploaded to us. Check that the ID number and photo are still clear before you submit it.' },
      { question: 'Can I compress a password-protected PDF?', answer: 'Not directly. Remove the password with Unlock PDF first, which needs the password if the file asks for one to open.' }
    ]
  },
  {
    slug: 'compress-pdf-to-300kb',
    toolId: 'compress',
    title: 'Compress PDF to 300KB and Keep It Readable — Free',
    description: 'Get a PDF under 300KB without blurring the text. When to use Light, Balanced or Smallest, and how to check the result. Free, in your browser.',
    toolTitle: 'Compress PDF to 300KB',
    toolDescription: 'Compare three sizes and keep the clearest one that fits. Your file stays in your browser.',
    guideHeading: 'Getting to 300KB without ruining the text',
    subtitle: '300KB is enough for a few clear pages if you pick the right level.',
    steps: [
      'Open your PDF and compare the estimated sizes.',
      'Choose the gentlest level that is under 300KB: Light first, then Balanced, then Smallest.',
      'Compress it, zoom in on the smallest print, and download it if you can read it easily.'
    ],
    guide: `
### Which Level Should You Use?

* **A resume, letter or report made on a computer:** start with Light. Text stays sharp and selectable, which matters if software will read your resume.
* **A scan of one to four pages:** try Balanced. At four pages you have about 75KB a page.
* **A longer scan:** try Smallest, and expect softer text. At ten pages you have only 30KB a page.
* **A design with large photos:** try Balanced. Most of the size is in the photos.

If the estimate for Light is already under 300KB, stop there. A smaller file gains you nothing once it fits.

### Why Some Text Goes Blurry

A PDF can store a page as text or as a picture. Light leaves text as text, so it looks the same at any zoom. Balanced and Smallest turn each page into a picture, at about 115 and 92 dots per inch, so fine print gets softer.

This also means text, links and form fields stop being selectable or clickable after Balanced or Smallest. If you need to search the document later, keep the original too.

### Check These Before You Send It

1. Account, ID and reference numbers, especially 3 and 8, or 5 and 6.
2. Stamps, seals and signatures.
3. Footnotes and table columns.
4. Pages with light gray or colored text.

If one of them is hard to read, go up a level and save space by [removing pages](/remove-pages) instead.

### When the File Came From Merging

Merged files are often too big because of one or two heavy scans. Compress those on their own, leave the text pages alone, and then [merge everything](/merge-pdf). You keep clear, selectable text on most pages and still get a smaller file.

Need to go lower? See [how to get a PDF under 100KB or 200KB](/how-to/compress-pdf-to-100kb).
`,
    faqs: [
      { question: 'Does compressing a PDF to 300KB make the text blurry?', answer: 'Light does not change the text. Balanced and Smallest save pages as images, so small print gets softer. Compare the estimates and use the gentlest level that fits.' },
      { question: 'How many pages fit in 300KB?', answer: 'It depends on the content. A text document exported from Word can have many pages. For scans, about one to four pages is comfortable.' },
      { question: 'Will my resume still be readable by job application software?', answer: 'Use Light, because it keeps the text as text. Balanced and Smallest turn pages into images, which that software may not be able to read.' }
    ]
  },
  {
    slug: 'convert-color-pdf-to-black-and-white',
    toolId: 'grayscale-pdf',
    title: 'Convert PDF to Black and White — Free, No Upload',
    description: 'Turn a color PDF into black and white (grayscale) in your browser. See how each color will look in gray, and when to use your printer setting instead.',
    toolTitle: 'Convert PDF to Black and White',
    toolDescription: 'Turn every color page into shades of gray. Your file stays in your browser.',
    guideHeading: 'Converting a color PDF to black and white',
    subtitle: 'What changes, what does not, and when you do not need to convert at all.',
    steps: [
      'Open your color PDF.',
      'Click the convert button. Every page is turned into shades of gray.',
      'Download the new PDF and check charts, highlights and pale text. Your original is not changed.'
    ],
    guide: `
### Do You Need to Convert It?

* **You are only printing it:** you may not need to. Most print windows have a Black and White or Grayscale option, and it keeps your file as it is.
* **You are sending it to a print shop:** convert it, so there is less chance of being charged for color pages.
* **A website or court asks for a black and white PDF:** convert it, because the printer setting does not change the file.
* **You want to check a design:** convert a copy to see if it still works for people who print in gray.

### Grayscale or Pure Black and White?

This tool makes a grayscale PDF: black, white and the grays between them. That keeps photos and charts recognizable. Pure black and white has only two values, like a fax, and some filing systems ask for it by names such as "bitonal" or "1-bit". This tool does not make that kind of file.

### How Colors Look in Gray

Brightness matters, not the color itself. As a rough guide, where 0% is black and 100% is white:

* **Bright yellow:** 89%. Yellow text almost disappears on a white page, while highlighter marks turn very pale.
* **Bright green:** 59%. A medium gray.
* **Bright red:** 30%. A dark gray.
* **Bright blue:** 11%. Nearly black.

Two different colors can end up as the same gray. If a chart depends on color, add labels or patterns in the original before you convert it.

### What Else Changes

Each page is saved as an image. The page size stays the same, but you can no longer select text, click links or fill in form fields. So:

1. Fill in the form or [sign the document](/sign-pdf) before you convert.
2. Keep the color original if you may need to search or edit it.
3. If you need selectable text afterwards, run the result through [OCR PDF](/ocr-pdf).

The file does not always get smaller. Color scans often shrink, but a text document can grow because its text becomes images. If it is too big, try [Compress PDF](/compress-pdf).
`,
    faqs: [
      { question: 'Can I convert only some pages?', answer: 'The tool converts every page. To keep some in color, extract the pages you want to change, convert them, and merge them back with the rest.' },
      { question: 'Can I change it back to color?', answer: 'No. The color information is gone from the new file. Your original is not changed, so keep it.' },
      { question: 'Does black and white save ink?', answer: 'It avoids using color on pages your printer handles as black only. Some printers still mix color ink to make gray, so choose black ink only in the print settings if you have that option.' },
      { question: 'Is my PDF uploaded?', answer: 'No. The pages are converted in your browser, on your own device.' }
    ]
  },
  {
    slug: 'add-bates-numbers-to-court-documents',
    toolId: 'bates-numbering-pdf',
    title: 'How to Add Bates Numbers to a PDF for Court — Free',
    description: 'Add Bates numbers to court and discovery documents for free. How to choose a prefix, continue numbers across several files, and avoid mistakes.',
    toolTitle: 'Add Bates Numbers to Court Documents',
    toolDescription: 'Set a prefix, a starting number and a corner. Every page gets the next number, in your browser.',
    guideHeading: 'Bates numbering a document set',
    subtitle: 'How to plan the numbers so every page can be cited once and only once.',
    steps: [
      'Open the finished PDF, with its pages already in their final order.',
      'Set the prefix, the starting number, the number of digits and the corner for the stamp.',
      'Apply the numbers, download the PDF and note the last number you used.'
    ],
    guide: `
### What a Bates Number Looks Like

A Bates number is a label that identifies one page in a whole set of documents, such as \`SMITH-000123\`. It has two parts:

* **Prefix:** who produced the page, such as a party or company name. Keep it short and use it for the whole case.
* **Number:** goes up by one on every page, with zeros in front so files sort correctly. Six digits cover 999,999 pages.

Page numbers start again in each document. Bates numbers do not, so "SMITH-000123" can only mean one page.

### Get the File Ready First

Once numbers have been shared with the other side, changing them causes confusion. Before you stamp:

1. Put the pages in order and delete duplicates with [Organize PDF](/organize-pdf).
2. [Redact](/blog/how-to-redact-sensitive-information-in-pdf) anything private or privileged.
3. Turn sideways pages the right way up with [Rotate PDF](/rotate-pdf), and check where the stamp lands on them.
4. Choose a corner that is empty on most pages. The stamp is printed over whatever is already there.

### Numbering Several Files in a Row

The tool numbers one PDF at a time, so you have two choices:

* **Keep separate files:** start each file at the number after the last one. If the first file ends at 000048, start the next one at 49.
* **Make one set:** [merge the files](/merge-pdf) first, then number the result once.

Keep a simple log as you go. For example:

* **Contract.pdf:** SMITH-000001 to SMITH-000048
* **Emails.pdf:** SMITH-000049 to SMITH-000210
* **Invoices.pdf:** SMITH-000211 to SMITH-000260

### Common Mistakes

* **Numbering the only copy.** Keep a clean original. The stamp becomes part of the page, and the tool cannot remove it later.
* **Skipping the log.** Gaps and overlaps are hard to find after the files are sent.
* **Changing the prefix halfway.** Decide on it before the first file.
* **Assuming every court wants the same format.** Rules differ, so check the local rules or the order in your case.
`,
    faqs: [
      { question: 'Do courts require Bates numbers?', answer: 'It depends on the court and the case. They are common in discovery because everyone can point to the same page. Check the local rules or any order in your case.' },
      { question: 'How do I continue numbering from another PDF?', answer: 'Enter the next number as the starting number. If the last file ended at 000048, start the next one at 49.' },
      { question: 'Where do Bates numbers go on the page?', answer: 'The bottom right corner is common. You can also choose bottom left, top right or top left.' },
      { question: 'Are my case files uploaded?', answer: 'No. The numbers are added in your browser, and the document stays on your device.' }
    ]
  },
  {
    slug: 'sign-contract-pdf-online-free',
    toolId: 'sign',
    title: 'How to Sign a PDF Contract Online — Free, No Account',
    description: 'Sign a PDF contract for free by drawing, typing or uploading your signature. What to check first, how two people sign, and when you need more.',
    toolTitle: 'Sign a PDF Contract Online',
    toolDescription: 'Add your signature, initials, the date and text. No account, and your contract stays in your browser.',
    guideHeading: 'Signing a contract you received as a PDF',
    subtitle: 'From the first read to the final copy both sides keep.',
    steps: [
      'Open the contract and choose Signature. Draw it, type your name or upload a photo of it.',
      'Drag it onto the signature line and resize it. Add initials, the date or text where needed.',
      'Save the signed PDF, open it once to check every page, and send it back.'
    ],
    guide: `
### Before You Sign

1. Check the names, amounts, dates and length of the contract.
2. Look for blank spaces. Fill them in or cross them out, so nothing can be added later.
3. Make sure every attachment it mentions is there.
4. If this is a new version, [compare it with the last one](/compare-pdf) to see what changed.

### When Two People Need to Sign

There is no signing request to send from this tool. Pass the file along instead:

1. The first person signs, saves and emails the PDF.
2. The second person opens that signed copy, adds their signature and sends it back.
3. Both keep the copy with both signatures, plus the emails. The emails help show who agreed and when.

### Is a Drawn or Typed Signature Valid?

Often, but it depends on where you are and what you are signing:

* **United States:** the ESIGN Act says a contract cannot be refused only because it was signed electronically. Some documents, such as wills, are excluded.
* **European Union:** the eIDAS rules say an electronic signature cannot be rejected just for being electronic. Only a "qualified" signature is automatically treated like a handwritten one.
* **India:** contracts can be made electronically, but the signature types specifically recognized by the IT Act are Aadhaar eSign and digital signature certificates. A drawn signature may be harder to prove.

This is general information, not legal advice. For property, wills, loans or high-value contracts, ask a lawyer what is needed.

### When This Tool Is Not Enough

This tool places a picture of your signature on the page. It does not check anyone's identity, keep a record of who signed, or lock the file. Use a dedicated e-signature service if the other side asks for:

* a digital certificate, such as a DSC
* Aadhaar eSign
* an audit trail showing who signed and when

For everyday papers like freelance agreements, quotes and permission forms, a placed signature is often all the other side wants. To limit who can open the signed copy, add a password with [Protect PDF](/protect-pdf).
`,
    faqs: [
      { question: 'Can I sign a contract on my phone?', answer: 'Yes. Open the PDF in your phone browser, draw your signature with your finger and drag it into place.' },
      { question: 'Is my signature saved?', answer: 'Only in your own browser, and only if you leave the option to remember it ticked. Untick it on a shared computer.' },
      { question: 'Is this the same as a digital signature?', answer: 'No. A digital signature uses a certificate to show who signed and whether the file changed. This tool adds an image of your signature.' },
      { question: 'Can someone change the contract after I sign?', answer: 'Yes, as with most PDFs signed this way. Keep your own signed copy and the email you sent it with, so you can show what you agreed to.' }
    ]
  }
];
