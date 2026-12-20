import styles from '../styles/time-machine.css?inline';

export function setupTimeMachine(root: HTMLElement) {
  const screen = root.querySelector<HTMLDialogElement>('[data-time-machine]')!;
  const style = document.createElement('style');
  style.textContent = styles;
  screen.prepend(style);
  const quick = screen.querySelector<HTMLDialogElement>('.tn-quick')!;
  const sky = screen.querySelector('canvas')!;
  const finder = screen.querySelector<HTMLElement>('.tn-finder')!;
  const years = Array.from(screen.querySelectorAll<HTMLButtonElement>('[data-year]'));
  const groups = Array.from(screen.querySelectorAll<HTMLElement>('.tn-filepick'));
  const files = groups.map((group) => Array.from(group.querySelectorAll('button')));
  const shifts = screen.querySelectorAll<HTMLButtonElement>('[data-shift]');
  const modes = screen.querySelectorAll<HTMLButtonElement>('[data-mode]');
  let current = years.findIndex((button) => button.dataset.year === '2003');
  let selected = 0;

  // Only the front window is interactive. The receding title bars are decorative.
  const stack = screen.querySelector('.tn-back')!;
  for (let depth = 9; depth > 0; depth--) {
    const back = document.createElement('div');
    const scale = 0.72 ** depth;
    back.style.transform = `translateY(${-34 * (1 - scale)}%) scale(${scale})`;
    back.style.opacity = String(1 - depth * 0.06);
    back.style.filter = `brightness(${Math.max(0.14, 1 - depth * 0.17)})`;
    back.innerHTML =
      '<div class="tn-caption"><i class="tn-lights"></i><i class="tn-folder"></i><span></span></div>';
    if (depth < 3) {
      const tools = document.createElement('div');
      tools.className = 'tn-shadowbar';
      tools.innerHTML = '<i>◀　▶</i><i>▦　☰</i><i>◉</i>';
      back.append(tools);
    }
    stack.append(back);
  }

  function pick(index: number) {
    const entries = files[current];
    selected = (index + entries.length) % entries.length;
    entries.forEach((file, i) => file.setAttribute('aria-pressed', String(i === selected)));
    const file = entries[selected];
    quick.style.setProperty('--obj', file.style.getPropertyValue('--obj'));
    quick.querySelector('h2')!.textContent = file.textContent;
    quick.querySelector('p')!.textContent = file.dataset.description!;
    screen.querySelector('.tn-desc p')!.textContent = file.dataset.description!;
    screen.querySelectorAll<HTMLAnchorElement>('[data-read]').forEach((link) => (link.href = file.dataset.url!));
  }

  function jump(index: number, animate = true) {
    if (!years[index] || (animate && current === index)) return;
    const previous = current;
    current = index;
    const { year, title } = years[current].dataset;
    screen.querySelector('#tnFolderName')!.textContent = title!;
    screen.querySelector('#tnEra')!.textContent = `${year} 年 · ${title}`;
    screen.querySelector('.tn-footline')!.textContent = files[current].length + ' 个项目';
    stack.querySelectorAll('span').forEach((label, i) => {
      label.textContent = years[(current + i + 1) % years.length].dataset.title!;
    });
    shifts.forEach((button) => (button.disabled = !years[current + Number(button.dataset.shift)]));
    years.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    groups.forEach((group, i) => (group.hidden = i !== current));
    pick(animate || previous !== current ? 0 : selected);
    if (
      animate &&
      !root.classList.contains('motion-off') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const transform = current < previous ? 'translateY(-13%) scale(.74)' : 'translateY(6%) scale(1.16)';
      finder.animate(
        [
          { opacity: 0.48, transform },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 370, easing: 'cubic-bezier(.14,.66,.29,1)' },
      );
    }
  }

  years.forEach((button, i) => button.addEventListener('click', () => jump(i)));
  shifts.forEach(button => button.addEventListener('click', () => jump(current + Number(button.dataset.shift))));
  modes.forEach(button => button.addEventListener('click', () => {
    modes.forEach(mode => mode.setAttribute('aria-pressed', String(button === mode)));
    finder.classList.toggle('tn-list', button.dataset.mode === 'list');
  }));
  for (const entries of files) {
    entries.forEach((file, i) => file.addEventListener('click', () => {
      if (i === selected) quick.showModal();
      else pick(i);
    }));
  }
  screen.querySelectorAll('[data-look]').forEach(button => button.addEventListener('click', () => quick.showModal()));
  screen.querySelectorAll('[data-time-close]').forEach(button => button.addEventListener('click', () => screen.close()));
  quick.querySelector('#tnDismiss')!.addEventListener('click', () => quick.close());
  quick.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(button =>
    button.addEventListener('click', () => pick(selected + Number(button.dataset.step))));
  screen.addEventListener('keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
    const onFile = (event.target as Element).closest('.tn-filepick');
    if (!quick.open && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      jump(current + (event.key === 'ArrowUp' ? -1 : 1));
      if (onFile) files[current][selected].focus();
      else if ((event.target as Element).matches('[data-year]')) years[current].focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      pick(selected + (event.key === 'ArrowLeft' ? -1 : 1));
      if (onFile) files[current][selected].focus();
    } else if (event.key === ' ' && onFile) {
      pick(files[current].indexOf(event.target as HTMLButtonElement));
      quick.showModal();
    } else return;
    event.preventDefault();
  });

  // The Astro reader swaps the page inside Safari while keeping this desktop alive.
  function close() {
    quick.close();
    screen.close();
  }
  document.addEventListener('astro:before-swap', close);
  new MutationObserver(() => {
    if (root.dataset.desktopSkin !== 'osx') close();
  }).observe(root, { attributes: true, attributeFilter: ['data-desktop-skin'] });

  const resize = new ResizeObserver(() => paintStars(sky));
  screen.addEventListener('close', () => {
    if (screen.open) return;
    resize.disconnect();
    sky.width = sky.height = 0;
  });
  return (year?: string | null) => {
    const index = years.findIndex((button) => button.dataset.year === year);
    jump(index < 0 ? current : index, false);
    screen.showModal();
    files[current][selected].focus({ preventScroll: true });
    resize.observe(sky);
  };
}

