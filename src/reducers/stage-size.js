import {STAGE_DISPLAY_SIZES} from '../lib/layout-constants.js';

const SET_STAGE_SIZE = 'scratch-gui/StageSize/SET_STAGE_SIZE';
const SET_CLASSROOM_MODE = 'scratch-gui/StageSize/SET_CLASSROOM_MODE';
const SET_HIDE_TOOLBOX = 'scratch-gui/StageSize/SET_HIDE_TOOLBOX';
const SET_HIDE_MENU_BAR = 'scratch-gui/StageSize/SET_HIDE_MENU_BAR';
const SET_STAGE_PANE_WIDTH = 'scratch-gui/StageSize/SET_STAGE_PANE_WIDTH';
const SET_TOOLBOX_WIDTH = 'scratch-gui/StageSize/SET_TOOLBOX_WIDTH';
const SET_PLAYLIST_EXPANDED = 'scratch-gui/StageSize/SET_PLAYLIST_EXPANDED';
const SET_CODE_FONT_SIZE = 'scratch-gui/StageSize/SET_CODE_FONT_SIZE';

const CLASSROOM_MODE_KEY = 'sc_trinhchieu:classroom_mode';
const HIDE_TOOLBOX_KEY = 'sc_trinhchieu:hide_toolbox';
const HIDE_MENU_BAR_KEY = 'sc_trinhchieu:hide_menu_bar';
const STAGE_PANE_WIDTH_KEY = 'sc_trinhchieu:stage_pane_width';
const TOOLBOX_WIDTH_KEY = 'sc_trinhchieu:toolbox_width';
const PLAYLIST_EXPANDED_KEY = 'sc_trinhchieu:playlist_expanded';
const CODE_FONT_SIZE_KEY = 'sc_trinhchieu:code_font_size';

const DEFAULT_TOOLBOX_WIDTH = 310;
const DEFAULT_CODE_FONT_SIZE = 100;

const readBooleanPref = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key);
        if (raw === 'true') return true;
        if (raw === 'false') return false;
    } catch (e) { /* ignore */ }
    return fallback;
};

const getDefaultStagePaneWidth = () => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    return Math.max(480, Math.min(1000, Math.round(vw * 0.48)));
};

const readWidthPref = () => {
    try {
        const raw = localStorage.getItem(STAGE_PANE_WIDTH_KEY);
        if (raw) {
            const parsed = Number(raw);
            if (Number.isFinite(parsed) && parsed >= 320 && parsed <= 1600) {
                return Math.round(parsed);
            }
        }
    } catch (e) { /* ignore */ }
    return getDefaultStagePaneWidth();
};

const readToolboxWidthPref = () => {
    try {
        const raw = localStorage.getItem(TOOLBOX_WIDTH_KEY);
        if (raw) {
            const parsed = Number(raw);
            if (Number.isFinite(parsed) && parsed >= 180 && parsed <= 420) {
                return Math.round(parsed);
            }
        }
    } catch (e) { /* ignore */ }
    return DEFAULT_TOOLBOX_WIDTH;
};

const readCodeFontSizePref = () => {
    try {
        const raw = localStorage.getItem(CODE_FONT_SIZE_KEY);
        if (raw) {
            const parsed = Number(raw);
            if (Number.isFinite(parsed) && parsed >= 70 && parsed <= 180) {
                return Math.round(parsed);
            }
        }
    } catch (e) { /* ignore */ }
    return DEFAULT_CODE_FONT_SIZE;
};

const writePref = (key, value) => {
    try {
        localStorage.setItem(key, String(value));
    } catch (e) { /* ignore */ }
};

