/** Ключи в localStorage и скрипт, который до первой отрисовки ставит на <html> тему и настройки внешнего вида (без мигания). */
export const THEME_STORAGE_KEY = "codequest.theme";
export const APPEARANCE_STORAGE_KEY = "codequest.appearance";
export const SIDEBAR_STORAGE_KEY = "codequest.sidebar";

export const THEME_INIT_SCRIPT = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t}catch(e){}try{var a=JSON.parse(localStorage.getItem("${APPEARANCE_STORAGE_KEY}")||"{}");for(var k in a){if(/^(accent|text|motion|cat|wash|brand|corners|contrast|links|codewrap|kbd|send|snow|density|speed|flake|garland)$/.test(k)&&typeof a[k]==="string"&&/^[a-z]+$/.test(a[k]))d.dataset[k]=a[k]}}catch(e){}try{if(localStorage.getItem("${SIDEBAR_STORAGE_KEY}")==="mini")d.dataset.sidebar="mini"}catch(e){}})();`;
