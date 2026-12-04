{
  const root = document.documentElement;
  const storageKey = 'curex-clinic-theme';

  try {
    if (localStorage.getItem(storageKey) === 'dark') root.dataset.theme = 'dark';
  } catch {
    // The theme still works when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-toggle');

    function updateToggle() {
      const target = root.dataset.theme === 'light' ? 'dark' : 'light';
      const action = `Switch to ${target} theme`;
      toggle.setAttribute('aria-label', action);
      toggle.title = action;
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
