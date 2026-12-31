import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyScanFilter } from '@/lib/scanFilter';

// A page lit from the left: paper fades from bright to dark, with a darker text stroke in each half.
function shadedPage(width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  const isText = (x, y) => y > 45 && y < 55 && ((x > 20 && x < 24) || (x > 170 && x < 174));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const paper = 230 - (150 * x) / width;
      const v = isText(x, y) ? paper * 0.4 : paper;
      data.set([v, v, v, 255], (y * width + x) * 4);
    }
  }
  return data;
}

const at = (data, width, x, y) => data[(y * width + x) * 4];

test('document style keeps shadowed paper white and text black', () => {
  const data = shadedPage(200, 100);
  assert.ok(at(data, 200, 190, 20) < 120, 'the shadow is darker than the old fixed limit');
  applyScanFilter(data, 200, 100, 'bw');
  assert.equal(at(data, 200, 5, 20), 255);
  assert.equal(at(data, 200, 190, 20), 255);
  assert.equal(at(data, 200, 22, 50), 0);
  assert.equal(at(data, 200, 172, 50), 0);
});

test('grey style removes colour and leaves transparency alone', () => {
  const data = new Uint8ClampedArray([200, 100, 50, 128]);
  applyScanFilter(data, 1, 1, 'grayscale');
  assert.equal(data[0], data[1]);
  assert.equal(data[1], data[2]);
  assert.equal(data[3], 128);
});

test('colour style changes nothing', () => {
  const data = new Uint8ClampedArray([200, 100, 50, 255]);
  applyScanFilter(data, 1, 1, 'color');
  assert.deepEqual([...data], [200, 100, 50, 255]);
});
