(() => {
  const root = document.getElementById('experience');
  if (!root) return;
  const viewport = root.querySelector('.st-scroll');
  const content = root.querySelector('.st-content');
  const items = [...root.querySelectorAll('li')];
  const track = root.querySelector('.st-track');
  const beam = root.querySelector('.st-beam');
  const button = root.querySelector('.st-expand');
  const hint = root.querySelector('.st-hint');
  let expanded = false;
  let scheduled = false;

  function update() {
    scheduled = false;
    const top = content.getBoundingClientRect().top;
    const centers = items.map(item => {
      const rect = item.querySelector('.ad-node').getBoundingClientRect();
      return rect.top + rect.height / 2 - top;
    });
    const length = centers[centers.length - 1] - centers[0];
    const maxScroll = viewport.scrollHeight - viewport.clientHeight;
    const progress = maxScroll > 0 ? Math.max(0, Math.min(1, viewport.scrollTop / maxScroll)) : 1;
    const fill = Math.min(length, 32 + progress * Math.max(0, length - 32));
    track.style.top = centers[0] + 'px';
    track.style.height = length + 'px';
    beam.style.height = fill + 'px';
    const tip = centers[0] + fill;
    let active = 0;
    centers.forEach((center, i) => { if (center <= tip + 1) active = i; });
    items.forEach((item, i) => {
      item.dataset.reached = String(centers[i] <= tip + 1);
      item.dataset.active = String(!expanded && i === active);
    });
    hint.textContent = expanded ? 'All entries shown' : progress >= 0.995 ? 'Scroll back ↑' : 'Scroll to explore ↓';
  }

  function scheduleUpdate() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }

  root.classList.add('is-enhanced');
  button.hidden = false;
  hint.hidden = false;
  button.addEventListener('click', () => {
    const buttonTop = button.getBoundingClientRect().top;
    expanded = !expanded;
    root.classList.toggle('is-expanded', expanded);
    button.textContent = expanded ? 'Collapse' : 'View all';
    button.setAttribute('aria-expanded', String(expanded));
    update();
    // Keep the footer control in view when collapsing from the end of the timeline.
    if (!expanded) window.scrollBy(0, button.getBoundingClientRect().top - buttonTop);
  });
  viewport.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(content);
    observer.observe(viewport);
  }
  update();
})();
