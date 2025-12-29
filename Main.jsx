const PageMain = ({ appFeatures, pageFeatures }) => {
    useInPageRouter(pageFeatures.name, DC)
    return (
        <ConfigProvider init={{ tabSize: 4, fontSize: 14 }}>
            <App />
        </ConfigProvider>
    )
}