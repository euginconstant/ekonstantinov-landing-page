/* События Яндекс.Метрики для лендинга.
   Сам счётчик подключён в index.html (<head>), здесь — только цели.
   Каждая цель должна быть создана в Метрике с тем же идентификатором
   (Цели → Добавить цель → «Целевое событие»). */
(() => {
  'use strict';

  const ID = 115160748;

  /* до загрузки tag.js ym — заглушка, складывающая вызовы в очередь,
     так что события можно отправлять в любой момент */
  const goal = (name) => {
    if (typeof window.ym !== 'function') return;
    try { window.ym(ID, 'reachGoal', name); } catch (e) { /* счётчик заблокирован или не загрузился */ }
  };

  /* ── режим: work / life ─────────────────── */
  /* вызывается из main.js при каждой установке режима, включая стартовый */
  window.landingAnalytics = {
    mode: (mode) => goal('mode_' + mode),
  };

  /* ── клики ──────────────────────────────── */
  /* tg_click — любой переход в Telegram (ссылка на канал или на пост); tg_work / tg_life — канал;
     tg_hero / tg_article / tg_channel / tg_bottom / tg_footer — где именно кликнули */
  const PLACES = [['.hero__cta', 'hero'], ['.post', 'article'], ['#channel', 'channel'], ['#links', 'bottom'], ['.foot', 'footer']];
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element && e.target.closest('a');
    if (!link) return;
    if (link.getAttribute('href') === 'heatmap/') { goal('heatmap_open'); return; }
    if (!/^https:\/\/t\.me\//.test(link.href)) return;

    goal('tg_click');
    goal(link.href.includes('work_is_ok') ? 'tg_work' : 'tg_life');
    const place = PLACES.find(([sel]) => link.closest(sel));
    goal('tg_' + (place ? place[1] : 'other'));
  });

  /* ── просмотр разделов ──────────────────── */
  /* раздел считается просмотренным, когда его заголовок поднялся
     выше нижней трети экрана; один раз за загрузку страницы */
  const seen = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      goal('view_' + en.target.parentElement.id);
      obs.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -35% 0px' });
  document.querySelectorAll('.sect[id] > .wrap').forEach(wrap => seen.observe(wrap));

  /* ── глубина скролла ────────────────────── */
  /* по нарастающей; для 100% берём чуть меньше, чтобы цель срабатывала
     и при дробном scrollY на самом низу страницы */
  const steps = [[25, 'scroll_25'], [50, 'scroll_50'], [75, 'scroll_75'], [99, 'scroll_100']];
  let raf = null;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? (window.scrollY / max) * 100 : 100;
      while (steps.length && p >= steps[0][0]) goal(steps.shift()[1]);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

})();
