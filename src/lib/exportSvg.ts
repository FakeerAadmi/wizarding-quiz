'use client';

/**
 * Convert an image URL into an inline base64 data URI so SVG-to-Canvas PNG export
 * preserves embedded raster medallions without dropping them.
 */
async function urlToDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load embedded asset: ${url}`);
  const blob = await res.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to encode embedded image'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Rasterize any standalone inline SVG element to a crisp high-resolution PNG
 * download in the browser (zero external libraries).
 */
export async function downloadSvgAsPng(
  svgEl: SVGSVGElement,
  filename: string,
  widthPx: number,
  heightPx: number
): Promise<void> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(widthPx));
  clone.setAttribute('height', String(heightPx));

  // Inline any external <image> href/xlink:href assets as base64 data URIs
  const images = Array.from(clone.querySelectorAll('image'));
  await Promise.all(
    images.map(async (imgNode) => {
      const href =
        imgNode.getAttribute('href') ||
        imgNode.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (!href || href.startsWith('data:')) return;
      const dataUrl = await urlToDataUrl(href);
      imgNode.setAttribute('href', dataUrl);
      imgNode.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
    })
  );

  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Failed to render SVG artwork'));
      i.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(img, 0, 0, widthPx, heightPx);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!pngBlob) throw new Error('PNG encoding failed');

    const dlUrl = URL.createObjectURL(pngBlob);
    const link = document.createElement('a');
    link.href = dlUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
  } finally {
    URL.revokeObjectURL(url);
  }
}
