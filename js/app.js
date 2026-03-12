// js/app.js
import { Storage } from './storage.js';
import { Backup } from './backup.js';
import { UI } from './ui.js';
import { Editor } from './editor.js';

document.addEventListener('DOMContentLoaded', () => {
    // Estado da Aplicação
    let appData = Storage.load();
    let state = {
        bookId: null,
        chapterId: null,
        pageIndex: 0
    };

    // --- FUNÇÕES CENTRAIS ---

    const refreshUI = () => {
        UI.renderSidebar(appData.books, state.bookId, state.chapterId, selectBook, selectChapter);
        
        if (state.bookId && state.chapterId) {
            const book = appData.books.find(b => b.id === state.bookId);
            const chapter = book.chapters.find(c => c.id === state.chapterId);
            
            if (!chapter.pages || chapter.pages.length === 0) chapter.pages = [""];
            
            UI.updateEditorContent(chapter.title, chapter.pages[state.pageIndex], true);
            UI.updatePagination(state.pageIndex, chapter.pages.length);
        } else {
            UI.updateEditorContent('', '', false);
            UI.updatePagination(0, 0);
        }
    };

    // Substitua a função autoSave existente por esta:
    const autoSave = () => {
        if (!state.bookId || !state.chapterId) return;
        UI.setStatus("Saving...");
        
        const book = appData.books.find(b => b.id === state.bookId);
        const chapter = book.chapters.find(c => c.id === state.chapterId);

        chapter.title = UI.elements.chapterTitle.value;
        chapter.pages[state.pageIndex] = UI.elements.textEditor.innerHTML;

        // Salva os dados silenciosamente no navegador
        Storage.save(appData);
        
        // Atualiza apenas a barra lateral (para refletir mudanças de título), 
        // sem recarregar o editor de texto, preservando o seu cursor!
        UI.renderSidebar(appData.books, state.bookId, state.chapterId, selectBook, selectChapter);
        
        setTimeout(() => UI.setStatus("Saved"), 500);
    };

    // --- NAVEGAÇÃO ---

    const selectBook = (bookId) => {
        state.bookId = bookId;
        refreshUI();
    };

    const selectChapter = (bookId, chapterId) => {
        state.bookId = bookId;
        state.chapterId = chapterId;
        state.pageIndex = 0; // Volta pra pág 1 ao trocar de capítulo
        refreshUI();
    };

    // --- EVENTOS (Cliques nos Botões) ---

    document.getElementById('btn-new-book').addEventListener('click', () => {
        const title = prompt("Book title:");
        if (title) {
            const newBook = { id: 'b_' + Date.now(), title, chapters: [] };
            appData.books.push(newBook);
            Storage.save(appData);
            selectBook(newBook.id);
        }
    });

    document.getElementById('btn-new-chapter').addEventListener('click', () => {
        if (!state.bookId) return alert("Select a book first!");
        const title = prompt("Chapter title:");
        if (title) {
            const book = appData.books.find(b => b.id === state.bookId);
            const newChapter = { id: 'c_' + Date.now(), title, pages: [""] };
            book.chapters.push(newChapter);
            Storage.save(appData);
            selectChapter(state.bookId, newChapter.id);
        }
    });

    UI.elements.btnNextPage.addEventListener('click', () => {
        state.pageIndex++;
        refreshUI();
    });

    UI.elements.btnPrevPage.addEventListener('click', () => {
        state.pageIndex--;
        refreshUI();
    });

    UI.elements.btnNewPage.addEventListener('click', () => {
        const book = appData.books.find(b => b.id === state.bookId);
        const chapter = book.chapters.find(c => c.id === state.chapterId);
        chapter.pages.push(""); // Adiciona página vazia
        state.pageIndex = chapter.pages.length - 1; // Vai para a nova página
        Storage.save(appData);
        refreshUI();
    });

    // Backup & Restore
    document.getElementById('btn-export').addEventListener('click', () => Backup.export(appData));
    document.getElementById('btn-import').addEventListener('click', () => document.getElementById('file-import').click());
    document.getElementById('file-import').addEventListener('change', (e) => {
        Backup.import(e.target.files[0], (importedData) => {
            appData = importedData;
            Storage.save(appData);
            state = { bookId: null, chapterId: null, pageIndex: 0 };
            alert("Backup restored!");
            refreshUI();
        });
    });

    // --- ATALHOS DE TECLADO (F2 para Renomear) ---
    document.addEventListener('keydown', (e) => {
        // Verifica se a tecla pressionada foi o F2
        if (e.key === 'F2') {
            e.preventDefault(); // Evita o comportamento padrão do navegador
            
            // Renomeia o Capítulo se houver um selecionado
            if (state.chapterId) {
                const book = appData.books.find(b => b.id === state.bookId);
                const chapter = book.chapters.find(c => c.id === state.chapterId);
                const newTitle = prompt("Rename chapter:", chapter.title);
                
                if (newTitle && newTitle.trim() !== "") {
                    chapter.title = newTitle.trim();
                    Storage.save(appData);
                    refreshUI();
                }
            } 
            // Se não houver capítulo, mas houver um Livro selecionado, renomeia o Livro
            else if (state.bookId) {
                const book = appData.books.find(b => b.id === state.bookId);
                const newTitle = prompt("Rename book:", book.title);
                
                if (newTitle && newTitle.trim() !== "") {
                    book.title = newTitle.trim();
                    Storage.save(appData);
                    refreshUI();
                }
            }
        }
    });

    // --- LÓGICA DO MODO ESCURO / CLARO ---
    const btnTheme = document.getElementById('btn-theme');
    
    // Carrega o tema salvo
    let currentTheme = Storage.loadTheme();
    document.documentElement.setAttribute('data-theme', currentTheme);
    btnTheme.textContent = currentTheme === 'dark' ? '☀️' : '🌙';

    // Troca o tema ao clicar
    btnTheme.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        Storage.saveTheme(currentTheme);
        btnTheme.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    });

    // Inicializa o Editor (passando o autoSave para ele rodar quando o usuário digitar)
    Editor.init(() => {
        UI.setStatus("Typing...");
        autoSave();
    });

    // Inicia a aplicação
    refreshUI();
});