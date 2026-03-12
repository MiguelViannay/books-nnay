// js/backup.js
export const Backup = {
    export: (data) => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `books_nnay_backup_${new Date().getTime()}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    },

    import: (file, onSuccessCallback) => {
        if (!file) return;
        const fileReader = new FileReader();
        fileReader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (importedData && importedData.books) {
                    onSuccessCallback(importedData);
                } else {
                    alert("Invalid backup file format.");
                }
            } catch (error) {
                alert("Error reading backup file.");
            }
        };
        fileReader.readAsText(file);
    }
};