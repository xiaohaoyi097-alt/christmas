import test from 'node:test';
import assert from 'node:assert/strict';
import { sealAlbum, parseAlbum, unsealAlbum, loadAlbum } from '../src/storage/Album.js';

const photo = 'data:image/jpeg;base64,/9j/' + 'a'.repeat(1024);
const tree = { photos: [photo], themeId: 'pinkGold' };
test('fresh keys, no photo bytes in the album link, no private fields included', async () => {
  const a = await sealAlbum({...tree, extra: 'private'});
  const b = await sealAlbum(tree);
  assert.notEqual(a.hash, b.hash);
  assert.notEqual(a.id, b.id);
  assert.equal(a.hash.includes(photo), false);
  assert.equal(Buffer.from(a.bytes).includes(photo), false);
  assert.deepEqual(await unsealAlbum(a.bytes, a.hash), {
    photos: [{id:'album-0',url:photo}],themeId:'pinkGold'
  });
  await assert.rejects(unsealAlbum(a.bytes, a.hash.replace(parseAlbum(a.hash).secret, parseAlbum(b.hash).secret)), /解密/);
  a.bytes[13] ^= 1;
  await assert.rejects(unsealAlbum(a.bytes, a.hash), /不匹配/);
});
test('normal URL has no album, partial links and invalid content fail closed', async () => {
  assert.equal(await loadAlbum(''), null);
  await assert.rejects(loadAlbum('#album=xyz'), /不完整/);
  for (const photos of [[],Array(26).fill(photo),['https://example.org/a.png']]) {
    await assert.rejects(sealAlbum({...tree,photos}));
  }
});

test('messages are opt-in and preserved in encrypted links', async () => {
  const message = { greeting: '祝你快乐', blessing: { to: '给你', lines: ['冬日快乐'], sender: '', fireworkText: '' } };
  const { bytes, hash } = await sealAlbum({ ...tree, message });
  assert.deepEqual((await unsealAlbum(bytes, hash)).message, message);
});
