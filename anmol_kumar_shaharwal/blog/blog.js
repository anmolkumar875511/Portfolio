document.addEventListener('DOMContentLoaded', () => {

  /* 1 — reading progress bar */
  const track = document.createElement('div');
  track.className = 'read-progress';
  const bar = document.createElement('div');
  bar.className = 'read-progress-bar';
  track.appendChild(bar);
  document.body.appendChild(track);

  function updateProgress() {
    const article = document.querySelector('article');
    if (!article) return;
    const rect = article.getBoundingClientRect();
    const total = article.offsetHeight - window.innerHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    const pct = total > 0 ? (scrolled / total) * 100 : 0;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* 2 — scroll-reveal for prose blocks */
  const revealSelector = '.prose > h2, .prose > h3, .prose > p, .prose > ul, .prose > ol, .diagram, .code-block, .callout, .cmp-table';
  const revealEls = document.querySelectorAll(revealSelector);
  revealEls.forEach(el => el.classList.add('reveal-el'));

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* 3 — floating table of contents, built from h2s inside .prose */
  const headings = document.querySelectorAll('.prose > h2');
  if (headings.length >= 3) {
    const toc = document.createElement('nav');
    toc.className = 'floating-toc';
    toc.setAttribute('aria-label', 'Table of contents');
    const list = document.createElement('ul');

    headings.forEach((h, i) => {
      const id = 'section-' + (i + 1);
      h.id = id;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + id;
      a.textContent = h.textContent.replace(/^\s*\d+\s*/, '').trim();
      li.appendChild(a);
      list.appendChild(li);
    });

    toc.appendChild(list);
    document.body.appendChild(toc);

    const tocLinks = Array.from(toc.querySelectorAll('a'));
    if ('IntersectionObserver' in window) {
      const headingObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const link = toc.querySelector(`a[href="#${entry.target.id}"]`);
          if (!link) return;
          if (entry.isIntersecting) {
            tocLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
          }
        });
      }, { rootMargin: '-15% 0px -65% 0px' });
      headings.forEach(h => headingObs.observe(h));
    }
  }

  /* 4 — copy-to-clipboard buttons on code blocks */
  document.querySelectorAll('.code-block').forEach(block => {
    const head = block.querySelector('.code-head');
    const code = block.querySelector('code');
    if (!head || !code) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'copy';
    btn.addEventListener('click', () => {
      const text = code.innerText;
      const done = () => {
        btn.textContent = 'copied';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'copy'; btn.classList.remove('copied'); }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
    head.appendChild(btn);
  });

  /* 5 — back-to-top button */
  const toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'back-to-top';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.textContent = '↑';
  document.body.appendChild(toTop);

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

});
