function getActionOpenRepo(
    { setSelectedRepo, setFilesList, setPacksList, setSelectedPack, setLeftSidebarState },
    { closeAllTabs }
) {
    return (async (repoName) => {
        clientStore.userSelectedReop = { name: repoName }
        setSelectedRepo(repoName)
        closeAllTabs()
        setFilesList(null)
        setPacksList(null)
        const [repo, type] = repoName.split('/')
        if (type == 'api-module') {
            clientStore.userSelectedPack = { name: repoName, repo, type }
            setSelectedPack({ name: repoName, repo, type })
            setLeftSidebarState(prev => ({ ...prev, visible: 'filecodes' }))
        } else {
            setSelectedPack(null)
            setLeftSidebarState(prev => ({ ...prev, visible: 'repopacks' }))
        }
    })
}
