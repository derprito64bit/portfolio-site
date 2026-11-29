// W-V1 A5, A7, A8, A9 and A11 on the flat path (WebGL off), DOM only, Chromium and WebKit: the print look, the layout at
// 1440 x 900 and 390 x 844 (widths within 2 px of the size rule), overflow from 320 px, CLS over the open path, the
// expose, the focus (brackets, dim, the HUD counter, cached rects) and the loop clips (play and pause stubbed: the calls
// are asserted, nothing really plays).
import { expect } from '@playwright/test';
import { DESK, PHONE, base, centrePrint, context, home, landed, ownBrowser as test, prints, scrollTo, toFrame, untilState } from './lib.mjs';

const cold = (page, slug, hash = '') => page.goto(`${base()}/work/${slug}/?vf-test${hash}`, { waitUntil: 'load' });
const AR_MIN = 9 / 21, AR_MAX = 21 / 9;
const clampAr = (r) => Math.min(AR_MAX, Math.max(AR_MIN, r));

test.describe('A5 the print look', () => {
  for (const [label, profile] of [['1440', DESK], ['390', PHONE]]) {
    test(`own aspect (9:21 to 21:9, letterboxed), the strip, the type, no mat or rotation, at ${label}`, async ({ own: browser, browserName }) => {
      const ctx = await context(browser, browserName, profile);
      const page = await ctx.newPage();
      try {
        for (const slug of ['project-01', 'project-05', 'project-06']) {
          await cold(page, slug);
          await scrollTo(page, 100000);
          await page.waitForTimeout(1200); // every print exposed
          const ps = await prints(page);
          expect(ps.length).toBeGreaterThan(0);
          for (const p of ps) {
            const want = clampAr(p.w / p.h);
            expect(Math.abs(p.frame.w / p.frame.h - want), `${slug} #${p.n}: frame aspect ${p.frame.w / p.frame.h} vs ${want}`).toBeLessThan(0.012);
            expect(p.letterbox, `${slug} #${p.n}: letterboxed only past the limits`).toBe(p.w / p.h > AR_MAX || p.w / p.h < AR_MIN);
            expect(p.strip.h, `${slug} #${p.n}: strip >= 28 px`).toBeGreaterThanOrEqual(28);
            expect(Math.abs(p.strip.top - (p.frame.y + p.frame.h)), `${slug} #${p.n}: the strip sits under the image`).toBeLessThan(1.5);
          }
          const look = await page.evaluate(() => [...document.querySelectorAll('.print')].map((p) => {
            const f = p.querySelector('.print__frame'), n = p.querySelector('.print__n'), c = p.querySelector('.print__cap'), s = p.querySelector('.print__strip'), img = p.querySelector('.print__img');
            const cs = (e) => getComputedStyle(e);
            const bg = cs(s).backgroundColor.match(/\d+/g).map(Number);
            return {
              nFont: cs(n).fontFamily, nSize: cs(n).fontSize, cFont: cs(c).fontFamily, cSize: cs(c).fontSize,
              truncated: c.scrollWidth > c.clientWidth + 1 || [...c.querySelectorAll('*'), c].some((e) => cs(e).textOverflow === 'ellipsis'),
              transform: [cs(p).transform, cs(f).transform], rotate: [cs(p).rotate, cs(f).rotate],
              mat: [cs(f).borderTopWidth, cs(f).paddingTop, cs(p).paddingTop, cs(p).borderTopWidth],
              stripDark: Math.max(...bg.slice(0, 3)) < 20, fit: img ? cs(img).objectFit : 'contain',
            };
          }));
          for (const [i, l] of look.entries()) {
            expect(l.nFont, `#${i + 1} index in Chivo Mono`).toMatch(/Chivo Mono/);
            expect(l.nSize).toBe('12px');
            expect(l.cFont, `#${i + 1} caption in Archivo`).toMatch(/Archivo/);
            expect(l.cSize).toBe('13px');
            expect(l.truncated, `#${i + 1} caption never truncated`).toBe(false);
            expect(l.transform, `#${i + 1} no rotation`).toEqual(['none', 'none']);
            expect(l.rotate).toEqual(['none', 'none']);
            expect(l.mat, `#${i + 1} no mat`).toEqual(['0px', '0px', '0px', '0px']);
            expect(l.stripDark, `#${i + 1} a near-black strip`).toBe(true);
            expect(l.fit, 'never cropped').toBe('contain');
          }
        }
      } finally {
        await ctx.close();
      }
    });
  }
});

