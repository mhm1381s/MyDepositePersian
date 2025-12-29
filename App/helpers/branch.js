function getActionCheckoutBranch({ selectedPack, setSelectedPack, filesList, setFilesList, tabsState }) {
    return ((branch, indexHint) => {
        if (!selectedPack) return;
        if (selectedPack.type === 'api-module') {
            const currentFile = filesList?.find(t => t.name === tabsState.activeId) || {};
            if (!currentFile?.name) return;
            const nextKey = branch?.rand_id ?? indexHint; 
            setFilesList(prev => {
                const next = [...prev];
                const f = next.find(x => x.name === currentFile.name);
                if (f) {
                    f.currentBranch = nextKey;
                    f.code = undefined;
                }
                return next;
            });
        } else {
            const randId = branch?.rand_id;
            if (!randId) return;
            clientStore.userSelectedPack = { ...selectedPack, pack: undefined, currentBranch: randId };
            setSelectedPack(prev => ({ ...prev, currentBranch: randId }));
            const list = (branch.content?.content || []).map(item => ({ ...item, kind: 'file' }));
            setFilesList(list);
        }
    })
}
