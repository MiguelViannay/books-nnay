// js/editor.js
export const Editor = {
    init: (onContentChange) => {
        const textEditor = document.getElementById('main-text-editor');
        const titleInput = document.getElementById('chapter-title-input');
        const fontSelector = document.getElementById('font-selector');
        const formatButtons = document.querySelectorAll('.editor-toolbar button');
        
        // 1. Aplica a Fonte Selecionada
        if (fontSelector) {
            fontSelector.addEventListener('change', (e) => {
                document.execCommand('fontName', false, e.target.value);
                textEditor.focus();
                onContentChange();
            });
        }

        // 2. Executa comandos de formatação (Bold, Italic, etc)
        formatButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const command = btn.dataset.command;
                const value = btn.dataset.value || null;
                document.execCommand(command, false, value);
                textEditor.focus();
                checkActiveFormats(); // Atualiza a cor do botão na hora
                onContentChange();
            });
        });

        // 3. Verifica formatação ativa para mudar a cor do botão
        const checkActiveFormats = () => {
            formatButtons.forEach(btn => {
                const command = btn.dataset.command;
                // document.queryCommandState verifica se o estilo está ativo onde o cursor está
                if (document.queryCommandState(command)) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            // Tenta atualizar o dropdown de fonte baseado em onde o cursor está
            if (fontSelector) {
                const activeFont = document.queryCommandValue('fontName');
                if (activeFont) {
                    // Remove aspas que o navegador costuma adicionar
                    const cleanFontName = activeFont.replace(/['"]/g, ''); 
                    
                    // Procura a opção no select que corresponde à fonte atual
                    Array.from(fontSelector.options).forEach(option => {
                        if (option.value.includes(cleanFontName)) {
                            fontSelector.value = option.value;
                        }
                    });
                }
            }
        };

        // Verifica o botão ativo ao clicar ou navegar com as setas do teclado
        textEditor.addEventListener('keyup', checkActiveFormats);
        textEditor.addEventListener('mouseup', checkActiveFormats);
        textEditor.addEventListener('click', checkActiveFormats);

        // 4. Salva automaticamente ao digitar
        let typingTimer;
        const handleInput = () => {
            clearTimeout(typingTimer);
            typingTimer = setTimeout(onContentChange, 800);
            checkActiveFormats();
        };

        textEditor.addEventListener('input', handleInput);
        titleInput.addEventListener('input', handleInput);
    }
};