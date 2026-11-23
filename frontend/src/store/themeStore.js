import { create } from 'zustand';

const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'dark';
  const saved = localStorage.getItem('neurallearn_theme');
  if (saved === 'dark' || saved === 'light') return saved;
  // Default to dark as requested by the user
  return 'dark';
};

const applyThemeToDOM = (theme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    root.style.colorScheme = 'light';
  }
  localStorage.setItem('neurallearn_theme', theme);
};

export const useThemeStore = create((set) => ({
  theme: getInitialTheme(),
  initTheme: () => {
    const t = getInitialTheme();
    applyThemeToDOM(t);
    set({ theme: t });
  },
  toggleTheme: () => {
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeToDOM(next);
      return { theme: next };
    });
  },
  setTheme: (theme) => {
    applyThemeToDOM(theme);
    set({ theme });
  },
}));

export default useThemeStore;
