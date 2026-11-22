import { compressForUrl, decompressFromUrl } from './urlCompression';

it('gets back exactly the text it was given, including any language', async () => {
  const text = '{"name":"Größe prüfen → 10 000 €","note":"注文を確認"}';

  expect(await decompressFromUrl(await compressForUrl(text))).toBe(text);
});

it('uses only characters that are safe in a URL', async () => {
  const text = Array.from({ length: 200 }, (_, index) => String.fromCharCode(index + 32)).join('');

  expect(await compressForUrl(text)).toMatch(/^[\w-]+$/);
});

it('makes repetitive text much shorter', async () => {
  const text = JSON.stringify(Array.from({ length: 50 }, () => ({ kind: 'action', x: 0, y: 0 })));

  expect((await compressForUrl(text)).length).toBeLessThan(text.length / 5);
});

it('rejects text that was cut short', async () => {
  const encoded = await compressForUrl('A workflow that is long enough to be cut in half.');

  await expect(decompressFromUrl(encoded.slice(0, encoded.length / 2))).rejects.toThrow();
});