test.describe('A7 layout', () => {
  test('1440 x 900: width = min(widthFrac x roll, 80 svh x aspect) within 2 px; the zigzag; no overlap', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    try {
      for (const slug of ['project-01', 'project-04', 'project-05', 'project-06', 'project-07']) {
        await cold(page, slug);
        const ps = await prints(page);
        for (const p of ps) {
          const want = Math.min(p.wf * p.roll.w, 0.8 * 900 * p.ar);
          expect(Math.abs(p.frame.w - want), `${slug} #${p.n}: ${p.frame.w} vs ${want}`).toBeLessThanOrEqual(2);
        }
        for (const a of ps) for (const b of ps) {
          if (a.n >= b.n) continue;
          const sep = a.fig.x + a.fig.w <= b.fig.x + 0.5 || b.fig.x + b.fig.w <= a.fig.x + 0.5 || a.fig.y + a.fig.h <= b.fig.y + 0.5 || b.fig.y + b.fig.h <= a.fig.y + 0.5;
          expect(sep, `${slug}: #${a.n} and #${b.n} overlap`).toBe(true);
        }
        // the zigzag: a dropped print sits half its own frame height lower than its row's first print
        const rows = await page.evaluate(() => [...document.querySelectorAll('.print')].map((p) => ({ row: getComputedStyle(p).gridRowStart, drop: p.hasAttribute('data-drop') })));
        ps.forEach((p, i) => {
          if (!rows[i].drop) return;
          const first = ps[rows.findIndex((r) => r.row === rows[i].row)];
          expect(Math.abs(p.frame.y - first.frame.y - (Math.min(p.frame.h, 0.8 * 900) / 2 + 14)), `${slug} #${p.n} drops half its height`).toBeLessThanOrEqual(2);
        });
      }
    } finally {
      await ctx.close();
    }
  });

  test('390 x 844: one column; width = min(phone fraction x roll, 70 svh x aspect) within 2 px; sides alternate', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, PHONE);
    const page = await ctx.newPage();
    try {
      for (const slug of ['project-01', 'project-05', 'project-06']) {
        await cold(page, slug);
        const ps = await prints(page);
        for (const [i, p] of ps.entries()) {
          const want = Math.min(p.pf * p.roll.w, 0.7 * 844 * p.ar);
          expect(Math.abs(p.frame.w - want), `${slug} #${p.n}: ${p.frame.w} vs ${want}`).toBeLessThanOrEqual(2);
          if (i) expect(p.fig.y, `${slug} #${p.n}: one column`).toBeGreaterThanOrEqual(ps[i - 1].fig.y + ps[i - 1].fig.h - 0.5);
          if (p.frame.w < p.roll.w - 2) {
            const edge = p.side === 'right' ? Math.abs(p.frame.x + p.frame.w - (p.roll.x + p.roll.w)) : Math.abs(p.frame.x - p.roll.x);
            expect(edge, `${slug} #${p.n} sits ${p.side}`).toBeLessThanOrEqual(1);
          }
        }
        expect(ps.map((p) => p.side).slice(0, 4)).toEqual(['left', 'right', 'left', 'right']);
      }
    } finally {
      await ctx.close();
    }
  });

  test('overflow 0 from 320 px: every project page, and the open view on /', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, { ...PHONE, viewport: { width: 320, height: 640 } });
    const page = await ctx.newPage();
    const over = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, ...[...document.querySelectorAll('.proj__col, .roll, .pj')].map((e) => e.scrollWidth - e.clientWidth)));
    try {
      for (let i = 1; i <= 8; i++) {
        await cold(page, `project-0${i}`);
        await scrollTo(page, 100000);
        expect(await over(), `/work/project-0${i}/ at 320`).toBe(0);
      }
      await home(page);
      await toFrame(page, 5);
      await page.keyboard.press('Enter');
      await untilState(page, 'open', 5);
      await scrollTo(page, 1600);
      expect(await over(), 'the open view at 320').toBe(0);
    } finally {
      await ctx.close();
    }
  });

  // the AF brackets sit 7 px outside the focused print: on a print flush with the roll's edge they overflowed the roll
  // by 7 px at 1440 (the gate's frames row, 9f25a82); every step of the roll, cold and in the open view
  // each place a row of its own, in its own browser, so a failure names the place. These long sweeps are what found
  // WPE's compositor crash on CSS filter transitions (round 2's source too; project/roll.ts now tweens the dim's
  // saturation): CI's WebKit runs them with no retry, so a crash fails the row.
  for (const where of ['project-01', 'project-06', 'the open view']) test(`overflow 0 at 1440 with the brackets on: every step through the roll (${where === 'the open view' ? where : `cold ${where}`})`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    // after each scroll step: every frame for 320 ms, how far the brackets' drawn box (their inline transform and width,
    // plus the corners' 7 px) reaches past their container's padding box, since a glide onto a print flush with the edge
    // overshoots (vf.detent) and a single late read would miss it; then the page's overflow once. The per-frame read
    // takes no layout (a forced layout every frame for minutes lost the page in CI's WebKit).
    const over = () => page.evaluate(() => new Promise((done) => {
      const read = () => Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, ...[...document.querySelectorAll('.proj__col, .roll, .roll__grid, .pj, dialog[open]')].map((e) => e.scrollWidth - e.clientWidth));
      const af = document.querySelector('.roll__af');
      const limit = af?.parentElement ? af.parentElement.clientWidth : Infinity;
      let worst = 0;
      const t0 = performance.now();
      const tick = () => {
        if (af) {
          const x = Number(/translate3?d?\(\s*(-?[\d.]+)px/.exec(af.style.transform)?.[1] ?? 0);
          worst = Math.max(worst, Math.round(x + (parseFloat(af.style.width) || 0) + 7 - limit)); // sub-pixel float noise is not overflow
        }
        if (performance.now() - t0 < 320) requestAnimationFrame(tick); else done(Math.max(worst, read()));
      };
      requestAnimationFrame(tick);
    }));
    const sweep = async (where) => {
      const worst = [];
      const max = await page.evaluate(() => { const c = document.querySelector('.proj:not([hidden]) .proj__col') ?? document.scrollingElement; return c.scrollHeight - c.clientHeight; });
      for (let y = 0; y <= max + 299; y += 300) {
        await scrollTo(page, y);
        const v = await over();
        if (v > 0) worst.push(`${y}: ${v}px (focus ${await page.evaluate(() => document.querySelector('.roll')?.dataset.focus)})`);
      }
      expect(worst, `${where}: steps with overflow`).toEqual([]);
    };
    try {
      if (where !== 'the open view') { await cold(page, where); await sweep(where); return; }
      await home(page);
      await toFrame(page, 5);
      await page.keyboard.press('Enter');
      await untilState(page, 'open', 5);
      await sweep('the open view');
    } finally {
      await ctx.close();
    }
  });

  test('CLS 0.02 or less over the open path (Chromium: the layout-shift entries)', async ({ own: browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'WebKit has no layout-shift entries; the gate traces CLS in Chromium');
    const ctx = await context(browser, browserName, DESK, { init: [`(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); })();`] });
    const page = await ctx.newPage();
    try {
      await home(page);
      await toFrame(page, 5);
      await page.evaluate(() => { window.__cls = 0; });
      await page.keyboard.press('Enter');
      await untilState(page, 'open', 5);
      for (const y of [600, 1400, 2400, 3600, 5000]) { await scrollTo(page, y); await page.waitForTimeout(250); }
      await page.locator('#print-08 [data-print-open]').click();
      await expect(page.locator('dialog.pb')).toHaveAttribute('open', '');
      await page.waitForTimeout(700);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
      await page.keyboard.press('Escape');
      await untilState(page, 'evf', 5);
      const cls = await page.evaluate(() => window.__cls);
      test.info().annotations.push({ type: 'cls', description: String(cls) });
      expect(cls).toBeLessThanOrEqual(0.02);
    } finally {
      await ctx.close();
    }
  });
});

test.describe('A8 expose', () => {
  // A16: at both gate viewports (expose() and the calm CSS have no viewport branch; these rows keep it so)
  for (const [label, profile] of [['1440', DESK], ['390', PHONE]]) for (const reduced of [false, true]) {
    test(`prints expose in order as they enter; none blank 1.0 s after 50% visible${reduced ? ' (reduced: opacity only)' : ''} at ${label}`, async ({ own: browser, browserName }) => {
      const ctx = await context(browser, browserName, profile, { reduced });
      const page = await ctx.newPage();
      try {
        await cold(page, 'project-06');
        // reduced: from before the first scroll, every frame an exposed print shows is checked for blur or brightness (the
        // expose tween sets its filter at once and holds it at most 0.9 s, between the 1.0 s reads)
        if (reduced) await page.evaluate(() => {
          window.__lit = [];
          window.__seen = 0;
          const tick = () => {
            const fs = document.querySelectorAll('.print.is-exp .print__frame');
            window.__seen = Math.max(window.__seen, fs.length);
            for (const f of fs) { const v = getComputedStyle(f).filter; if (/blur|brightness/.test(v)) window.__lit.push(`${f.closest('.print').id}: ${v}`); }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        const end = await page.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
        await page.evaluate(() => {
          // print 1's top edge closes the first view, so it may have exposed already
          window.__exp = [...document.querySelectorAll('.print.is-exp')].map((p) => p.id);
          new MutationObserver((ms) => { for (const m of ms) if (m.target.classList.contains('is-exp') && !window.__exp.includes(m.target.id)) window.__exp.push(m.target.id); })
            .observe(document.querySelector('.roll__grid'), { subtree: true, attributes: true, attributeFilter: ['class'] });
        });
        const before = await page.evaluate(() => [...document.querySelectorAll('.print')].filter((p) => p.getBoundingClientRect().top > innerHeight).map((p) => getComputedStyle(p.querySelector('.print__frame'))[document.documentElement.classList.contains('calm') ? 'opacity' : 'filter']));
        expect(before.length, 'prints below the fold').toBeGreaterThanOrEqual(profile === PHONE ? 9 : 11);
        expect(before.every((v) => v !== 'none' && v !== '1'), 'below the fold the prints wait underexposed').toBe(true);
        for (let y = 500; y < end + 450; y += 450) {
          await scrollTo(page, y);
          await page.waitForTimeout(1000);
          const blank = await page.evaluate(() => [...document.querySelectorAll('.print')].filter((p) => {
            const r = p.querySelector('.print__frame').getBoundingClientRect();
            const vis = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height;
            const f = getComputedStyle(p.querySelector('.print__frame'));
            return vis >= 0.5 && (Number(f.opacity) < 0.05 || /brightness\(0\.125\)/.test(f.filter));
          }).map((p) => p.id));
          expect(blank, `blank 1.0 s after 50% visible at scroll ${y}`).toEqual([]);
        }
        const order = await page.evaluate(() => window.__exp);
        expect(order, 'exposed in order').toEqual([...order].sort());
        expect(order.length).toBe(12);
        if (reduced) {
          const filters = await page.evaluate(() => [...document.querySelectorAll('.print__frame')].map((f) => getComputedStyle(f).filter));
          expect(filters.every((f) => f === 'none'), 'reduced: no blur or brightness').toBe(true);
          const rec = await page.evaluate(() => ({ lit: window.__lit.slice(0, 5), seen: window.__seen }));
          expect(rec.seen, 'the recorder saw exposed prints').toBeGreaterThan(0);
          expect(rec.lit, 'reduced: no exposed frame ever showed blur or brightness').toEqual([]);
        }
      } finally {
        await ctx.close();
      }
    });
  }

  for (const [label, profile] of [['1440', DESK], ['390', PHONE]]) test(`a failed image becomes an "image unavailable" print at the same size at ${label}`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, profile);
    const page = await ctx.newPage();
    await page.route(/\/media\/fixtures\/project-06\/04-/, (r) => r.abort());
    try {
      await cold(page, 'project-06');
      await centrePrint(page, 4);
      await expect(page.locator('#print-04')).toHaveClass(/is-failed/, { timeout: 5000 });
      const p = (await prints(page)).find((x) => x.n === 4);
      expect(Math.abs(p.frame.w - (profile === PHONE ? Math.min(p.pf * p.roll.w, 0.7 * 844 * p.ar) : Math.min(p.wf * p.roll.w, 720 * p.ar)))).toBeLessThanOrEqual(2);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector('#print-04 .print__frame'), '::after').content)).toBe('"Image unavailable"');
    } finally {
      await ctx.close();
    }
  });
});

