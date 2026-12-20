import { Howl } from 'howler';
import { readLocal, writeLocal } from './desktop-profiles';

export function initMusicPlayer(rootElement: Element) {
  const container = rootElement as HTMLElement;
  const tracksData = JSON.parse(container.dataset.tracks || '[]');
  const autoplay = container.dataset.autoplay === 'true';

  const playBtn = container.querySelector('[data-role="play-btn"]') as HTMLButtonElement;
  const pauseBtn = container.querySelector('[data-role="pause-btn"]') as HTMLButtonElement;
  const prevBtn = container.querySelector('[data-role="prev-btn"]') as HTMLButtonElement;
  const nextBtn = container.querySelector('[data-role="next-btn"]') as HTMLButtonElement;
  const loopBtn = container.querySelector('[data-role="loop-btn"]') as HTMLButtonElement;
  const volumeSlider = container.querySelector('[data-role="volume-slider"]') as HTMLInputElement;
  const progressBar = container.querySelector('[data-role="progress-bar"]') as HTMLInputElement;
  const currentTitle = container.querySelector('[data-role="current-title"]') as HTMLElement;
  const currentArtist = container.querySelector('[data-role="current-artist"]') as HTMLElement;
  const currentTime = container.querySelector('[data-role="current-time"]') as HTMLElement;
  const durationTime = container.querySelector('[data-role="duration-time"]') as HTMLElement;
  const playlistItems = container.querySelector('[data-role="playlist-items"]');
  const minimizeBtn = container.querySelector('.minimize-btn') as HTMLButtonElement;
  const musicPlayer = container.querySelector('.music-player') as HTMLElement;

  let currentTrackIndex = 0;
  let sound: Howl | null = null;
  let updateTimer: number;
  let loopMode = 'all'; // 'all', 'one', 'none'
  let isMinimized = false;

  // 加载保存的音量
  const savedVolume = readLocal('bgm_volume');
  const initialVolume = savedVolume ? parseFloat(savedVolume) : 0.5;
  volumeSlider.value = (initialVolume * 100).toString();

  // 格式化时间
  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60) || 0;
    const seconds = Math.floor(secs - minutes * 60) || 0;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // 更新进度
  const updateProgress = () => {
    if (sound && sound.playing()) {
      const seek = sound.seek() || 0;
      const duration = sound.duration();
      const percent = (seek / duration) * 100;
      progressBar.value = percent.toString();
      currentTime.textContent = formatTime(Math.round(seek));
      updateTimer = requestAnimationFrame(updateProgress);
    }
  };

  // 更新播放列表高亮
  const updatePlaylistHighlight = () => {
    if (playlistItems) {
      const items = playlistItems.querySelectorAll('.playlist-item');
      items.forEach((item, index) => {
        if (index === currentTrackIndex) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      });
    }
  };

  // 加载并播放音乐
  const loadTrack = (index: number, shouldPlay: boolean = false) => {
    if (index < 0 || index >= tracksData.length) return;

    currentTrackIndex = index;
    const track = tracksData[index];

    // 停止当前音乐
    if (sound) {
      sound.unload();
    }

    // 更新显示
    currentTitle.textContent = track.title;
    currentArtist.textContent = track.artist || '';
    currentArtist.style.display = track.artist ? 'block' : 'none';
    updatePlaylistHighlight();

    // 创建新音乐
    sound = new Howl({
      src: [track.src],
      html5: true,
      volume: volumeSlider.valueAsNumber / 100,
      onplay: () => {
        playBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        requestAnimationFrame(updateProgress);
      },
      onpause: () => {
        playBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        cancelAnimationFrame(updateTimer);
      },
      onstop: () => {
        playBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        cancelAnimationFrame(updateTimer);
      },
      onload: () => {
        const duration = sound?.duration() || 0;
        durationTime.textContent = formatTime(Math.round(duration));
      },
      onend: () => {
        // 播放结束，根据循环模式决定下一步
        if (loopMode === 'one') {
          sound?.play();
        } else if (loopMode === 'all') {
          const nextIndex = (currentTrackIndex + 1) % tracksData.length;
          loadTrack(nextIndex, true);
        } else {
          // loopMode === 'none'
          if (currentTrackIndex < tracksData.length - 1) {
            loadTrack(currentTrackIndex + 1, true);
          }
        }
      }
    });

    if (shouldPlay) {
      sound.play();
    }
  };

  // 播放按钮
  playBtn.addEventListener('click', () => {
    if (!sound) {
      loadTrack(0, true);
    } else {
      sound.play();
    }
  });

  // 暂停按钮
  pauseBtn.addEventListener('click', () => {
    sound?.pause();
  });

  // 上一曲
  prevBtn.addEventListener('click', () => {
    const prevIndex = currentTrackIndex > 0 ? currentTrackIndex - 1 : tracksData.length - 1;
    loadTrack(prevIndex, sound?.playing() || false);
  });

  // 下一曲
  nextBtn.addEventListener('click', () => {
    const nextIndex = (currentTrackIndex + 1) % tracksData.length;
    loadTrack(nextIndex, sound?.playing() || false);
  });

  // 循环模式
  loopBtn.addEventListener('click', () => {
    if (loopMode === 'all') {
      loopMode = 'one';
      loopBtn.textContent = '🔂';
      loopBtn.title = '单曲循环';
    } else if (loopMode === 'one') {
      loopMode = 'none';
      loopBtn.textContent = '➡️';
      loopBtn.title = '顺序播放';
    } else {
      loopMode = 'all';
      loopBtn.textContent = '🔁';
      loopBtn.title = '列表循环';
    }
  });

  // 音量控制
  volumeSlider.addEventListener('input', (e) => {
    const value = parseInt((e.target as HTMLInputElement).value) / 100;
    if (sound) {
      sound.volume(value);
    }
    writeLocal('bgm_volume', value.toString());
  });

  // 进度条控制
  progressBar.addEventListener('input', (e) => {
    if (sound) {
      const percent = parseInt((e.target as HTMLInputElement).value);
      const duration = sound.duration();
      const seekTo = (percent / 100) * duration;
      sound.seek(seekTo);
    }
  });

  // 播放列表点击
  if (playlistItems) {
    playlistItems.addEventListener('click', (e) => {
      const item = (e.target as HTMLElement).closest('.playlist-item') as HTMLElement;
      if (item) {
        const index = parseInt(item.dataset.index || '0');
        loadTrack(index, true);
      }
    });
  }

  // 最小化/展开
  minimizeBtn.addEventListener('click', () => {
    isMinimized = !isMinimized;
    if (isMinimized) {
      musicPlayer.classList.add('minimized');
      minimizeBtn.textContent = '□';
    } else {
      musicPlayer.classList.remove('minimized');
      minimizeBtn.textContent = '_';
    }
  });

  document.addEventListener('astro:before-swap', () => {
    sound?.unload();
    cancelAnimationFrame(updateTimer);
  }, { once: true });

  // 自动播放
  if (autoplay) {
    loadTrack(0, true);
  } else {
    loadTrack(0, false);
  }
}
