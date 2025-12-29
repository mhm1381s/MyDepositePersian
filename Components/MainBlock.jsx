function MainBlock({ appStates, appActions }) {
    const { currentFile, selectedPack, pendingMergeTask } = appStates


    return (
        <div className="flex-1 flex flex-col min-w-0">
            <EditorHeader
                appStates={appStates}
                appActions={appActions} />
            {pendingMergeTask ?
                <MergeApplyView
                    appStates={appStates}
                    appActions={appActions} />
                : (selectedPack?.type == 'api-module' ?
                    <>
                        <Tabs
                            appStates={appStates}
                            appActions={appActions} />
                        {currentFile?.currentBranch != undefined ?
                            <Editor
                                appStates={appStates}
                                appActions={appActions} />
                            : (!currentFile?.name ?
                                <div className="flex flex-1" /> :
                                <BranchTab
                                    appStates={appStates}
                                    appActions={appActions} />
                            )

                        }
                    </>
                    : (selectedPack?.currentBranch != undefined ?
                        <>
                            <Tabs
                                appStates={appStates}
                                appActions={appActions} />
                            <Editor
                                appStates={appStates}
                                appActions={appActions} />
                        </> :
                        <BranchTab
                            appStates={appStates}
                            appActions={appActions} />
                    )
                )
            }

            {}

            <StatusBar path={currentFile.id} />
        </div>
    )

}