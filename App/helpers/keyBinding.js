function bindKeyBoardShortcuts({ setBranchSwitcherOpen, setQuickOpen, setPaletteOpen }) {
    return () => {
        const onKey = (e) => {
            const meta = e.ctrlKey || e.metaKey;
            if (meta && e.key.toLowerCase() === 'k' && !e.shiftKey) { e.preventDefault(); setBranchSwitcherOpen(true); }
            if (meta && e.key.toLowerCase() === 'p' && !e.shiftKey) { e.preventDefault(); setQuickOpen(true); }
            if (meta && e.key.toLowerCase() === 'p' && e.shiftKey) { e.preventDefault(); setPaletteOpen(true); }
            if (meta && e.key.toLowerCase() === 's') { e.preventDefault();  }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }
}
