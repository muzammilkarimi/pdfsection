// Reading and filling AcroForm fields with pdf-lib. Runs in the browser and in Node tests.
//
// Field types are told apart with instanceof, not by method names or constructor names:
// radio groups and dropdowns both have getSelected(), and class names are mangled in
// production builds.
import { PDFTextField, PDFCheckBox, PDFDropdown, PDFOptionList, PDFRadioGroup } from 'pdf-lib';

/** One entry per fillable field. Signatures and push buttons are skipped (they can't be filled here). */
export function readFormFields(pdfDoc) {
  const fields = [];
  let skipped = 0;
  for (const field of pdfDoc.getForm().getFields()) {
    const name = field.getName();
    try {
      if (field instanceof PDFTextField) {
        fields.push({ name, type: 'text', value: field.getText() || '', options: [] });
      } else if (field instanceof PDFCheckBox) {
        fields.push({ name, type: 'checkbox', value: field.isChecked() ? 'true' : 'false', options: [] });
      } else if (field instanceof PDFRadioGroup) {
        fields.push({ name, type: 'radio', value: field.getSelected() || '', options: field.getOptions() });
      } else if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
        fields.push({
          name,
          type: 'dropdown',
          list: field instanceof PDFOptionList,
          value: field.getSelected()?.[0] || '',
          options: field.getOptions(),
        });
      } else {
        skipped++;
      }
    } catch {
      skipped++;
    }
  }
  return { fields, skipped };
}

/** Writes values (keyed by field name) into the form. Returns the names that could not be set. */
export function writeFormFields(pdfDoc, fields, values) {
  const form = pdfDoc.getForm();
  const failed = [];
  for (const fd of fields) {
    const val = values[fd.name];
    try {
      if (fd.type === 'text') {
        form.getTextField(fd.name).setText(val || '');
      } else if (fd.type === 'checkbox') {
        const box = form.getCheckBox(fd.name);
        if (val === 'true') box.check();
        else box.uncheck();
      } else if (fd.type === 'radio') {
        if (val) form.getRadioGroup(fd.name).select(val);
      } else if (fd.type === 'dropdown') {
        if (val) (fd.list ? form.getOptionList(fd.name) : form.getDropdown(fd.name)).select(val);
      }
    } catch {
      failed.push(fd.name);
    }
  }
  return failed;
}
