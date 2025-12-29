import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {Chart} from 'parham/lib/components/report/ChartJs';
import { Switch, Route, useLocation, useParams, useRouteMatch, BrowserRouter, Link, useHistory } from 'react-router-dom';
import { useTranslation } from 'parham/lib/packs/translate';
import DC, { useDataProvider, fetchDs, sendFr } from 'parham/lib/packs/data-context'
import { useInPageRouter } from 'parham/lib/packs/in-page-router'
import { LoadingOval } from 'parsa/lib/components/common/LoadingOval';
import { ConfigProvider, useConfig } from 'parham/lib/components/common/ConfigProvider';
import { showPopup } from 'develop/components/Popup';
import { 
    pathJoin,
    basename,
    scanDir,
    getFilesListItemCodeContent,
    readEntryContent,
    getProjectFolderHandle,
    saveFilesListStatesToStorage,
    loadCss, loadScript, getDevUsersTitle, clientStore, config, MIcon
} from 'raya-bootcamp/second-editor/Foundation';
import { RightSidebar, buildAgentsMarkdownChunks, upsertManyAgentsMd } from 'raya-bootcamp/second-editor/AISuite';
import { BranchTab, QuickBranchSwitch, sendSelectedCode } from 'raya-bootcamp/second-editor/Branches';
import { Editor, MergeApplyView, StatusBar } from 'raya-bootcamp/second-editor/Editor';
import { ActivityBar, LeftSidebar, QuickOpen, CommandPalette } from 'raya-bootcamp/second-editor/Explorer';


import * as React from 'react';



document.body.className = 'rtl-lang fa-font';



loadCss('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
loadCss('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css');
loadScript('editorii_tailwind_cdn', 'https://edus.ir/edus-assets/libs/tailwindcss/3.4.16/index.js', () => {
    function lm() {
        window.tailwind.config = {
            theme: {
                extend: config.theme.Navy
            }
        }
    }
    window.tailwind ? lm() : setTimeout(() => { lm() }, 300)
})