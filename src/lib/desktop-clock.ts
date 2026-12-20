export function setupClock(root: HTMLElement) {
  const time = root.querySelector<HTMLTimeElement>('[data-time]')!;
  const menu = root.querySelector<HTMLTimeElement>('[data-mac-time]')!;
  const clock = root.querySelector<HTMLElement>('[data-clock-label]')!;
  const hands = ['hour','minute','second'].map(hand => root.querySelector<HTMLElement>('[data-'+hand+'-hand]')!);
  const format = new Intl.DateTimeFormat('zh-CN', {hour:'2-digit',minute:'2-digit',hour12:false});
  let lastMinute = '';
  let lastDate = '';

  function update() {
    const now = new Date();
    if (clock.offsetWidth) {
      const angles = [(now.getHours()%12)*30 + now.getMinutes()/2, now.getMinutes()*6 + now.getSeconds()/10, now.getSeconds()*6];
      hands.forEach((hand,i) => hand.style.transform = 'translateX(-50%) rotate('+angles[i]+'deg)');
    }
    const minute = format.format(now);
    const date = now.toDateString();
    if (minute === lastMinute && date === lastDate) return;
    lastMinute = minute;
    time.textContent = minute;
    time.dateTime = menu.dateTime = now.toISOString();
    menu.textContent = now.toLocaleDateString('zh-CN', {weekday:'short'}) + ' ' + minute;
    clock.setAttribute('aria-label','当前时间 ' + minute);
    if (date === lastDate) return;
    lastDate = date;
    time.title = now.toLocaleDateString('zh-CN', {dateStyle:'full'});
    root.querySelector('[data-dock-month]')!.textContent = now.getMonth()+1 + '月';
    root.querySelector('[data-dock-day]')!.textContent = String(now.getDate());
  }
  update();
  window.setInterval(update, 1000);
}

export function setupHeadlines(root: HTMLElement) {
  const posts = [...root.querySelectorAll<HTMLElement>('[data-headline]')];
  const groups = Math.max(1,Math.ceil(posts.length/4));
  let group = 0;
  root.querySelectorAll<HTMLElement>('[data-feed-step]').forEach(button => {
    button.addEventListener('click',() => {
      group = (group + Number(button.dataset.feedStep) + groups) % groups;
      posts.forEach((post,i) => post.hidden = Math.floor(i / 4) !== group);
    });
  });
}
