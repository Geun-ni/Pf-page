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
  /* 블록이 화면에 들어오면 쌓음 */
  const well = document.querySelector('.well');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let watcher;

  function arm() {
    if (still.matches || !('IntersectionObserver' in window)) return;
    stack.classList.add('wait');
    /* 화면보다 큰 경우에도 시작하도록 기준을 낮춤 */
    const need = Math.min(.75, innerHeight * .7 / stack.offsetHeight);
    watcher = new IntersectionObserver(([en]) => {
      if (en.intersectionRatio < need - .01) return;
      watcher.disconnect();
      stack.classList.remove('wait');
    }, { threshold: need });
    watcher.observe(stack);
  }
  function replay() {
    const falling = [...stack.children, cat];
    watcher?.disconnect();
    stack.classList.remove('wait');
    for (const p of falling) p.style.animationName = 'none';
    void stack.offsetWidth;
    for (const p of falling) p.style.animationName = '';
    arm();
    /* 좁은 화면에서 블록이 화면 밖이면 보이는 곳으로 옮김 */
    well.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  document.querySelector('.replay').addEventListener('click', replay);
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
