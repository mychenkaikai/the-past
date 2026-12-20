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
    root.querySelector('[data-calendar-month]')!.textContent = now.toLocaleDateString('zh-CN', {month:'long'});
    root.querySelector('[data-calendar-day]')!.textContent = String(now.getDate());
    root.querySelector('[data-calendar-weekday]')!.textContent = now.toLocaleDateString('zh-CN', {weekday:'long'});
    root.querySelector('[data-calendar-year]')!.textContent = String(now.getFullYear());
  }
  update();
  window.setInterval(update, 1000);
}