test.describe('A9 focus', () => {
  const GBCR = `(() => {
    const o = Element.prototype.getBoundingClientRect;
    window.__gbcr = 0;
    Element.prototype.getBoundingClientRect = function () { if (this.closest && this.closest('.print')) window.__gbcr++; return o.call(this); };
  })();`;

  test('the print nearest the centre keeps the brackets and full brightness; the rest dim; the counter reads it; rects cached', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK, { init: [GBCR] });
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      expect(await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches), 'a fine pointer').toBe(true);
      await centrePrint(page, 3);
      await page.waitForFunction(() => document.querySelector('.roll')?.dataset.focus === '3', null, { timeout: 3000 });
      // read once the 0.24 s dim (the frames' opacity transition, the images' saturation tween) and the brackets' 0.24 s
      // glide have landed (a slow CI engine was still at 0.550062 after 400 ms)
      await landed(page, () => {
        const a = document.querySelector('.roll__af').getBoundingClientRect(), f = document.querySelector('#print-03').getBoundingClientRect();
        const look = (p) => [getComputedStyle(p.querySelector('.print__frame')).opacity, getComputedStyle(p.querySelector('.print__img')).filter];
        return { others: [...document.querySelectorAll('.print:not([data-focus])')].map(look), self: look(document.querySelector('.print[data-focus]')), af: Math.max(Math.abs(a.left - f.left), Math.abs(a.top - f.top), Math.abs(a.width - f.width)) };
      }, (s) => s.others.every(([o, f]) => o === '0.55' && f === 'saturate(0.4)') && s.self[0] === '1' && s.self[1] === 'none' && s.af <= 2, { ms: 3000 });
      const st = await page.evaluate(() => ({
        focus: document.querySelector('.print[data-focus]')?.id,
        dim: document.querySelector('.roll').hasAttribute('data-dim'),
        counter: document.querySelector('[data-print-count]').textContent,
        others: [...document.querySelectorAll('.print:not([data-focus])')].map((p) => [getComputedStyle(p.querySelector('.print__frame')).opacity, getComputedStyle(p.querySelector('.print__img')).filter]),
        self: [getComputedStyle(document.querySelector('.print[data-focus] .print__frame')).opacity, getComputedStyle(document.querySelector('.print[data-focus] .print__img')).filter],
        af: (() => { const a = document.querySelector('.roll__af'), f = document.querySelector('#print-03'); const r = a.getBoundingClientRect(), q = f.getBoundingClientRect(); return { on: a.classList.contains('on'), dx: Math.abs(r.left - q.left), dy: Math.abs(r.top - q.top), dw: Math.abs(r.width - q.width), colour: getComputedStyle(a.querySelector('i')).borderTopColor, n: document.querySelectorAll('.roll__af').length }; })(),
      }));
      expect(st.focus).toBe('print-03');
      expect(st.dim).toBe(true);
      expect(st.counter).toBe('03 / 12');
      expect(st.self).toEqual(['1', 'none']);
      for (const [o, f] of st.others) { expect(o).toBe('0.55'); expect(f).toBe('saturate(0.4)'); }
      // no CSS filter transition anywhere in the roll: WPE's compositor segfaults on them as the focus moves (#114's
      // round-3 CI probes); roll.ts tweens the dim's saturation instead
      const filterTransitions = await page.evaluate(() => [...document.querySelectorAll('.roll, .roll *')].flatMap((e) => {
        const cs = getComputedStyle(e), d = cs.transitionDuration.split(', ').map(parseFloat);
        return cs.transitionProperty.split(', ').filter((p, i) => /^(filter|all)$/.test(p) && (d[i % d.length] || 0) > 0).map((p) => `${e.className}: ${p}`);
      }));
      expect(filterTransitions, 'CSS filter transitions in the roll').toEqual([]);
      expect(st.af.on && st.af.n === 1, 'one bracket element, on').toBe(true);
      expect(Math.max(st.af.dx, st.af.dy, st.af.dw), 'the brackets frame the print').toBeLessThanOrEqual(2);
      expect(st.af.colour, 'phosphor').toBe('rgb(255, 177, 59)');

      // the brackets move within 100 ms of a change
      const at = () => page.evaluate(() => { const r = document.querySelector('.roll__af').getBoundingClientRect(); return [r.top + window.scrollY, r.height]; });
      const was = await at();
      await centrePrint(page, 4);
      await page.waitForFunction(() => document.querySelector('.roll').dataset.focus === '4', null, { timeout: 2000 });
      await page.waitForTimeout(100);
      expect(await at(), 'moving 100 ms after the change').not.toEqual(was);

      // a 2 s scripted scroll measures nothing: rects are cached on resize
      await page.evaluate(() => { window.__gbcr = 0; });
      await page.evaluate(() => new Promise((done) => { const t0 = performance.now(); const step = () => { window.scrollBy(0, 14); if (performance.now() - t0 < 2000) setTimeout(step, 16); else done(); }; step(); }));
      const n = await page.locator('.print').count();
      expect(await page.evaluate(() => window.__gbcr), 'getBoundingClientRect calls on prints over the scroll').toBeLessThanOrEqual(2 * n);
    } finally {
      await ctx.close();
    }
  });

  // each place a row of its own, in its own browser (as the overflow rows above)
  for (const where of ['cold page', 'the open view', 'cold page at 1440 x 1800']) test(`the centre line leads: a print the line crosses has focus; the last print takes it at the scroll end (12 / 12) (${where})`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    /** Steps the scroller (the window, or the open view's column) through the roll; at each stop, the focused print and
     *  the prints the view's centre line crosses. */
    const sweep = () => page.evaluate(async () => {
      const col = document.querySelector('.proj:not([hidden]) .proj__col');
      const sc = col || document.scrollingElement;
      const vh = col ? col.clientHeight : innerHeight;
      const vtop = () => (col ? col.getBoundingClientRect().top : 0);
      const max = sc.scrollHeight - vh;
      const out = [];
      const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (let y = 0; y <= max + 1; y += 120) {
        sc.scrollTop = Math.min(y, max);
        await frame();
        const line = vtop() + vh / 2;
        const crossing = [...document.querySelectorAll('.print')].filter((p) => { const r = p.getBoundingClientRect(); return r.top <= line && r.bottom >= line; }).map((p) => Number(p.dataset.print));
        out.push({ y: sc.scrollTop, end: sc.scrollTop >= max - 2, focus: Number(document.querySelector('.roll').dataset.focus || 0), crossing });
      }
      sc.scrollTop = max;
      await frame();
      return { out, last: { focus: Number(document.querySelector('.roll').dataset.focus || 0), counter: document.querySelector('[data-print-count]').textContent } };
    });
    const check = ({ out, last }, where) => {
      const wrong = out.filter((s) => !s.end && s.crossing.length && !s.crossing.includes(s.focus));
      expect(wrong, `${where}: stops where focus is off the centre line`).toEqual([]);
      expect(last, `${where}: the scroll end`).toEqual({ focus: 12, counter: '12 / 12' });
    };
    try {
      if (where === 'cold page') {
        await cold(page, 'project-06');
        check(await sweep(), where);
      } else if (where === 'the open view') {
        await home(page);
        await toFrame(page, 5);
        await page.keyboard.press('Enter');
        await untilState(page, 'open', 5);
        check(await sweep(), where);
      } else {
        // a tall view: at the scroll end the centre line crosses print 11, and the last print still takes focus
        await page.setViewportSize({ width: 1440, height: 1800 });
        await cold(page, 'project-06');
        const tall = await sweep();
        expect(tall.out.at(-1).crossing, 'the case the end rule exists for').not.toContain(12);
        check(tall, where);
      }
    } finally {
      await ctx.close();
    }
  });

  // the cold page and the open view each a row of its own, in its own browser (as the overflow rows above)
  for (const place of ['cold', 'open']) test(`hover to focus: a fine pointer on a print takes the brackets and full brightness; the next scroll returns to the centre line (${place})`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    const focusOf = () => page.evaluate(() => document.querySelector('.roll').dataset.focus);
    try {
      for (const where of [place]) {
        if (where === 'cold') await cold(page, 'project-06');
        else { await home(page); await toFrame(page, 5); await page.keyboard.press('Enter'); await untilState(page, 'open', 5); }
        await centrePrint(page, 5);
        await page.waitForFunction(() => document.querySelector('.roll')?.dataset.focus === '5', null, { timeout: 3000 });
        // the view has settled: fonts in, the arrival over, the scroll still (a late layout refresh or a running scroll
        // takes the focus back to the centre line, as it should)
        await page.waitForFunction(() => document.fonts.status === 'loaded', null, { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(700);
        for (let k = 0, prev = -1; k < 20; k++) {
          const y = await page.evaluate(() => (document.querySelector('.proj:not([hidden]) .proj__col') ?? document.scrollingElement).scrollTop);
          if (y === prev) break;
          prev = y;
          await page.waitForTimeout(150);
        }
        // another print with a part in view (under the bar): the pointer goes to the middle of that part
        const other = await page.evaluate(() => {
          for (const p of document.querySelectorAll('.print')) {
            if (p.dataset.print === '5') continue;
            const r = p.querySelector('.print__frame').getBoundingClientRect();
            const top = Math.max(r.top, 120), bottom = Math.min(r.bottom, innerHeight - 10);
            const left = Math.max(r.left, 10), right = Math.min(r.right, innerWidth - 10);
            if (bottom - top > 60 && right - left > 60) return { n: p.dataset.print, x: (left + right) / 2, y: (top + bottom) / 2 };
          }
          return null;
        });
        expect(other, `${where}: a second print in view to hover`).not.toBeNull();
        await page.mouse.move(other.x - 30, other.y - 20);
        await page.mouse.move(other.x, other.y, { steps: 3 });
        await expect.poll(focusOf, { message: `${where}: hover moves the focus to print ${other.n}`, timeout: 1000 }).toBe(other.n);
        // read once the 0.24 s undim (the frame's opacity transition) and the brackets' 0.24 s glide have landed
        const st = await landed(page, (n) => {
          const p = document.querySelector(`.print[data-print="${n}"]`), a = document.querySelector('.roll__af');
          const r = p.getBoundingClientRect(), q = a.getBoundingClientRect();
          return { focused: p.hasAttribute('data-focus'), opacity: getComputedStyle(p.querySelector('.print__frame')).opacity, dx: Math.abs(r.left - q.left), dy: Math.abs(r.top - q.top), counter: document.querySelector('[data-print-count]').textContent };
        }, (s) => s.focused && s.opacity === '1' && Math.max(s.dx, s.dy) <= 2, { arg: other.n });
        expect(st.focused && st.opacity === '1', `${where}: the hovered print has focus at full brightness`).toBe(true);
        expect(Math.max(st.dx, st.dy), `${where}: the brackets frame the hovered print`).toBeLessThanOrEqual(2);
        expect(st.counter).toBe(`${String(other.n).padStart(2, '0')} / 12`);
        // a scroll (the pointer resting where it is) goes back to the centre line; an after-scroll hover update at the
        // same point does not pull it off again
        await centrePrint(page, 5);
        await page.evaluate(() => { const c = document.querySelector('.proj:not([hidden]) .proj__col'); if (c) c.scrollTop += 6; else window.scrollBy(0, 6); });
        await expect.poll(focusOf, { message: `${where}: the scroll returns to the centre line`, timeout: 1000 }).toBe('5');
        await page.waitForTimeout(500);
        expect(await focusOf(), `${where}: still the centre line after the scroll settles`).toBe('5');
        await page.mouse.move(5, 300);
      }
    } finally {
      await ctx.close();
    }
  });

  test('no dim under 4 prints, nor on touch', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-03');
      await centrePrint(page, 1);
      await page.waitForFunction(() => document.querySelector('.roll')?.dataset.focus === '1', null, { timeout: 3000 });
      expect(await page.evaluate(() => document.querySelector('.roll').hasAttribute('data-dim')), 'two prints: no dim').toBe(false);
    } finally {
      await ctx.close();
    }
    // a coarse pointer in both engines: WebKit reports a fine one under touch emulation, so the query is forced
    const COARSE = `(() => { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => mm(/pointer: ?fine|hover: ?hover/.test(q) ? '(max-width: 0px)' : q); })();`;
    const tctx = await context(browser, browserName, PHONE, { init: [COARSE] });
    const tp = await tctx.newPage();
    try {
      await cold(tp, 'project-06');
      expect(await tp.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches), 'a coarse pointer').toBe(false);
      await centrePrint(tp, 3);
      await tp.waitForFunction(() => document.querySelector('.roll')?.dataset.focus === '3', null, { timeout: 3000 });
      expect(await tp.evaluate(() => [document.querySelector('.roll').hasAttribute('data-dim'), document.querySelector('.roll__af').classList.contains('on')]), 'touch: no dim, no brackets').toEqual([false, false]);
      expect(await tp.evaluate(() => document.querySelector('[data-print-count]').textContent)).toBe('03 / 12');
    } finally {
      await tctx.close();
    }
  });
});

