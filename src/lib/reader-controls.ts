// The desktop survives page navigation. Bind actions only to the newly inserted page.
export function initReaderControls(viewport: HTMLElement) {
  initDirectory(viewport);
  initReadingOptions(viewport);
  initVideos(viewport);
  initTags(viewport);
  const players = viewport.querySelectorAll('[data-music-player-root]');
  if (players.length) {
    void import('./music-player').then(({ initMusicPlayer }) => {
      players.forEach(player => { if (player.isConnected) initMusicPlayer(player); });
    });
  }
}

function initDirectory(viewport: HTMLElement) {
  const directory = viewport.querySelector<HTMLDetailsElement>('.directory details');
  if (!directory) return;
  const reader = directory.closest('.reader')!;
  let compact = reader.clientWidth <= 760 && reader.clientWidth > 0;
  directory.open = !compact;
  const observer = new ResizeObserver(([{contentRect}]) => {
    if (!contentRect.width || compact === (contentRect.width <= 760)) return;
    compact = !compact;
    directory.open = !compact;
  });
  observer.observe(reader);
  document.addEventListener('astro:before-swap', () => observer.disconnect(), { once: true });
}

function initReadingOptions(viewport: HTMLElement) {
  const controls = viewport.querySelector('[data-reading-options]');
  if (!controls) return;
  const reader = controls.closest<HTMLElement>('.reader')!;
  const root = document.documentElement;
  const select = controls.querySelector('select')!;
  const crt = controls.querySelector('input')!;
  try { select.value = localStorage.getItem('theme') || 'auto'; } catch {}
  const applyPaper = () => {
    reader.dataset.paper = select.value === 'original' ? reader.dataset.articleTheme || 'retro-web' : select.value;
  };
  applyPaper();
  crt.checked = root.dataset.crt === 'on';
  select.addEventListener('change', () => {
    applyPaper();
    try { localStorage.setItem('theme', select.value); } catch {}
    window.dispatchEvent(new CustomEvent('site-theme-change', { detail: { theme: select.value } }));
  });
  crt.addEventListener('change', () => {
    root.dataset.crt = crt.checked ? 'on' : 'off';
    try { localStorage.setItem('crt_enabled', String(crt.checked)); } catch {}
  });
}

function initVideos(viewport: HTMLElement) {
  viewport.querySelectorAll<HTMLButtonElement>('[data-video-src]').forEach(button => {
    const player = button.nextElementSibling as HTMLElement;
    button.addEventListener('click', () => {
      if (player.hidden) {
        const iframe = document.createElement('iframe');
        iframe.title = button.lastElementChild!.textContent!;
        iframe.allowFullscreen = true;
        iframe.allow = 'autoplay; picture-in-picture';
        iframe.src = button.dataset.videoSrc!;
        player.replaceChildren(iframe);
      } else {
        player.replaceChildren();
      }
      player.hidden = !player.hidden;
      button.setAttribute('aria-expanded', String(!player.hidden));
      button.querySelector('strong')!.textContent = player.hidden ? '播放视频' : '关闭视频';
    });
  });
}

function initTags(viewport: HTMLElement) {
  viewport.querySelectorAll('[data-tags]').forEach(root => {
    const field = root.querySelector('input')!;
    const items = root.querySelectorAll<HTMLElement>('[data-tag]');
    const filter = () => {
      const term = field.value.trim().toLowerCase();
      items.forEach(item => item.hidden = !item.dataset.tag!.includes(term));
      root.querySelector('p')!.hidden = !!root.querySelector('li:not([hidden])');
    };
    field.addEventListener('input', filter);
    filter();
  });
}
