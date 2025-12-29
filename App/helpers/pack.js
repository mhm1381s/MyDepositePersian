function getActionOpenPack(
    { packsList, selectedRepo, setSelectedPack, setFilesList, setLeftSidebarState },
    { closeAllTabs }
) {
    return (async (packName) => {
        const packMeta = packsList.find(p => p.name == packName)
        if (!packMeta) return
        clientStore.userSelectedPack = { name: packName, repo: selectedRepo, id: packMeta.id }
        setSelectedPack(packMeta)
        closeAllTabs()
        setFilesList(null)
        setLeftSidebarState(prev => ({ ...prev, visible: 'filecodes' }))
    })
}