test.describe('A11 loop clips', () => {
  const STUB = `(() => {
    window.__media = [];
    HTMLMediaElement.prototype.play = function () { window.__media.push(['play', this.closest('.print')?.id]); this.dispatchEvent(new Event('playing')); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () { window.__media.push(['pause', this.closest('.print')?.id]); };
  })();`;
  const calls = (page) => page.evaluate(() => window.__media.slice());
  const playing = (c) => { const s = new Set(); for (const [op, id] of c) op === 'play' ? s.add(id) : s.delete(id); return [...s].sort(); };

  test('a loop plays muted inline at 50% visible, pauses out of view and in a hidden tab, two at most; preload none', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK, { init: [STUB] });
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      const attrs = await page.evaluate(() => [...document.querySelectorAll('.print video')].map((v) => [v.getAttribute('preload'), v.muted, v.hasAttribute('playsinline'), v.loop]));
      expect(attrs).toEqual([['none', true, true, true], ['none', true, true, true], ['none', true, true, true]]);
      expect(await calls(page), 'nothing plays above the fold').toEqual([]);
      await centrePrint(page, 2);
      await expect.poll(async () => playing(await calls(page))).toEqual(['print-02']);
      await centrePrint(page, 8);
      await expect.poll(async () => playing(await calls(page)), { message: 'out of view: paused' }).toEqual([]);
      await centrePrint(page, 9);
      await expect.poll(async () => playing(await calls(page))).toEqual(['print-09']);
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
      await expect.poll(async () => playing(await calls(page)), { message: 'hidden tab: paused' }).toEqual([]);
    } finally {
      await ctx.close();
    }
    // a viewport tall enough for all three loops: two play
    const tall = await context(browser, browserName, { ...PHONE, viewport: { width: 390, height: 4200 } }, { init: [STUB] });
    const tp = await tall.newPage();
    try {
      await cold(tp, 'project-06');
      await scrollTo(tp, 4300);
      const vis = await tp.evaluate(() => [...document.querySelectorAll('.print[data-loop]')].map((p) => { const r = p.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
      expect(vis, 'all three loops in view').toEqual([true, true, true]);
      await expect.poll(async () => playing(await calls(tp)).length).toBe(2);
    } finally {
      await tall.close();
    }
  });

  // at 390 this is not vacuous: the 390 x 4200 context above shows loops do play inline on a phone profile
  for (const [label, profile] of [['1440', DESK], ['390', PHONE]]) test(`reduced motion: no inline play at ${label}`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, profile, { init: [STUB], reduced: true });
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      await centrePrint(page, 2);
      await page.waitForTimeout(800);
      expect(await calls(page)).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
});

