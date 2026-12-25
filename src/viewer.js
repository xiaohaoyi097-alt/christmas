import './style.css';
import { Experience } from './scene/Experience.js';
import { Opening } from './ui/Opening.js';
import { loadAlbum } from './storage/Album.js';

const byId = id => document.getElementById(id);
const overlay = byId('webgl-error');
const greeting = byId('greeting');

function notice(title, text) {
  byId('webgl-error-title').textContent = title;
  byId('webgl-error-text').textContent = text;
  overlay.classList.remove('hidden');
}

async function startViewer() {
  if (location.hash.startsWith('#album=')) notice('正在打开专属圣诞树', '正在加载并解密照片…');
  const album = await loadAlbum(location.hash);
  overlay.classList.add('hidden');
  let opening;
  const syncMode = () => {
    if (!opening) return;
    const away = experience.mode !== 'TREE';
    greeting.classList.toggle('greeting-hidden', away || experience.photoFireworks.hasPhotos);
    if (away && opening.openingPlaying) opening.cancelIntroPoetry();
  };
  const experience = new Experience(byId('scene'), {
    onError: text => notice('无法启动 3D 星河场景', text),
    onIntroReveal: () => document.body.classList.remove('intro-pending'),
    onIntroComplete: () => opening.playIntroPoetry(),
    onFocusChange: syncMode,
    onPhotoFireworksChange: syncMode,
    playFireworksWithoutPhotos: complete => opening.playFireworksWithoutPhotos(complete),
  });
  opening = new Opening({ experience });
  if (album) {
    experience.setTheme(album.themeId);
    if (album.message) {
      opening.blessing = album.message.blessing;
      opening.savedGreeting = album.message.greeting;
    }
    for (const photo of album.photos) experience.photoWall.addPhoto({ id: photo.id, dataUrl: photo.url });
  }
  const theme = experience.targetTheme;
  const root = document.documentElement.style;
  root.setProperty('--greeting-color', theme.textColor);
  root.setProperty('--greeting-shadow', theme.textShadow);
  greeting.textContent = opening.savedGreeting;
  opening._preloadBlessingFonts();

  // Only viewing interactions are available in this entry point.
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === 'Escape') {
      if (experience.mode === 'FOCUS') experience.exitFocus();
      else if (experience.photoFireworks.playing) experience.photoFireworks.stop();
    } else if (e.key.toLowerCase() === 'x' && !experience.photoFireworks.playing) {
      experience.setMode(experience.mode === 'TREE' ? 'SCATTER' : 'TREE');
    } else return;
    syncMode();
  });
}

window.addEventListener('hashchange', () => location.reload());
startViewer().catch(error => {
  notice('无法打开圣诞树', error.message);
  if (location.hash.startsWith('#album=')) {
    const link = document.createElement('a');
    link.className = 'tool-btn';
    link.href = './';
    link.textContent = '打开普通版';
    byId('share-fallback').replaceChildren(link);
    byId('share-fallback').classList.remove('hidden');
  }
});
