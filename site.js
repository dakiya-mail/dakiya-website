// The theme chosen here, else the system's. Set before the page draws, so it does not flash.
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const dark = () => (root.dataset.theme ?? (system.matches ? 'dark' : 'light')) === 'dark';
try {
  const kept = localStorage.getItem('theme');
  if (kept === 'dark' || kept === 'light') root.dataset.theme = kept;
} catch {
  // Without storage the choice lasts until the page is left.
}

document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('theme');
  // The button names what it changes the page to.
  const name = () => (button.textContent = dark() ? 'Show light' : 'Show dark');
  button.hidden = false;
  const change = () => {
    root.dataset.theme = dark() ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset.theme);
    } catch {
      // As above.
    }
    name();
  };
  button.addEventListener('click', () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
    const at = button.getBoundingClientRect();
    const x = at.x + at.width / 2;
    const y = at.y + at.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document
      .startViewTransition(change)
      .ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }))
      .catch(() => undefined);
  });
  system.addEventListener('change', name);
  name();

  const split = document.getElementById('split');
  const range = split.querySelector('input');
  range.addEventListener('input', () => split.style.setProperty('--at', `${range.value}%`));

  // A picture pressed opens whole, in the page's theme.
  const full = document.getElementById('full');
  const shown = full.querySelector('img');
  for (const pic of document.querySelectorAll('.pic')) {
    pic.addEventListener('click', () => {
      const from = pic.querySelector(dark() ? '.d' : '.l');
      shown.src = from.src;
      shown.alt = from.alt;
      full.showModal();
    });
  }
  full.addEventListener('click', () => full.close());

  const copy = document.getElementById('copy');
  copy.hidden = !navigator.clipboard;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById('lines').textContent);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Could not copy';
    }
    setTimeout(() => (copy.textContent = 'Copy'), 2000);
  });
});