// fix-pass B1 (the W-V1 fix pass, batch B1: the roll and the print surface)
/** The cold /work/<slug>/ page's entry module (cold.ts: initRoll, which sets the roll's [data-expose] and html[data-roll]). */
const MODULE = /\/_astro\/_slug_\.astro_astro_type_script_index_0_lang\.[^/]+\.js/;

test.describe('A9 focus (fix-pass B1)', () => {
  /** The opacity each match is composited at: its own times every ancestor's (an expression for page.evaluate). */
  const composite = (sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => { let v = 1; for (let n = e; n; n = n.parentElement) v *= Number(getComputedStyle(n).opacity); return v; })`;

  // f02: the dim is on the print's media, never on its caption strip: the strip's ink-2 on near-black at 0.55 was about
  // 2.9:1 (WCAG 1.4.3 asks 4.5:1)
  test('the dim leaves the strip at full ink: axe colour-contrast 0 in the dim state', async ({ own: browser, browserName }) => {
    const { AxeBuilder } = await import('@axe-core/playwright');
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      await centrePrint(page, 3);
      // the dim has landed, wherever it applies (no catch: a dim that never lands fails here)
      expect(await landed(page, `() => document.querySelector('.roll[data-dim]')?.dataset.focus === '3' && ${composite('.print:not([data-focus]) .print__frame')}.every((v) => Math.abs(v - 0.55) < 0.001)`, (v) => v, { ms: 3000 }), 'the dim lands on the prints with media').toBe(true);
      const strip = await page.evaluate(`({ n: ${composite('.print:not([data-focus]) .print__n')}, cap: ${composite('.print:not([data-focus]) .print__cap')} })`);
      expect(strip.n.length, 'the dimmed prints').toBe(11);
      for (const v of [...strip.n, ...strip.cap]) expect(v, 'a dimmed print\'s strip composites at full opacity').toBeCloseTo(1, 5);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).include('.print').analyze();
      const cc = axe.violations.filter((v) => v.id === 'color-contrast').flatMap((v) => v.nodes.map((n) => `${n.target.join(' ')}: ${n.failureSummary.split('\n')[1]?.trim()}`));
      expect(cc, 'colour-contrast in the dim state').toEqual([]);
      expect(await page.evaluate(() => [...document.querySelectorAll('.print:not([data-focus]) .print__frame')].every((f) => getComputedStyle(f).opacity === '0.55')), 'the dim is on the media').toBe(true);
    } finally {
      await ctx.close();
    }
    // a failed image and a typed placeholder box never dim: their label is text
    const fctx = await context(browser, browserName, DESK);
    const fp = await fctx.newPage();
    await fp.route(/\/media\/fixtures\/project-06\/04-/, (r) => r.abort());
    try {
      await cold(fp, 'project-06');
      await fp.evaluate(() => {
        // the test build has no file-less print: print 5 becomes one, as Print.astro renders it
        const f = document.querySelector('#print-05 .print__frame');
        f.querySelector('picture')?.remove();
        const box = document.createElement('span');
        box.className = 'print__box';
        const t = document.createElement('span');
        t.className = 'ph';
        t.textContent = '[PLACEHOLDER: media file]';
        box.append(t);
        f.prepend(box);
      });
      await centrePrint(fp, 3);
      await expect(fp.locator('#print-04')).toHaveClass(/is-failed/, { timeout: 5000 });
      await fp.waitForFunction(() => document.querySelector('.roll[data-dim]')?.dataset.focus === '3', null, { timeout: 3000 });
      // read once the frames' 0.24 s opacity transitions have landed: the failed print's runs back to 1 as it fails,
      // and a transition starts only with the frame after its change (CI's WebKit read it at 0.75 after a fixed 500 ms)
      const v = await landed(fp, `() => ${composite('#print-02 .print__frame, #print-04 .print__frame, #print-05 .print__frame')}`, (x) => Math.abs(x[0] - 0.55) < 5e-4 && Math.abs(x[1] - 1) < 5e-6 && Math.abs(x[2] - 1) < 5e-6);
      expect(v[0], 'a print with media still dims').toBeCloseTo(0.55, 3);
      expect(v[1], 'the failed print\'s frame stays at full ink').toBeCloseTo(1, 5);
      expect(v[2], 'the placeholder box stays at full ink').toBeCloseTo(1, 5);
    } finally {
      await fctx.close();
    }
  });

  // f03: a wheel or trackpad keeps sending scroll events for 100-150 ms after the focus changes; one on an unchanged
  // focus re-placed the brackets with a jump and killed the glide. The stream's next event is dispatched in-page, at once,
  // from a listener that runs after the roll's on the event that changes the focus, and the gap is read on both sides of
  // it: no frame runs between the change and the reads, so the row does not depend on how long an engine's frames are.
  // (A real 1 px nudge's event comes a frame or more later: on CI's headless WebKit that was after the 0.24 s glide had
  // landed, so there was no glide left to keep, and the row failed on a product that glides.)
  test('the brackets glide through the scroll events that follow a focus change (A9 0.24 s, J3)', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      await centrePrint(page, 3);
      await page.waitForFunction(() => document.querySelector('.roll[data-dim]')?.dataset.focus === '3', null, { timeout: 3000 });
      await page.waitForTimeout(400);
      const s = await page.evaluate(() => new Promise((done) => {
        const roll = document.querySelector('.roll'), af = document.querySelector('.roll__af'), p4 = document.querySelector('#print-04');
        const d = () => Math.abs(af.getBoundingClientRect().top - p4.getBoundingClientRect().top);
        const start = d(); // the brackets on print 3 (both move with the scroll, so the gap holds through it)
        // registered after the roll's listener, so on each scroll event it runs once the roll has placed its focus
        const after = () => {
          if (roll.dataset.focus !== '4') return; // only the event that changes the focus
          removeEventListener('scroll', after);
          const pre = d();
          window.dispatchEvent(new Event('scroll')); // the stream's next event, at once: the same focus, no frame between
          done({ f: roll.dataset.focus, start, pre, post: d() });
        };
        addEventListener('scroll', after, { passive: true });
        setTimeout(() => { removeEventListener('scroll', after); done({ f: roll.dataset.focus, start, timeout: true }); }, 3000);
        const r = p4.querySelector('.print__frame').getBoundingClientRect();
        window.scrollBy(0, r.top + r.height / 2 - innerHeight / 2);
      }));
      expect(s.timeout, `a scroll event moves the focus to print 4 (focus ${s.f})`).toBeUndefined();
      expect(s.f, 'the next scroll event keeps the focus').toBe('4');
      expect(s.start, 'the brackets start a print away').toBeGreaterThan(20);
      expect(Math.abs(s.pre - s.start), `the change starts a glide, not a jump (${s.start.toFixed(1)} px away, ${s.pre.toFixed(1)} after the change)`).toBeLessThan(0.5);
      expect(Math.abs(s.post - s.pre), `the next scroll event leaves the glide be (${s.pre.toFixed(1)} px to go before it, ${s.post.toFixed(1)} after)`).toBeLessThan(0.5);
      // it lands: checked each frame, and given up only after 60 frames and 2 s both. Not a wall-clock window alone: once
      // frames run over 500 ms GSAP's lag smoothing moves a tween 33 ms a frame, so on a starved runner the 0.24 s glide
      // takes seconds (CI's WebKit held it at 273 px through a 1 s poll); not a frame count alone either: headless
      // Chromium ran 45 frames in 190 ms here. The 0.24 s itself is the gate's frame capture, not this row's.
      const land = await page.evaluate(() => new Promise((done) => {
        const af = document.querySelector('.roll__af'), p4 = document.querySelector('#print-04');
        const t0 = performance.now();
        const d = () => Math.abs(af.getBoundingClientRect().top - p4.getBoundingClientRect().top);
        let n = 0;
        const f = () => {
          const g = d(), ms = performance.now() - t0;
          if (g <= 2 || (++n >= 60 && ms >= 2000)) done({ g, n, ms: Math.round(ms) }); else requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
        setTimeout(() => done({ g: d(), n, ms: Math.round(performance.now() - t0) }), 60000); // no frames at all
      }));
      expect(land.g, `the glide lands (${land.g.toFixed(1)} px to go after ${land.n} frames, ${land.ms} ms)`).toBeLessThanOrEqual(2);
    } finally {
      await ctx.close();
    }
  });
});

test.describe('A8 expose (fix-pass B1)', () => {
  /** A cold page with its module held: the page as it paints before the module runs (the stylesheet in). */
  const held = async (page, slug) => {
    const routes = [];
    await page.route(MODULE, (r) => { routes.push(r); });
    await page.goto(`${base()}/work/${slug}/?vf-test`, { waitUntil: 'commit' }); // held module scripts hold DOMContentLoaded and load
    await page.waitForSelector('.print__frame', { state: 'attached' });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.pj-bar')).position === 'fixed');
    return routes;
  };
  const release = (routes) => { routes.splice(0).forEach((r) => r.continue().catch(() => {})); };

  // f16: before the module ran there was no underexposed state, so the prints painted lit, dropped to -3 EV when it ran
  // and exposed again (lit, dark, lit), and the counter showed a static "01 / NN"
  for (const reduced of [false, true]) test(`the cold page paints its prints underexposed and the counter hidden before its module runs${reduced ? ' (calm)' : ''}`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK, { reduced });
    const page = await ctx.newPage();
    let routes = [];
    try {
      routes = await held(page, 'project-06');
      const st = await page.evaluate(() => ({
        pjjs: document.documentElement.classList.contains('pj-js'), roll: document.documentElement.hasAttribute('data-roll'),
        frames: [...document.querySelectorAll('.print__frame')].map((f) => { const cs = getComputedStyle(f); return [cs.filter, cs.opacity]; }),
        counter: document.querySelector('[data-print-count]').hidden,
      }));
      expect([st.pjjs, st.roll], 'pj-js on, the module held').toEqual([true, false]);
      expect(st.frames.length).toBe(12);
      for (const [filter, opacity] of st.frames) {
        if (reduced) expect([filter, opacity], 'calm: underexposed is unseen').toEqual(['none', '0']);
        else expect(filter, 'underexposed: -3 EV behind the blur').toMatch(/brightness\(0\.125\).*blur\(8px\)/);
      }
      expect(st.counter, 'the counter waits hidden').toBe(true);
      release(routes);
      await page.waitForFunction(() => document.documentElement.hasAttribute('data-roll'), null, { timeout: 10000 });
      if (reduced) {
        // the dim (f02) must not show a print still to expose: the cold calm rule outranks it
        await centrePrint(page, 3);
        await page.waitForFunction(() => document.querySelector('.roll[data-dim]')?.dataset.focus === '3', null, { timeout: 3000 });
        const waiting = await page.evaluate(() => [...document.querySelectorAll('.print:not(.is-exp) .print__frame')].map((f) => getComputedStyle(f).opacity));
        expect(waiting.length, 'prints still to expose').toBeGreaterThan(0);
        expect(waiting, 'calm, under the dim: a print still to expose stays unseen').toEqual(waiting.map(() => '0'));
      }
    } finally {
      release(routes);
      await ctx.close();
    }
    // a module that fails to load: the page falls back to its prints as they are
    const fctx = await context(browser, browserName, DESK, { reduced });
    const fp = await fctx.newPage();
    try {
      await fp.route(MODULE, (r) => r.abort());
      await fp.goto(`${base()}/work/project-06/?vf-test`, { waitUntil: 'domcontentloaded' });
      await fp.waitForFunction(() => !document.documentElement.classList.contains('pj-js'), null, { timeout: 8000 });
      const lit = await fp.evaluate(() => [...document.querySelectorAll('.print__frame')].map((f) => { const cs = getComputedStyle(f); return `${cs.filter} ${cs.opacity}`; }));
      expect(lit, 'a failed module: the prints lit').toEqual(lit.map(() => 'none 1'));
    } finally {
      await fctx.close();
    }
  });

  // f16: the first print, sampled every frame from its first paint through the module landing: its exposure only rises
  for (const reduced of [false, true]) test(`the first print never steps from lit to dark as the module lands${reduced ? ' (calm)' : ''}`, async ({ own: browser, browserName }) => {
    const SAMPLER = `(() => {
      window.__s = [];
      const tick = () => {
        const f = document.querySelector('#print-01 .print__frame');
        if (f) { const cs = getComputedStyle(f); window.__s.push([cs.filter, cs.opacity]); }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })();`;
    const ctx = await context(browser, browserName, DESK, { reduced, init: [SAMPLER] });
    const page = await ctx.newPage();
    let routes = [];
    try {
      routes = await held(page, 'project-06');
      await page.waitForTimeout(1500);
      release(routes);
      await page.waitForFunction(() => document.querySelector('#print-01')?.classList.contains('is-exp'), null, { timeout: 10000 });
      // sampled for 1.2 s from the expose at least, and read once the expose (0.6 s, calm 0.2 s) has landed on the frame
      // sampled last (a slow CI engine's long frames hold GSAP's clock past a fixed window)
      await page.waitForTimeout(1200);
      await landed(page, () => { const [f, o] = window.__s.at(-1) ?? ['', '0']; return Number(o) * Number(/brightness\(([\d.]+)\)/.exec(f)?.[1] ?? 1); }, (x) => x > 0.99);
      // exposure: opacity times brightness ('none' is 1)
      const s = (await page.evaluate(() => window.__s)).map(([f, o]) => Number(o) * Number(/brightness\(([\d.]+)\)/.exec(f)?.[1] ?? 1));
      expect(s.length, 'frames sampled').toBeGreaterThan(10);
      expect(s[0], 'the first paint is underexposed').toBeLessThan(0.2);
      const drops = s.map((v, i) => (i && v < s[i - 1] - 0.01 ? `${i}: ${s[i - 1].toFixed(3)} -> ${v.toFixed(3)}` : null)).filter(Boolean);
      expect(drops, 'a step down in exposure').toEqual([]);
      expect(s.at(-1), 'exposed in the end').toBeGreaterThan(0.99);
    } finally {
      release(routes);
      await ctx.close();
    }
  });
});

test.describe('A7 the cold page while its module loads (fix-pass B1)', () => {
  // f14: a 4 s timer took .pj-js off a page whose module was only slow: the header jumped to its no-JS layout (a layout
  // shift) and the module then enhanced a page without .pj-js. Only a module that fails to load falls back now.
  const head = (page) => page.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('.pj__head'));
    return { pjjs: document.documentElement.classList.contains('pj-js'), roll: document.documentElement.hasAttribute('data-roll'), minHeight: cs.minHeight, paddingBottom: cs.paddingBottom };
  });
  const SHIFTS = `(() => { window.__ls = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls.push({ t: e.startTime, v: e.value }); }).observe({ type: 'layout-shift', buffered: true }); } catch {} })();`;

  for (const [label, profile] of [['phone', PHONE], ['desk', DESK]]) test(`slow module: the layout never changes on a timer (${label})`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, profile, { init: [SHIFTS] });
    const page = await ctx.newPage();
    let release = () => {};
    const gate = new Promise((r) => { release = r; });
    try {
      // a real wait, no page.clock: a faked clock would slow GSAP and the module too
      await page.route(MODULE, async (r) => { await gate; await r.continue().catch(() => {}); });
      await page.goto(`${base()}/work/project-06/?vf-test`, { waitUntil: 'commit' }); // the held module holds DOMContentLoaded and load
      await page.waitForSelector('.pj__head', { state: 'visible' });
      await page.waitForTimeout(4600);
      const st = await head(page);
      expect([st.pjjs, st.roll], 'past 4 s, the module still loading: pj-js holds').toEqual([true, false]);
      expect(st.minHeight, 'the enhanced header (not the no-JS min-height 0)').not.toBe('0px');
      expect(st.paddingBottom, 'the enhanced header (not the no-JS 48 px)').not.toBe('48px');
      const at = await page.evaluate(() => performance.now());
      release();
      await page.waitForFunction(() => document.documentElement.hasAttribute('data-roll'), null, { timeout: 15000 });
      expect((await head(page)).pjjs, 'the module enhanced a pj-js page').toBe(true);
      if (browserName === 'chromium') {
        // WebKit has no layout-shift entries; the module's own landing is cls-gl.spec's
        const shifts = await page.evaluate((t) => window.__ls.filter((e) => e.t >= 3900 && e.t <= t), at);
        expect(shifts, 'layout shifts from 3.9 s until the module came').toEqual([]);
      }
    } finally {
      release();
      await ctx.close();
    }
  });

  test('module failure still falls back to the plain header', async ({ own: browser, browserName }) => {
    for (const profile of [PHONE, DESK]) {
      const ctx = await context(browser, browserName, profile);
      const page = await ctx.newPage();
      try {
        await page.route(MODULE, (r) => r.abort());
        await page.goto(`${base()}/work/project-06/?vf-test`, { waitUntil: 'domcontentloaded' });
        // not under 5 s: before f14 the 4 s timer was the way down
        await page.waitForFunction(() => !document.documentElement.classList.contains('pj-js'), null, { timeout: 8000 });
        const st = await head(page);
        expect([st.minHeight, st.paddingBottom], `the no-JS header at ${profile.viewport.width}`).toEqual(['0px', '48px']);
      } finally {
        await ctx.close();
      }
    }
  });
});

test.describe('A9 keyboard focus (fix-pass B1)', () => {
  // f08: a print that takes keyboard focus (a Tab stop, the open view's Tab trap, Esc from playback) never took the AF
  // focus: its ring was drawn dimmed while the brackets and the counter stayed on the centre-line print
  for (const place of ['cold', 'open']) test(`keyboard to focus: a Tab stop on a print takes the brackets, full brightness and the counter; Enter opens that print (${place})`, async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    const focusOf = () => page.evaluate(() => document.querySelector('.roll').dataset.focus);
    const pad = (n) => String(n).padStart(2, '0');
    /** Print 5 on the centre line, the view still (as the hover row settles it). */
    const settle = async () => {
      await centrePrint(page, 5);
      await page.waitForFunction(() => document.querySelector('.roll')?.dataset.focus === '5', null, { timeout: 3000 });
      await page.waitForFunction(() => document.fonts.status === 'loaded', null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(700);
      for (let k = 0, prev = -1; k < 20; k++) {
        const y = await page.evaluate(() => (document.querySelector('.proj:not([hidden]) .proj__col') ?? document.scrollingElement).scrollTop);
        if (y === prev) break;
        prev = y;
        await page.waitForTimeout(150);
      }
    };
    /** Print n's state: AF focus, its frame's and image's dim, the brackets on it, the counter. Read once it has landed
     *  (the brackets' glide, the frame's opacity transition and the image's saturation tween, 0.24 s each; lib.mjs
     *  `landed`: each frame, given up only after 60 frames and 2 s both): a fixed wait read them mid-flight on CI's
     *  WebKit, whose frames can run past GSAP's 500 ms lag-smoothing threshold (a tween then moves 33 ms a frame). */
    const stateOf = (n) => landed(page, (k) => {
      const p = document.querySelector(`.print[data-print="${k}"]`), a = document.querySelector('.roll__af');
      const r = p.getBoundingClientRect(), q = a.getBoundingClientRect();
      return { focused: p.hasAttribute('data-focus'), frame: getComputedStyle(p.querySelector('.print__frame')).opacity, img: getComputedStyle(p.querySelector('.print__img')).filter, af: Math.max(Math.abs(r.left - q.left), Math.abs(r.top - q.top)), counter: document.querySelector('[data-print-count]').textContent };
    }, (s) => s.focused && s.frame === '1' && !/saturate\(0\./.test(s.img) && s.af <= 2, { arg: n });
    try {
      if (place === 'cold') await cold(page, 'project-06');
      else { await home(page); await toFrame(page, 5); await page.keyboard.press('Enter'); await untilState(page, 'open', 5); }
      // keyboard modality, then print 5 on the centre line again
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await settle();
      // Part A, no scroll: a script focus on another print in view (as the Tab trap and the Esc return focus a print)
      const other = await page.evaluate(() => {
        for (const p of document.querySelectorAll('.print')) {
          if (p.dataset.print === '5') continue;
          const r = p.querySelector('.print__frame').getBoundingClientRect();
          const top = Math.max(r.top, 120), bottom = Math.min(r.bottom, innerHeight - 10);
          if (bottom - top > 60) return { n: p.dataset.print };
        }
        return null;
      });
      expect(other, `${place}: a second print in view`).not.toBeNull();
      await page.evaluate((n) => document.querySelector(`.print[data-print="${n}"] .print__a`).focus({ preventScroll: true }), other.n);
      expect(await page.evaluate((n) => document.querySelector(`.print[data-print="${n}"] .print__a`).matches(':focus-visible'), other.n), `${place}: the script focus after a key is :focus-visible in ${browserName}`).toBe(true);
      await expect.poll(focusOf, { message: `${place}: keyboard focus moves the AF focus to print ${other.n}`, timeout: 1000 }).toBe(other.n);
      await page.waitForTimeout(400);
      const a = await stateOf(other.n);
      expect([a.focused, a.frame], `${place}: the focused print at full brightness`).toEqual([true, '1']);
      expect(a.img, `${place}: not desaturated`).not.toBe('saturate(0.4)');
      expect(a.af, `${place}: the brackets frame it`).toBeLessThanOrEqual(2);
      expect(a.counter).toBe(`${pad(other.n)} / 12`);
      // Part B: the real Tab and its scroll into view (an invariant: the HUD names the print the Tab reached). WebKit's
      // Tab skips links (Safari's default) where no trap moves focus (the cold page): there the next print's link is
      // focused by script, which scrolls it into view as a Tab stop does
      let n = null;
      for (let k = 0; k < 10 && !n; k++) {
        await page.keyboard.press('Tab');
        const at = await page.evaluate(() => document.activeElement?.closest('.print')?.dataset.print ?? null);
        if (at && at !== other.n) n = at;
      }
      if (!n && browserName === 'webkit' && place === 'cold') {
        n = String(Number(other.n) + 1);
        await page.evaluate((k) => document.querySelector(`.print[data-print="${k}"] .print__a`).focus(), n);
      }
      expect(n, `${place}: Tab reaches another print`).not.toBeNull();
      await page.waitForTimeout(600);
      const b = await stateOf(n);
      expect(await focusOf(), `${place}: the AF focus is the Tab stop's print`).toBe(n);
      expect(b.af, `${place}: the brackets frame print ${n}`).toBeLessThanOrEqual(2);
      expect(b.counter).toBe(`${pad(n)} / 12`);
      await page.keyboard.press('Enter');
      await expect.poll(() => page.evaluate(() => location.hash), { message: `${place}: Enter opens the print the HUD names`, timeout: 3000 }).toBe(`#print-${pad(n)}`);
    } finally {
      await ctx.close();
    }
  });
});

