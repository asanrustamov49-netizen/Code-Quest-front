/** Ключ темы в localStorage и скрипт, который ставит data-theme до первой отрисовки (без мигания). */
export const THEME_STORAGE_KEY = "codequest.theme";

export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`;
