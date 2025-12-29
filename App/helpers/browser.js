function getActionPreventHardReload() {
    return () => {
        const onBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = ""; 
            return "";
        };
        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }
}
function getActionPreventAccidentalReload() {
    return () => {
        const onKey = (e) => {
            const meta = e.metaKey || e.ctrlKey;
            const isReloadCombo = (meta && e.key.toLowerCase() === 'r') || e.key === 'F5';
            if (isReloadCombo) {
                e.preventDefault();
                showPopup?.({
                    title: 'Unsaved changes',
                    text: 'You have unsaved changes. Save first (Ctrl/⌘+S) or run “Save All” from Command Palette.'
                });
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }
}
