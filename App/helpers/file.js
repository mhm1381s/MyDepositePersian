function getActionOpenFile({ filesList, tabsState, setTabsState, setCompareTab, setDiffInfo }) {
    return (name, compare = false, isDiff = false) => {
        const selectedFile = filesList?.find(file => file.name === name);
        if (!selectedFile) return;
        const newTab = { id: name, title: basename(name), path: selectedFile.id };
        if (!compare) {
            setTabsState(prev => {
                if (!prev.tabs.find(t => t.id === newTab.id)) {
                    return {
                        tabs: [...prev.tabs.filter(t => t.id !== newTab.id), newTab],
                        activeId: newTab.id
                    };
                }
                return { ...prev, activeId: newTab.id };
            });
        }
        const activeFile = filesList?.find(f => f.name === tabsState.activeId) || null;
        const activeCode = activeFile ? (getFilesListItemCodeContent(activeFile) || '') : '';
        const selectedCode = getFilesListItemCodeContent(selectedFile) || '';
        if (compare) {
            setCompareTab({
                id: newTab.id,
                title: newTab.title,
                code: selectedCode
            });
            setDiffInfo(null);
            return;
        }
        if (isDiff) {
            setDiffInfo({
                original: activeCode,
                modified: selectedCode,
                title: `${activeFile?.name || 'current'} ⟷ ${newTab.title}`
            });
            setCompareTab(null);
            return;
        }
        setCompareTab(null);
        setDiffInfo(null);
    }
}
function getActionGenerateAgentsMds({ filesList, setFilesList }, { openFile }) {
    return ((folderPath = '') => {
        if (!Array.isArray(filesList) || !filesList.length) return
        const prefix = folderPath.endsWith('/') ? folderPath : folderPath + '/';
        const mdFiles = buildAgentsMarkdownChunks(
            filesList.filter(f => !folderPath || f.name.startsWith(prefix)),
            {
                includeExt: ['js', 'jsx', 'ts', 'tsx', 'json', 'css'],
                title: '# Project Code Snapshot (for AI agents)\n',
            }, folderPath);
        setFilesList(prev => upsertManyAgentsMd(prev, mdFiles, folderPath));
        const first = mdFiles[0]?.name;
        if (first) setTimeout(() => openFile(first.name), 500);
    })
}
function getActionUpdateFileNames({ filesList, setFileNames }) {
    return () => {
        setFileNames(prev => {
            if (!filesList?.length) return prev?.length === 0 ? prev : [];
            const names = filesList?.filter(f => f.type != 'folder')?.map(f => f.name)
            if (prev?.length !== names?.length) return names;
            for (const item of names) {
                if (!prev.includes(item)) return names;
            }
            return prev
        })
    }
}
