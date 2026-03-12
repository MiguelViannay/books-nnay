// js/ui.js
export const UI = {
    elements: {
        bookList: document.getElementById('book-list'),
        chapterTitle: document.getElementById('chapter-title-input'),
        textEditor: document.getElementById('main-text-editor'),
        saveStatus: document.getElementById('save-status'),
        pageIndicator: document.getElementById('page-indicator'),
        btnPrevPage: document.getElementById('btn-prev-page'),
        btnNextPage: document.getElementById('btn-next-page'),
        btnNewPage: document.getElementById('btn-new-page')
    },

    renderSidebar: (books, currentBookId, currentChapterId, onSelectBook, onSelectChapter) => {
        UI.elements.bookList.innerHTML = '';
        
        books.forEach(book => {
            const bookLi = document.createElement('li');
            bookLi.className = 'book-item';
            
            const titleSpan = document.createElement('span');
            titleSpan.className = `book-title ${currentBookId === book.id ? 'active' : ''}`;
            titleSpan.textContent = `📁 ${book.title}`;
            titleSpan.onclick = () => onSelectBook(book.id);
            bookLi.appendChild(titleSpan);

            const chapterUl = document.createElement('ul');
            chapterUl.className = 'chapter-list';
            
            book.chapters.forEach(chapter => {
                const chapterLi = document.createElement('li');
                chapterLi.className = `chapter-item ${currentChapterId === chapter.id ? 'active' : ''}`;
                chapterLi.textContent = `📝 ${chapter.title}`;
                chapterLi.onclick = (e) => {
                    e.stopPropagation();
                    onSelectChapter(book.id, chapter.id);
                };
                chapterUl.appendChild(chapterLi);
            });

            bookLi.appendChild(chapterUl);
            UI.elements.bookList.appendChild(bookLi);
        });
    },

    updateEditorContent: (title, htmlContent, isEnabled) => {
        UI.elements.chapterTitle.value = title || '';
        UI.elements.chapterTitle.disabled = !isEnabled;
        UI.elements.textEditor.innerHTML = htmlContent || '';
        UI.elements.textEditor.setAttribute('contenteditable', isEnabled ? 'true' : 'false');
    },

    updatePagination: (currentIndex, totalPages) => {
        UI.elements.pageIndicator.textContent = `Page ${currentIndex + 1} / ${totalPages}`;
        UI.elements.btnPrevPage.disabled = currentIndex === 0;
        UI.elements.btnNextPage.disabled = currentIndex >= totalPages - 1;
        UI.elements.btnNewPage.disabled = totalPages === 0; 
    },

    setStatus: (message) => {
        UI.elements.saveStatus.textContent = message;
    }
};