const initialState = {
    stageSize: STAGE_DISPLAY_SIZES.full,
    classroomMode: readBooleanPref(CLASSROOM_MODE_KEY, true),
    hideToolbox: readBooleanPref(HIDE_TOOLBOX_KEY, false),
    hideMenuBar: readBooleanPref(HIDE_MENU_BAR_KEY, false),
    stagePaneWidth: readWidthPref(),
    toolboxWidth: readToolboxWidthPref(),
    playlistExpanded: readBooleanPref(PLAYLIST_EXPANDED_KEY, true),
    codeFontSize: readCodeFontSizePref()
};

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    switch (action.type) {
    case SET_STAGE_SIZE:
        return Object.assign({}, state, {
            stageSize: action.stageSize
        });
    case SET_CLASSROOM_MODE:
        writePref(CLASSROOM_MODE_KEY, action.classroomMode);
        return Object.assign({}, state, {
            classroomMode: action.classroomMode
        });
    case SET_HIDE_TOOLBOX:
        writePref(HIDE_TOOLBOX_KEY, action.hideToolbox);
        return Object.assign({}, state, {
            hideToolbox: action.hideToolbox
        });
    case SET_HIDE_MENU_BAR:
        writePref(HIDE_MENU_BAR_KEY, action.hideMenuBar);
        return Object.assign({}, state, {
            hideMenuBar: action.hideMenuBar
        });
    case SET_STAGE_PANE_WIDTH:
        writePref(STAGE_PANE_WIDTH_KEY, action.stagePaneWidth);
        return Object.assign({}, state, {
            stagePaneWidth: action.stagePaneWidth
        });
    case SET_TOOLBOX_WIDTH:
        writePref(TOOLBOX_WIDTH_KEY, action.toolboxWidth);
        return Object.assign({}, state, {
            toolboxWidth: action.toolboxWidth
        });
    case SET_PLAYLIST_EXPANDED:
        writePref(PLAYLIST_EXPANDED_KEY, action.playlistExpanded);
        return Object.assign({}, state, {
            playlistExpanded: action.playlistExpanded
        });
    case SET_CODE_FONT_SIZE:
        writePref(CODE_FONT_SIZE_KEY, action.codeFontSize);
        return Object.assign({}, state, {
            codeFontSize: action.codeFontSize
        });
    default:
        return state;
    }
};

const setStageSize = function (stageSize) {
    return {
        type: SET_STAGE_SIZE,
        stageSize: stageSize
    };
};

const setClassroomMode = function (classroomMode) {
    return {
        type: SET_CLASSROOM_MODE,
        classroomMode: Boolean(classroomMode)
    };
};

const setHideToolbox = function (hideToolbox) {
    return {
        type: SET_HIDE_TOOLBOX,
        hideToolbox: Boolean(hideToolbox)
    };
};

const setHideMenuBar = function (hideMenuBar) {
    return {
        type: SET_HIDE_MENU_BAR,
        hideMenuBar: Boolean(hideMenuBar)
    };
};

const setStagePaneWidth = function (stagePaneWidth) {
    return {
        type: SET_STAGE_PANE_WIDTH,
        stagePaneWidth: Math.round(stagePaneWidth)
    };
};

const setToolboxWidth = function (toolboxWidth) {
    return {
        type: SET_TOOLBOX_WIDTH,
        toolboxWidth: Math.max(180, Math.min(420, Math.round(toolboxWidth)))
    };
};

const setPlaylistExpanded = function (playlistExpanded) {
    return {
        type: SET_PLAYLIST_EXPANDED,
        playlistExpanded: Boolean(playlistExpanded)
    };
};

const setCodeFontSize = function (codeFontSize) {
    return {
        type: SET_CODE_FONT_SIZE,
        codeFontSize: Math.max(70, Math.min(180, Math.round(codeFontSize)))
    };
};

export {
    reducer as default,
    initialState as stageSizeInitialState,
    DEFAULT_CODE_FONT_SIZE,
    DEFAULT_TOOLBOX_WIDTH,
    getDefaultStagePaneWidth,
    setStageSize,
    setClassroomMode,
    setHideToolbox,
    setHideMenuBar,
    setStagePaneWidth,
    setToolboxWidth,
    setPlaylistExpanded,
    setCodeFontSize
};
