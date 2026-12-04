{
  const root = document.documentElement;
  const storageKey = 'curex-clinic-theme';

  try {
    if (localStorage.getItem(storageKey) === 'light') root.dataset.theme = 'light';
  } catch {
    // The theme still works when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-toggle');

    function updateToggle() {
      const dark = root.dataset.theme === 'dark';
      toggle.setAttribute('aria-checked', String(dark));
      toggle.title = `Switch to ${dark ? 'light' : 'dark'} theme`;
    }

    toggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = theme;
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // Keep the current choice for this page without saving it.
      }
      updateToggle();
    });

    updateToggle();
    toggle.hidden = false;
  });
}
