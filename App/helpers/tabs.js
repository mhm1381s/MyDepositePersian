function getActionSelectTab({ setTabsState }) {
    return (id) => {
        setTabsState(prev => ({ ...prev, activeId: id }))
    }
}
function getActionCloseTab({ setTabsState }) {
    return (id) => {
        setTabsState(prev => {
            const idx = prev.tabs.findIndex(t => t.id === id);
            if (idx < 0) return prev; 
            const nextActiveId =
                prev.activeId === id
                    ? (prev.tabs[idx + 1]?.id ?? prev.tabs[idx - 1]?.id ?? null)
                    : prev.activeId;
            const nextTabs = prev.tabs.filter(t => t.id !== id);
            const safeActiveId = nextTabs.some(t => t.id === nextActiveId)
                ? nextActiveId
                : (nextTabs[0]?.id ?? null);
            return { tabs: nextTabs, activeId: safeActiveId };
        });
    }
}
function openFliesListTagged({ filesList, setTabsState, selectedPack, setRefreshOpenTabs }) {
    setRefreshOpenTabs(false)
    if (selectedPack?.type === 'api-module') return;
    const toOpenNames = filesList
        ?.filter(f => f?.open === true || f?.oppend === true)
        ?.map(f => f.name) || [];
    if (toOpenNames.length === 0) {
        setTabsState({ tabs: [], activeId: null })
        return;
    }
    const ACTIVE_PICK = 'last'; 
    setTabsState(prev => {
        const existing = new Set(prev.tabs.map(t => t.id));
        const tabs = [...prev.tabs.filter(t => toOpenNames.includes(t.name))];
        for (const name of toOpenNames) {
            if (existing.has(name)) continue;
            const file = filesList.find(f => f.name === name);
            tabs.push({
                id: name,
                title: basename(name),
                path: file?.id,
            });
            existing.add(name);
        }
        if (tabs.length === prev.tabs.length) return prev;
        let activeId = prev.activeId;
        if (!activeId) {
            const candidate =
                ACTIVE_PICK === 'first' ? toOpenNames[0] : toOpenNames[toOpenNames.length - 1];
            activeId = candidate ?? prev.activeId ?? tabs[0]?.id ?? null;
        }
        return { tabs, activeId };
    });
}
