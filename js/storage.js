// js/storage.js
const STORAGE_KEY = 'books_nnay_data';
const THEME_KEY = 'books_nnay_theme'; // Nova chave para o tema

export const Storage = {
    load: () => {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : { books: [] };
    },
    save: (data) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },
    // Novas funções para o tema
    loadTheme: () => localStorage.getItem(THEME_KEY) || 'light',
    saveTheme: (theme) => localStorage.setItem(THEME_KEY, theme)
};