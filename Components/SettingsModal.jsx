function SettingsModal({ appStates, appActions }) {
    const { settingsOpen, setSettingsOpen } = appStates
    const { config, setConfig } = useConfig()
    const { fontSize, tabSize, uiTheme, vsTheme } = config
    const onClose = () => setSettingsOpen(false)

    if (!settingsOpen) return null;
    const modalBg = uiTheme === 'dark' ? 'bg-vscPanel text-vscText' : 'bg-white text-vscTextLight';
    const vscSideBg = uiTheme === 'dark' ? 'bg-vscSide' : 'bg-vscSideLight';

    const handleVsThemeChange = e => {
        const vsTheme = e.target.value
        setConfig(prev => {
            return ({ ...prev, vsTheme, uiTheme: vsTheme == 'vs' ? 'light' : 'dark' })
        })
    }

    const handleConfigChange = (key, value) => {
        setConfig(prev => {
            return ({ ...prev, [key]: value })
        })
    }


    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className={`rounded-lg p-6 w-80 ${modalBg}`}>
                <div className="flex justify-between mb-4">
                    <h2 className="text-lg">Settings</h2>
                    <button onClick={onClose}><MIcon name="close" /></button>
                </div>
                <div className="space-y-4 text-sm">
                    <div>
                        <label className="block mb-1">Theme</label>
                        <select className={`w-full p-2 rounded ${vscSideBg}`} value={vsTheme} onChange={handleVsThemeChange}>
                            <option value="vs-dark">vs-dark</option>
                            <option value="vs">vs (light)</option>
                            <option value="hc-black">hc-black</option>
                        </select>
                    </div>
                    <div>
                        <label className="block mb-1">Font Size</label>
                        <input type="number" className={`w-full p-2 rounded ${vscSideBg}`} value={fontSize} onChange={e => handleConfigChange('fontSize', Number(e.target.value))} />
                    </div>
                    <div>
                        <label className="block mb-1">Tab Size</label>
                        <input type="number" className={`w-full p-2 rounded ${vscSideBg}`} value={tabSize} onChange={e => handleConfigChange('tabSize', Number(e.target.value))} />
                    </div>
                </div>
            </div>
        </div>);
}


