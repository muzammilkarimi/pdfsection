// Fill PDF Form: every field type is read as the right kind and its value survives a save.
// Radio groups used to be read as dropdowns, so their answers were silently dropped.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { readFormFields, writeFormFields } from '@/lib/pdfForms';

async function makeForm() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([600, 800]);
  const form = doc.getForm();
  form.createTextField('full_name').addToPage(page, { x: 50, y: 700, width: 200, height: 20 });
  form.createCheckBox('agree').addToPage(page, { x: 50, y: 650, width: 15, height: 15 });
  const city = form.createDropdown('city');
  city.addOptions(['Delhi', 'Mumbai', 'Patna']);
  city.addToPage(page, { x: 50, y: 600, width: 200, height: 20 });
  const subjects = form.createOptionList('subject');
  subjects.addOptions(['Maths', 'Physics']);
  subjects.addToPage(page, { x: 50, y: 520, width: 200, height: 50 });
  const gender = form.createRadioGroup('gender');
  gender.addOptionToPage('Female', page, { x: 50, y: 480, width: 15, height: 15 });
  gender.addOptionToPage('Male', page, { x: 100, y: 480, width: 15, height: 15 });
  form.createButton('reset').addToPage('Reset', page, { x: 50, y: 400, width: 80, height: 20 });
  return PDFDocument.load(await doc.save());
}

test('reads each field as its own type and skips buttons', async () => {
  const { fields, skipped } = readFormFields(await makeForm());
  const types = Object.fromEntries(fields.map((f) => [f.name, f.type]));
  assert.deepEqual(types, { full_name: 'text', agree: 'checkbox', city: 'dropdown', subject: 'dropdown', gender: 'radio' });
  assert.deepEqual(fields.find((f) => f.name === 'gender').options, ['Female', 'Male']);
  assert.equal(skipped, 1);
});

test('filled values, including radio and list box, survive saving', async () => {
  const doc = await makeForm();
  const { fields } = readFormFields(doc);
  const failed = writeFormFields(doc, fields, {
    full_name: 'Asha Kumari',
    agree: 'true',
    city: 'Patna',
    subject: 'Physics',
    gender: 'Female',
  });
  assert.deepEqual(failed, []);

  const reopened = await PDFDocument.load(await doc.save());
  const values = Object.fromEntries(readFormFields(reopened).fields.map((f) => [f.name, f.value]));
  assert.deepEqual(values, { full_name: 'Asha Kumari', agree: 'true', city: 'Patna', subject: 'Physics', gender: 'Female' });
});

test('an unknown option is reported instead of silently ignored', async () => {
  const doc = await makeForm();
  const { fields } = readFormFields(doc);
  const failed = writeFormFields(doc, fields, { gender: 'Other' });
  assert.deepEqual(failed, ['gender']);
});