test.describe('A1 the print\'s accessible name (fix-pass B1)', () => {
  // f01: the link's aria-label overrode its content, so the image's alt never reached the roll's names. Playwright's
  // accessible-name reading is its own, the same in both engines: the dist test is the primary guard
  test('the print link is named by the image\'s alt, then "Print NN of MM, <kind>: open in playback"', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    try {
      for (const slug of ['project-01', 'project-02']) {
        await cold(page, slug);
        const figs = page.locator('.print');
        const n = await figs.count();
        expect(n, `${slug}: prints`).toBeGreaterThan(0);
        for (let k = 0; k < n; k++) {
          const fig = figs.nth(k);
          const link = fig.locator('.print__a');
          const alt = (await fig.locator('img.print__img').count()) ? await fig.locator('img.print__img').getAttribute('alt') : '';
          if (alt) await expect(link, `${slug} #${k + 1}: the alt in the name`).toHaveAccessibleName(new RegExp(alt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
          await expect(link, `${slug} #${k + 1}: the action in the name`).toHaveAccessibleName(/Print \d\d of \d\d, .*open in playback/);
        }
      }
    } finally {
      await ctx.close();
    }
  });
});

// fix-pass B2
// f30: in forced colours the fixed bar keeps an opaque backing (the article no longer prints through it) and the play mark
// stays a triangle (a CSS border triangle's transparent borders would be forced to a solid block).
test('forced colours: the bar is backed and the play mark is a triangle', async ({ own: browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'forced-colors emulation is Chromium only');
  const ctx = await context(browser, browserName, DESK);
  const page = await ctx.newPage();
  try {
    await page.emulateMedia({ forcedColors: 'active' });
    await cold(page, 'project-02');
    const s = await page.evaluate(() => {
      const alpha = (c) => { const p = (/rgba?\(([^)]+)\)/.exec(c)?.[1] || '').split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? Number(p[3]) : 1; };
      const bar = getComputedStyle(document.querySelector('.pj-bar'));
      const play = document.querySelector('.print__play');
      const a = getComputedStyle(play, '::after');
      const sel = [...document.styleSheets].flatMap((sh) => { try { return [...sh.cssRules]; } catch { return []; } })
        .filter((r) => r instanceof CSSMediaRule && r.conditionText.includes('forced-colors')).flatMap((r) => [...r.cssRules].map((x) => x.selectorText || ''));
      return {
        fc: matchMedia('(forced-colors: active)').matches, barA: alpha(bar.backgroundColor), barImg: bar.backgroundImage,
        playFca: getComputedStyle(play).forcedColorAdjust, afterFca: a.forcedColorAdjust,
        borders: [alpha(a.borderTopColor), alpha(a.borderBottomColor), alpha(a.borderLeftColor)], sel,
      };
    });
    expect(s.fc, 'forced colours are on (the row is not vacuous)').toBe(true);
    expect(s.barA, 'the bar has an opaque backing').toBe(1);
    expect(s.barImg, 'and no gradient over it').toBe('none');
    expect(s.afterFca, "the play mark's triangle keeps its own colours").toBe('none');
    expect(s.playFca, 'the play box itself still follows the palette').toBe('auto');
    expect(s.borders, 'the triangle: top and bottom borders clear, the left one drawn').toEqual([0, 0, 1]);
    expect(s.sel.some((x) => x.includes('.pj-bar')) && s.sel.some((x) => x.includes('.print__play::after')), `a forced-colors block covers both (${s.sel.join(' | ')})`).toBe(true);
  } finally {
    await ctx.close();
  }
});

