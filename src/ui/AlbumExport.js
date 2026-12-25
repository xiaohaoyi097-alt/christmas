import { siteRoot, sealAlbum, loadAlbum, parseAlbum } from '../storage/Album.js';

const lastAlbum = 'christmas.lastAlbum.v1';

export function setupAlbumExport(experience, getMessage) {
  const byId = id => document.getElementById(id);
  const panel = byId('album-panel');
  const create = byId('album-create');
  const check = byId('album-check');
  const copy = byId('album-copy');
  const url = byId('album-link');
  const status = byId('album-status');
  let hash;
  let downloadUrl;
  function show(value) {
    const { id } = parseAlbum(value);
    hash = value;
    const address = new URL(siteRoot);
    address.search = '';
    address.hash = value;
    url.value = address.href;
    byId('album-file').textContent = id + '.bin';
    panel.hidden = false;
    status.textContent = '这是上次生成的链接。照片有变化时请重新生成。';
  }
  try {
    const previous = localStorage.getItem(lastAlbum);
    if (previous && parseAlbum(previous)) show(previous);
  } catch { /* Private browsing may disable storage. */ }

  create.onclick = async () => {
    create.disabled = true;
    const message = byId('photo-modal-status');
    message.classList.remove('hidden');
    message.textContent = '正在本机加密照片…';
    try {
      const { bytes, id, hash: next } = await sealAlbum({
        photos: experience.photoWall.items.map(item => item.dataUrl),
        themeId: experience.themeId,
        message: byId('album-message').checked ? getMessage() : undefined,
      });
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = URL.createObjectURL(new Blob([bytes], {type: 'application/octet-stream'}));
      const save = byId('album-save');
      save.href = downloadUrl;
      save.download = id + '.bin';
      save.hidden = false;
      show(next);
      message.classList.add('hidden');
      message.textContent = '';
      status.textContent = '已生成加密包，请保存链接并上传文件。';
      try { localStorage.setItem(lastAlbum, next); }
      catch { status.textContent = '当前浏览器不能保存链接，请先复制并妥善保存。'; }
      save.click();
      panel.scrollIntoView({ block: 'nearest' });
    } catch (error) {
      message.textContent = error.message;
    } finally {
      create.disabled = false;
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url.value);
      status.textContent = '链接已复制。请确认发布成功后再发送给对方。';
    } catch {
      url.focus();
      url.select();
      status.textContent = '请手动复制选中的完整链接。';
    }
  };
  check.onclick = async () => {
    const current = hash;
    check.disabled = true;
    status.textContent = '正在检查相册能否打开…';
    try {
      const album = await loadAlbum(current, siteRoot);
      if (hash === current) status.textContent = '发布成功，已验证 ' + album.photos.length + ' 张照片。可以分享专属链接了。';
    } catch (error) {
      if (hash === current) status.textContent = error.message;
    } finally {
      check.disabled = false;
    }
  };
}
