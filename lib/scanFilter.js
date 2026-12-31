/**
 * Scan styles applied to RGBA pixel data (the `data` of a canvas ImageData), in place.
 */

const luma = (data, i) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

function toGrey(data) {
  for (let i = 0; i < data.length; i += 4) {
    const v = luma(data, i);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  }
}

// Each pixel is compared with the average of the area around it rather than with one fixed
// value, so a shadow across the paper stays white and pale text still comes out black.
function toDocument(data, width, height) {
  const stride = width + 1;
  const sums = new Float64Array(stride * (height + 1));
  for (let y = 0; y < height; y++) {
    let row = 0;
    for (let x = 0; x < width; x++) {
      row += luma(data, (y * width + x) * 4);
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
    }
  }

  const radius = Math.max(8, Math.round(Math.max(width, height) / 40));
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - radius);
    const bottom = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const left = Math.max(0, x - radius);
      const right = Math.min(width, x + radius + 1);
      const total =
        sums[bottom * stride + right] - sums[top * stride + right] - sums[bottom * stride + left] + sums[top * stride + left];
      const mean = total / ((bottom - top) * (right - left));
      const i = (y * width + x) * 4;
      const v = luma(data, i) < mean * 0.85 ? 0 : 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    }
  }
}

/** @param {'color' | 'grayscale' | 'bw'} mode */
export function applyScanFilter(data, width, height, mode) {
  if (mode === 'grayscale') toGrey(data);
  else if (mode === 'bw') toDocument(data, width, height);
}