function paintStars(sky: HTMLCanvasElement) {
  const ratio = Math.min(2, 2400 / Math.max(sky.clientWidth, sky.clientHeight));
  const w = (sky.width = Math.round(sky.clientWidth * ratio));
  const h = (sky.height = Math.round(sky.clientHeight * ratio));
  const ctx = sky.getContext('2d');
  if (!w || !h || !ctx) return;
  // Use a repeatable sky so changing year doesn't move the stars.
  let seed = 20071026;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let j = 0; j < 5500; j++) {
    const a = rand() * 6.28,
      d = Math.pow(rand(), 1.6),
      x = w * (0.47 + 0.49 * d * Math.cos(a)),
      y = h * (0.17 + 0.53 * d * Math.sin(a));
    ctx.fillStyle = 'rgba(164,221,222,' + rand() * 0.12 + ')';
    ctx.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 2);
  }
  for (let j = 0; j < Math.min(2600, (w * h) / 395); j++) {
    const x = rand() * w,
      y = rand() * h,
      r = 0.34 + Math.pow(rand(), 8) * 2;
    ctx.globalAlpha = 0.17 + rand() * 0.77;
    ctx.fillStyle = j % 4 === 1 ? '#bcd9ff' : '#fff9e9';
    if (r > 2) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#b7dfff';
    }
    ctx.beginPath();
    ctx.arc(x, y, r * 0.7, 0, 6.29);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  const mist = document.createElement('canvas');
  mist.width = w;
  mist.height = h;
  const gas = mist.getContext('2d');
  if (!gas) return;
  gas.globalAlpha = 0.055;
  for (let i = 0; i < 240; i++) {
    const d = rand() * w * 0.233,
      a = d * 0.023 + Math.PI * (i % 2) + rand() * 0.9;
    gas.fillStyle = i % 3 === 0 ? '#ffffcd' : '#86dfed';
    gas.beginPath();
    gas.arc(w * 0.47 + d * Math.cos(a), h * 0.17 + 0.58 * d * Math.sin(a), 4 + rand() * 11, 0, 6.29);
    gas.fill();
  }
  ctx.globalAlpha = 1;
  ctx.filter = 'blur(6px)';
  ctx.drawImage(mist, 0, 0);
}
