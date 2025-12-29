function getActionInitMonacoEditor() {
    return () => { }
}
function getActionStartToMergeCodes({ pendingMergeTask, setPendingMergeTask }) {
    return (changes) => {
        console.log(changes)
        setPendingMergeTask(changes)
    }
}
