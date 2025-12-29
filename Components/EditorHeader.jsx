function EditorHeader({ appStates, appActions }) {
  const {
    currentFile,
    setRightSidebarState,
    selectedPack,
    setSelectedPack,
    filesList,
    setFilesList,
    tabsState,
    setTabsState,
    setBranchSwitcherOpen,
    setQuickOpen,
    setPaletteOpen
  } = appStates || {};

  const {
    diskOpenFolder,
    diskSavePackage,
    generateAgentsMds
  } = appActions || {};

  const configHook = useConfig();
  const config = configHook.config;
  const setConfig = configHook.setConfig;
  const sessionConfig = configHook.sessionConfig;
  const setSessionConfig = configHook.setSessionConfig;

  const uiTheme = config.uiTheme;
  const visibleTabOptionsBar = config.visibleTabOptionsBar;
  const visibleRightSidebar = sessionConfig.visibleRightSidebar;

  const toggleConfigItem = function (name, target) {
    const updater = function (prev) { return Object.assign({}, prev, { [name]: !prev[name] }); };
    if (target === 'session') setSessionConfig(updater);
    else setConfig(updater);
  };

  const currentBranch = selectedPack && selectedPack.type === 'api-module'
    ? (currentFile && (currentFile.personal || []).find(function (p, i) { return (p.rand_id ?? i) === currentFile.currentBranch; })) || null
    : (selectedPack && selectedPack.pack && (selectedPack.pack.personal || []).find(function (p) { return p.rand_id === selectedPack.currentBranch; })) || null;

  const headerBg = uiTheme === 'dark'
    ? 'bg-vscPanel text-vscText'
    : 'bg-vscPanelLight text-vscTextLight';
  const border = uiTheme === 'dark' ? 'border-vscBorder' : 'border-vscBorderLight';

  const btnClass = [
    'px-2 py-1 text-xs rounded flex items-center gap-1',
    uiTheme === 'dark'
      ? 'text-vscSubtle hover:bg-vscHover hover:text-vscAccent'
      : 'text-gray-700 hover:bg-vscHoverLight hover:text-vscAccent'
  ].join(' ');

  const headerClass = [
    'flex items-center justify-between px-2 py-1 text-xs',
    headerBg,
    'border-b',
    border
  ].join(' ');

  const closeAllTabs = function () {
    if (!tabsState || !tabsState.tabs || !tabsState.tabs.length) return;
    setTabsState({ tabs: [], activeId: null });
  };

  const runAction = async function () {
    // reserved for future "Run" integration
  };

  const branchClassBase = [
    'ml-2 rounded-full px-2 py-0.5 text-xs cursor-pointer max-w-xs truncate',
    'bg-vscSide'
  ].join(' ');
  const branchClass = branchClassBase + ' ' + border;

  const aiBarBtnClass = function (active) {
    return btnClass + (active ? ' text-yellow-500' : '');
  };

  const tabOptionsBtnClass = function (active) {
    return btnClass + (active ? ' text-yellow-500' : '');
  };

  return (
    React.createElement(
      'div',
      { className: headerClass },
      React.createElement(
        'div',
        { className: 'flex items-center gap-1' },
        React.createElement(
          'button',
          {
            title: 'Save',
            className: btnClass,
            onClick: function () {
              sendSelectedCode({
                selectedPack: selectedPack,
                setSelectedPack: setSelectedPack,
                filesList: filesList,
                setFilesList: setFilesList,
                tabsState: tabsState
              });
            }
          },
          React.createElement(MIcon, { name: 'save', className: 'text-base' })
        ),
        React.createElement(
          'button',
          {
            title: 'Run',
            className: btnClass,
            onClick: runAction
          },
          '▶ Run'
        ),
        diskOpenFolder && React.createElement(
          'button',
          {
            title: 'Open Folder',
            className: btnClass,
            onClick: diskOpenFolder
          },
          React.createElement(MIcon, { name: 'cloud_upload', className: 'text-base' })
        ),
        diskSavePackage && React.createElement(
          'button',
          {
            title: 'Save to Disk',
            className: btnClass,
            onClick: diskSavePackage
          },
          React.createElement(MIcon, { name: 'cloud_download', className: 'text-base' })
        ),
        generateAgentsMds && React.createElement(
          'button',
          {
            title: 'Generate agents.md',
            className: btnClass,
            onClick: generateAgentsMds
          },
          React.createElement(MIcon, { name: 'robot_2', className: 'text-base' })
        )
      ),

      currentBranch
        ? React.createElement(
            'div',
            {
              className: branchClass,
              onClick: function () {
                if (setBranchSwitcherOpen) setBranchSwitcherOpen(true);
              }
            },
            React.createElement(
              'span',
              { className: 'font-medium' },
              currentBranch.meta && currentBranch.meta.title
                ? currentBranch.meta.title
                : (typeof getDevUsersTitle === 'function' && currentBranch.groups && currentBranch.groups[0]
                    ? getDevUsersTitle(currentBranch.groups[0])
                    : 'Active branch')
            )
          )
        : React.createElement('div', { className: 'flex-1' }),

      React.createElement(
        'div',
        { className: 'flex items-center gap-1' },
        React.createElement(
          'button',
          {
            title: 'Close All Tabs',
            className: btnClass,
            onClick: closeAllTabs
          },
          React.createElement(MIcon, { name: 'tab_close', className: 'text-base' })
        ),
        React.createElement(
          'button',
          {
            title: 'Toggle Tab Options Bar',
            className: tabOptionsBtnClass(!!visibleTabOptionsBar),
            onClick: function () { toggleConfigItem('visibleTabOptionsBar'); }
          },
          React.createElement(MIcon, { name: 'tab_unselected', className: 'text-base' })
        ),
        React.createElement(
          'button',
          {
            title: 'Toggle AI Bar',
            className: aiBarBtnClass(!!visibleRightSidebar),
            onClick: function () { toggleConfigItem('visibleRightSidebar', 'session'); }
          },
          React.createElement(MIcon, { name: 'robot_2', className: 'text-base' })
        ),
        React.createElement(
          'button',
          {
            title: 'Toggle Command Palette',
            className: btnClass,
            onClick: function () { if (setPaletteOpen) setPaletteOpen(true); }
          },
          React.createElement(MIcon, { name: 'call_to_action', className: 'text-base' })
        ),
        React.createElement(
          'button',
          {
            title: 'Toggle Search',
            className: btnClass,
            onClick: function () { if (setQuickOpen) setQuickOpen(true); }
          },
          React.createElement(MIcon, { name: 'search', className: 'text-base' })
        )
      )
    )
  );
}
