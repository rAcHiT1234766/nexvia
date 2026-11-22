// Squeezes text into URL-safe characters, so data such as a workflow can travel in a link.

const transformed = (input: BlobPart, transform: CompressionStream | DecompressionStream) =>
  new Response(new Blob([input]).stream().pipeThrough(transform));

export async function compressForUrl(text: string): Promise<string> {
  const bytes = new Uint8Array(
    await transformed(text, new CompressionStream('deflate-raw')).arrayBuffer(),
  );
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  // base64url: the URL-safe alphabet, without padding.
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

// Rejects if the text was cut short or changed on the way.
export async function decompressFromUrl(encoded: string): Promise<string> {
  const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return transformed(bytes, new DecompressionStream('deflate-raw')).text();
}