// fix-pass B5
// f28: the sizes attribute carries the height cap, min(width, 80vh x aspect), as the frame does, so the browser never
// takes a rung wider than the frame needs. Project 06's first print is its auto hero (1920 x 1200: widthFrac 1, aspect
// 1.6). At 1440 x 540, DPR 1, its frame is min(1384, 0.8 x 540 x 1.6) = 691 px and the 800 rung is the one; a sizes
// without the cap asks for 1384 px, which takes 1280 in Chromium and 1920 in an engine that takes the first candidate
// at or above the density.
test.describe('A7 f28 the height cap in sizes', () => {
  test('1440 x 540: the height-capped hero print loads its 800 rung', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, { ...DESK, viewport: { width: 1440, height: 540 } });
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      await page.waitForFunction(() => { const i = document.querySelector('img[data-lcp="print-1"]'); return i && i.complete && i.currentSrc; }, null, { timeout: 20000, polling: 50 });
      const r = await page.evaluate(() => {
        const i = document.querySelector('img[data-lcp="print-1"]');
        return { src: i.currentSrc, sizes: i.getAttribute('sizes'), frame: i.closest('.print').querySelector('.print__frame').getBoundingClientRect().width };
      });
      expect(Math.abs(r.frame - 0.8 * 540 * 1.6), `the frame is held by 80 svh (${r.frame} px)`).toBeLessThan(2);
      expect(r.src, `sizes="${r.sizes}"`).toMatch(/-first-800\.(avif|webp)$/);
    } finally {
      await ctx.close();
    }
  });
  // at 1440 x 900 the frame is 1152 px: 1280 fits it; without the cap both engines took 1920 (fix-pass B5 red run)
  test('1440 x 900: the hero print loads its 1280 rung, not 1920', async ({ own: browser, browserName }) => {
    const ctx = await context(browser, browserName, DESK);
    const page = await ctx.newPage();
    try {
      await cold(page, 'project-06');
      await page.waitForFunction(() => { const i = document.querySelector('img[data-lcp="print-1"]'); return i && i.complete && i.currentSrc; }, null, { timeout: 20000, polling: 50 });
      const r = await page.evaluate(() => { const i = document.querySelector('img[data-lcp="print-1"]'); return { src: i.currentSrc, sizes: i.getAttribute('sizes') }; });
      expect(r.src, `sizes="${r.sizes}"`).toMatch(/-first-1280\.(avif|webp)$/);
    } finally {
      await ctx.close();
    }
  });
});
