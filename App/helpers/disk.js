function getActionDiskOpenFolder({ filesList, setFilesList }, { setProjectHandle }, { dirHandleRef }) {
    return (async () => {
        if (!dirHandleRef.current) {
            const dirHandle = await getProjectFolderHandle();
            if (!dirHandle) {
                alert('No folder selected');
                return;
            }
            setProjectHandle(dirHandle)
        }
        const list = await scanDir(dirHandleRef.current, '');
        if (list) {
            const files = list.filter(f => f.type == 'file')
            for (let i in files) {
                const entry = filesList.find(item => item.name == files[i].name) || {}
                files[i] = { ...files[i], ...entry }
                files[i].code = await readEntryContent(files[i])
            }
            setFilesList(files);
        }
    })
}
function getActionDiskSavePackage({ filesList }, { setProjectHandle }, { dirHandleRef }) {
    return (async () => {
        if (!dirHandleRef.current) {
            const dirHandle = await getProjectFolderHandle();
            if (!dirHandle) {
                alert('No folder selected');
                return;
            }
            setProjectHandle(dirHandle)
        }
        await saveFilesListStatesToStorage(filesList, dirHandleRef.current)
    })
}
