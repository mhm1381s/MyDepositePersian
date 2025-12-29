function App() {
    const [leftSidebarState, setLeftSidebarState] = useState(() => {
        const [repoName, repoType] = (clientStore.userSelectedReop?.name || '').split('/')
        const packName = clientStore.userSelectedPack?.name
        return { width: 280, visible: packName || repoType == 'api-module' ? 'filecodes' : 'repopacks' }
    });
    const [rightSidebarState, setRightSidebarState] = useState(() => {
        return { width: 280, visible: false, panel: 'patch' }
    });
    const [repoTree, setRepoTree] = useState(null);
    const [selectedRepo, setSelectedRepo] = useState(clientStore.userSelectedReop?.name || null)
    const [packsList, setPacksList] = useState(null);
    const [packTree, setPackTree] = useState(null);
    const [selectedPack, setSelectedPack] = useState(clientStore.userSelectedPack || null)
    const [selectedBranch, setSelectedBranch] = useState(null)
    const [filesList, setFilesList] = useState(null);
    const [fileNames, setFileNames] = useState([]);
    const [fileTree, setFileTree] = useState(null);
    const [historyList, setHistoryList] = useState(null);
    const [refreshOpenTabs, setRefreshOpenTabs] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [quickOpen, setQuickOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [branchSwitcherOpen, setBranchSwitcherOpen] = useState(false);
    const [tabsState, setTabsState] = useState({ tabs: [], activeId: null })
    const [compareTab, setCompareTab] = useState(null);
    const [diffInfo, setDiffInfo] = useState(null);
    const [pendingMergeTask, setPendingMergeTask] = useState(null);
    const { config, setConfig } = useConfig()
    const { uiTheme } = config
    const dirHandleRef = useRef(null);
    const themeClass = uiTheme === 'dark' ? 'bg-vscBg text-vscText' : 'bg-vscLightBg text-vscTextLight';
    const currentFile = filesList?.find(t => t.name === tabsState.activeId) || {};
    const appStates = {
        leftSidebarState, setLeftSidebarState,
        rightSidebarState, setRightSidebarState,
        filesList, setFilesList,
        fileNames, setFileNames,
        fileTree, setFileTree,
        historyList, setHistoryList,
        packsList, setPacksList,
        packTree, setPackTree,
        selectedPack, setSelectedPack,
        repoTree, setRepoTree,
        selectedRepo, setSelectedRepo,
        tabsState, setTabsState,
        settingsOpen, setSettingsOpen,
        selectedBranch, setSelectedBranch,
        branchSwitcherOpen, setBranchSwitcherOpen,
        paletteOpen, setPaletteOpen,
        quickOpen, setQuickOpen,
        compareTab, setCompareTab,
        diffInfo, setDiffInfo,
        refreshOpenTabs, setRefreshOpenTabs,
        currentFile,
        pendingMergeTask, setPendingMergeTask,
    }
    const selectTab = useCallback(getActionSelectTab(appStates), []);
    const closeAllTabs = () => setTabsState({ tabs: [], activeId: null })
    const closeTab = useCallback(getActionCloseTab(appStates), []);
    const openRepo = getActionOpenRepo(appStates, { closeAllTabs })
    const openPack = getActionOpenPack(appStates, { closeAllTabs })
    const openFile = getActionOpenFile(appStates)
    const generateAgentsMds = getActionGenerateAgentsMds(appStates, { openFile })
    const checkoutBranch = getActionCheckoutBranch(appStates);
    const startToMergeCodes = getActionStartToMergeCodes(appStates)
    const setProjectHandle = (handle) => { dirHandleRef.current = handle }
    const diskOpenFolder = getActionDiskOpenFolder(appStates, { setProjectHandle }, { dirHandleRef })
    const diskSavePackage = getActionDiskSavePackage(appStates, { setProjectHandle }, { dirHandleRef })
    useEffect(getActionInitMonacoEditor(), []);
    useEffect(getActionPreventHardReload(), []);
    useEffect(bindKeyBoardShortcuts(appStates), [filesList, tabsState]);
    useEffect(getActionUpdateFileNames(appStates), [filesList]);
    useEffect(() => { if (refreshOpenTabs) { openFliesListTagged(appStates) } }, [refreshOpenTabs]);
    const appActions = {
        openFile, openRepo, openPack, diskOpenFolder, diskSavePackage,
        closeTab, selectTab, generateAgentsMds, checkoutBranch,
        startToMergeCodes,
    }
    return (
        <div className={`${uiTheme} h-full`}>
            <div className={`h-full flex text-vscText ${themeClass}`}>
                <ActivityBar appStates={appStates} appActions={appActions} />
                <LeftSidebar appStates={appStates} appActions={appActions} />
                <MainBlock appStates={appStates} appActions={appActions} />
                <RightSidebar appStates={appStates} appActions={appActions} />
            </div>
            <SettingsModal appStates={appStates} appActions={appActions} />
            <QuickOpen appStates={appStates} appActions={appActions} />
            <CommandPalette appStates={appStates} appActions={appActions} />
            <QuickBranchSwitch appStates={appStates} appActions={appActions} />
            <DepositsApp_ai />
        </div>
    );
}