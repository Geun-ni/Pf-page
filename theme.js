(() => {
  /* 테마 토글 */
  const sw = document.getElementById('theme-switch');
  let pref = null;
  try { pref = localStorage.getItem('geun-ni-pf-page-theme'); } catch (e) {}
  function apply() {
    const dark = (pref ?? 'dark') === 'dark';
    if (pref) document.documentElement.dataset.theme = pref;
    sw.setAttribute('aria-checked', String(dark));
  }
  sw.addEventListener('click', () => {
    pref = sw.getAttribute('aria-checked') === 'true' ? 'light' : 'dark';
    apply();
    try { localStorage.setItem('geun-ni-pf-page-theme', pref); } catch (e) {}
  });
  apply();

  /* 이메일: 소스에 주소를 그대로 두지 않고 화면에서 조립 */
  const mail = document.getElementById('mail');
  mail.textContent = mail.dataset.u + '@' + mail.dataset.d;

  /* 복사: 프롬프트와 이메일 밖에서는 막음 */
  document.addEventListener('copy', (e) => {
    const sel = getSelection();
    const node = sel && sel.anchorNode;
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!el || !el.closest('.prompt-line, #mail')) e.preventDefault();
  });
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('.prompt-line, #mail, a')) e.preventDefault(); });

  /* 프롬프트 복사 */
  const live = document.getElementById('live');
  for (const btn of document.querySelectorAll('.copy-btn')) {
    const label = btn.textContent;
    const li = btn.parentElement;
    const prompt = li.querySelector('.prompt-line');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(prompt.textContent.trim());
        btn.textContent = label + '됨';
        live.textContent = label + '했습니다.';
      } catch (err) {
        li.querySelector('details').open = true;
        const range = document.createRange();
        range.selectNodeContents(prompt);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
        btn.textContent = '직접 ' + label;
        live.textContent = '자동 복사가 막혀 있습니다. 선택된 문장을 직접 복사해 주십시오.';
      }
      setTimeout(() => { btn.textContent = label; }, 1600);
    });
  }

  /* 블록: 누르면 왼쪽 설명이 바뀌고, 다시 쌓기는 낙하를 재생 */
  const stack = document.querySelector('.stack');
  const pick = document.querySelector('.pick');
  stack.addEventListener('click', (e) => {
    const a = e.target.closest('.piece a');
    if (!a || !matchMedia('(min-width: 64rem)').matches) return; // 좁은 화면은 링크로 바로 이동
    e.preventDefault();
    stack.querySelector('[aria-current]')?.removeAttribute('aria-current');
    a.setAttribute('aria-current', 'true');
    pick.className = 'pick ' + a.parentElement.classList[1];
    pick.querySelector('.pick-when').textContent = a.querySelector('.when').textContent;
    pick.querySelector('.pick-name').textContent = a.querySelector('strong').textContent;
    pick.querySelector('.pick-desc').textContent = a.querySelector('.desc').textContent;
    pick.querySelector('.pick-link').setAttribute('href', a.getAttribute('href'));
  });
  const cat = document.querySelector('.cat');
  cat.addEventListener('click', () => {
    cat.classList.remove('jump');
    void cat.offsetWidth;
    cat.classList.add('jump');
  });
  /* 블록이 화면에 들어오면 쌓고, 잠깐 둔 뒤 아래 줄부터 지움 */
  const well = document.querySelector('.well');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const HOLD = 2600;
  let run = 0, watcher, touched = 0;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  well.addEventListener('pointermove', () => { touched = Date.now(); });

  function reset() {
    run += 1;
    watcher?.disconnect();
    stack.querySelector('.board')?.remove();
    stack.classList.remove('wait', 'fading', 'cleared');
    well.classList.remove('cleared');
  }
  function arm() {
    if (still.matches || !('IntersectionObserver' in window)) return;
    const id = run;
    stack.classList.add('wait');
    /* 화면보다 큰 경우에도 시작하도록 기준을 낮춤 */
    const need = Math.min(.75, innerHeight * .7 / stack.offsetHeight);
    watcher = new IntersectionObserver(([en]) => {
      if (en.intersectionRatio < need - .01) return;
      watcher.disconnect();
      stack.classList.remove('wait');
      play(id);
    }, { threshold: need });
    watcher.observe(stack);
  }
  async function play(id) {
    await Promise.allSettled(stack.getAnimations({ subtree: true }).map((a) => a.finished));
    await wait(HOLD);
    /* 읽거나 고르는 중이면 지우지 않고 기다림 */
    while (id === run && (Date.now() - touched < 2000 || well.querySelector('.piece a:focus-visible'))) await wait(400);
    if (id !== run) return;
    stack.classList.add('fading');
    await wait(260);
    if (id !== run) return;
    await clearLines(id);
    if (id !== run) return;
    stack.querySelector('.board')?.remove();
    well.classList.add('cleared');
  }
  /* 화면에 놓인 블록을 칸으로 옮겨 담음. 좁은 화면의 막대는 가로로 나눔 */
  function cells() {
    const base = stack.getBoundingClientRect();
    const list = [];
    for (const li of stack.querySelectorAll('.piece:not(.next)')) {
      const box = li.getBoundingClientRect();
      const svg = li.querySelector('svg');
      const color = getComputedStyle(li).getPropertyValue('--c');
      const add = (x, y, w, h) => list.push({ x: box.left - base.left + x, y: box.top - base.top + y, w, h, color });
      if (getComputedStyle(svg).display === 'none') {
        const n = Math.max(1, Math.round(box.width / 48));
        for (let k = 0; k < n; k += 1) add(box.width / n * k, 0, box.width / n, box.height);
      } else {
        const vb = svg.viewBox.baseVal;
        const sx = box.width / vb.width, sy = box.height / vb.height;
        for (const [, x, y] of li.querySelector('.fill').getAttribute('d').matchAll(/M(\d+) (\d+)/g)) add(x * sx, y * sy, 100 * sx, 84 * sy);
      }
    }
    return list;
  }
  async function clearLines(id) {
    const board = document.createElement('li');
    board.className = 'board';
    board.setAttribute('aria-hidden', 'true');
    const rows = new Map();
    for (const c of cells()) {
      const el = document.createElement('i');
      el.style.cssText = `left:${c.x + 1}px;top:${c.y + 1}px;width:${c.w - 2}px;height:${c.h - 2}px;--c:${c.color}`;
      board.append(el);
      const key = Math.round(c.y);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push({ ...c, el });
    }
    stack.append(board);
    stack.classList.add('cleared');
    const order = [...rows.keys()].sort((a, b) => b - a);
    let fallen = 0;
    for (const [n, key] of order.entries()) {
      if (id !== run) return;
      const row = rows.get(key);
      const mid = (Math.min(...row.map((c) => c.x)) + Math.max(...row.map((c) => c.x + c.w))) / 2;
      /* 한 번만 살짝 밝아진 뒤 가운데부터 비워짐 */
      await Promise.allSettled(row.map((c) => c.el.animate(
        [{ filter: 'none', scale: 1, opacity: 1 }, { filter: 'brightness(1.3)', scale: 1, opacity: 1, offset: .35 }, { filter: 'brightness(1.3)', scale: .2, opacity: 0 }],
        { duration: 240, delay: Math.abs(c.x + c.w / 2 - mid) / c.w * 22, easing: 'ease-in', fill: 'forwards' }).finished));
      const next = order[n + 1];
      if (next === undefined) break;
      fallen += key - next;
      const above = order.slice(n + 1).flatMap((k) => rows.get(k));
      await Promise.allSettled(above.map((c) => c.el.animate(
        { translate: `0 ${fallen}px` }, { duration: 130, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).finished));
    }
  }
  function replay() {
    const falling = [...stack.querySelectorAll(':scope > li:not(.board)'), cat];
    reset();
    for (const p of falling) p.style.animationName = 'none';
    void stack.offsetWidth;
    for (const p of falling) p.style.animationName = '';
    arm();
    /* 좁은 화면에서 블록이 화면 밖이면 보이는 곳으로 옮김 */
    well.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  for (const b of document.querySelectorAll('.replay')) b.addEventListener('click', replay);
  /* 크기가 바뀌면 칸 위치가 어긋나므로, 지우는 중이면 바로 끝냄 */
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    if (!stack.classList.contains('cleared') || well.classList.contains('cleared')) return;
    run += 1;
    stack.querySelector('.board')?.remove();
    well.classList.add('cleared');
  });
  arm();

  const tabs = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = tabs.map((a) => document.querySelector(a.getAttribute('href')));
  function sync() {
    let now = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) now = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) now = sections.length - 1;
    tabs.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
})();
