import classNames from 'classnames';
import omit from 'lodash.omit';
import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, FormattedMessage, injectIntl, intlShape} from 'react-intl';
import {connect} from 'react-redux';
import MediaQuery from 'react-responsive';
import {Tab, Tabs, TabList, TabPanel} from 'react-tabs';
import tabStyles from 'react-tabs/style/react-tabs.css';
import VM from 'scratch-vm';

import Blocks from '../../containers/blocks.jsx';
import CostumeTab from '../../containers/costume-tab.jsx';
import TargetPane from '../../containers/target-pane.jsx';
import SoundTab from '../../containers/sound-tab.jsx';
import StageWrapper from '../../containers/stage-wrapper.jsx';
import ClassroomPlaylist from '../classroom-playlist/classroom-playlist.jsx';
import Loader from '../loader/loader.jsx';
import Box from '../box/box.jsx';
import MenuBar from '../menu-bar/menu-bar.jsx';
import CostumeLibrary from '../../containers/costume-library.jsx';
import BackdropLibrary from '../../containers/backdrop-library.jsx';
import Watermark from '../../containers/watermark.jsx';

import Backpack from '../../containers/backpack.jsx';
import BrowserModal from '../browser-modal/browser-modal.jsx';
import TipsLibrary from '../../containers/tips-library.jsx';
import Cards from '../../containers/cards.jsx';
import Alerts from '../../containers/alerts.jsx';
import DragLayer from '../../containers/drag-layer.jsx';
import ConnectionModal from '../../containers/connection-modal.jsx';
import TelemetryModal from '../telemetry-modal/telemetry-modal.jsx';
import TWUsernameModal from '../../containers/tw-username-modal.jsx';
import TWSettingsModal from '../../containers/tw-settings-modal.jsx';
import TWSecurityManager from '../../containers/tw-security-manager.jsx';
import TWCustomExtensionModal from '../../containers/tw-custom-extension-modal.jsx';
import TWRestorePointManager from '../../containers/tw-restore-point-manager.jsx';
import TWFontsModal from '../../containers/tw-fonts-modal.jsx';
import TWUnknownPlatformModal from '../../containers/tw-unknown-platform-modal.jsx';
import TWInvalidProjectModal from '../../containers/tw-invalid-project-modal.jsx';

import {STAGE_DISPLAY_SIZES, STAGE_SIZE_MODES, FIXED_WIDTH, UNCONSTRAINED_NON_STAGE_WIDTH} from '../../lib/layout-constants';
import {resolveStageSize} from '../../lib/screen-utils';
import {
    DEFAULT_CODE_FONT_SIZE,
    DEFAULT_TOOLBOX_WIDTH,
    getDefaultStagePaneWidth,
    setCodeFontSize,
    setHideToolbox,
    setPlaylistExpanded,
    setStagePaneWidth,
    setToolboxWidth
} from '../../reducers/stage-size';
import {setProjectTitle} from '../../reducers/project-title';
import {Theme} from '../../lib/themes';

import {isRendererSupported, isBrowserSupported} from '../../lib/tw-environment-support-prober';

import styles from './gui.css';
import addExtensionIcon from './icon--extensions.svg';
import codeIcon from '!../../lib/tw-recolor/build!./icon--code.svg';
import costumesIcon from '!../../lib/tw-recolor/build!./icon--costumes.svg';
import soundsIcon from '!../../lib/tw-recolor/build!./icon--sounds.svg';

const messages = defineMessages({
    addExtension: {
        id: 'gui.gui.addExtension',
        description: 'Button to add an extension in the target pane',
        defaultMessage: 'Add Extension'
    }
});

const getFullscreenBackgroundColor = () => {
    const params = new URLSearchParams(location.search);
    if (params.has('fullscreen-background')) {
        return params.get('fullscreen-background');
    }
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return '#111';
    }
    return 'white';
};

const fullscreenBackgroundColor = getFullscreenBackgroundColor();

class GUIComponent extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            isDraggingSplitter: false,
            isDraggingToolbox: false
        };
        this._rafResizeId = null;
        this._toolboxClickTimeout = null;
        this._blocksWrapperEl = null;
        this.setBlocksWrapperRef = this.setBlocksWrapperRef.bind(this);
        this.handleSplitterPointerDown = this.handleSplitterPointerDown.bind(this);
        this.handleSplitterDoubleClick = this.handleSplitterDoubleClick.bind(this);
        this.handlePointerMove = this.handlePointerMove.bind(this);
        this.handlePointerUp = this.handlePointerUp.bind(this);
        this.handleToolboxPointerDown = this.handleToolboxPointerDown.bind(this);
        this.handleToolboxPointerMove = this.handleToolboxPointerMove.bind(this);
        this.handleToolboxPointerUp = this.handleToolboxPointerUp.bind(this);
        this.handleToolboxDoubleClick = this.handleToolboxDoubleClick.bind(this);
        this.scheduleWindowResize = this.scheduleWindowResize.bind(this);
    }
    setBlocksWrapperRef (el) {
        this._blocksWrapperEl = el;
    }
    componentDidUpdate (prevProps) {
        if (
            this.props.classroomMode !== prevProps.classroomMode ||
            this.props.hideToolbox !== prevProps.hideToolbox ||
            this.props.hideMenuBar !== prevProps.hideMenuBar ||
            this.props.playlistExpanded !== prevProps.playlistExpanded ||
            this.props.stagePaneWidth !== prevProps.stagePaneWidth ||
            this.props.toolboxWidth !== prevProps.toolboxWidth
        ) {
            this.scheduleWindowResize();
        }
    }
    componentWillUnmount () {
        this.stopSplitterDrag();
        this.stopToolboxDrag();
        if (this._rafResizeId !== null) {
            cancelAnimationFrame(this._rafResizeId);
            this._rafResizeId = null;
        }
        if (this._toolboxClickTimeout !== null) {
            clearTimeout(this._toolboxClickTimeout);
            this._toolboxClickTimeout = null;
        }
    }
    scheduleWindowResize () {
        if (this._rafResizeId !== null) {
            cancelAnimationFrame(this._rafResizeId);
        }
        this._rafResizeId = requestAnimationFrame(() => {
            this._rafResizeId = null;
            window.dispatchEvent(new Event('resize'));
        });
    }
    handleSplitterPointerDown (e) {
        if (e.button !== 0 && e.pointerType !== 'touch') return;
        e.preventDefault();
        this._splitterDragMoved = false;
        this._dragStartX = e.clientX;
        window.addEventListener('pointermove', this.handlePointerMove);
        window.addEventListener('pointerup', this.handlePointerUp);
        window.addEventListener('pointercancel', this.handlePointerUp);
    }
    handlePointerMove (e) {
        if (!this._splitterDragMoved) {
            if (Math.abs(e.clientX - this._dragStartX) < 3) {
                return;
            }
            this._splitterDragMoved = true;
            this.setState({isDraggingSplitter: true});
        }
        const vw = window.innerWidth || 1366;
        const rawWidth = this.props.isRtl ? (e.clientX - 18) : (vw - e.clientX - 18);
        const minPane = 420;
        const maxPane = Math.max(480, vw - 340);
        const clamped = Math.max(minPane, Math.min(maxPane, Math.round(rawWidth)));
        if (clamped !== this.props.stagePaneWidth) {
            this.props.onSetStagePaneWidth(clamped);
            this.scheduleWindowResize();
        }
    }
    handlePointerUp () {
        this.stopSplitterDrag();
        this.scheduleWindowResize();
    }
    stopSplitterDrag () {
        this._splitterDragMoved = false;
        if (this.state.isDraggingSplitter) {
            this.setState({isDraggingSplitter: false});
        }
        window.removeEventListener('pointermove', this.handlePointerMove);
        window.removeEventListener('pointerup', this.handlePointerUp);
        window.removeEventListener('pointercancel', this.handlePointerUp);
    }
    handleSplitterDoubleClick () {
        const resetWidth = getDefaultStagePaneWidth();
        this.props.onSetStagePaneWidth(resetWidth);
        this.scheduleWindowResize();
    }
    handleToolboxPointerDown (e) {
        if (e.button !== 0 && e.pointerType !== 'touch') return;
        e.preventDefault();
        this._toolboxDragMoved = false;
        this._toolboxStartX = e.clientX;
        window.addEventListener('pointermove', this.handleToolboxPointerMove);
        window.addEventListener('pointerup', this.handleToolboxPointerUp);
        window.addEventListener('pointercancel', this.handleToolboxPointerUp);
    }
    handleToolboxPointerMove (e) {
        if (!this._toolboxDragMoved) {
            if (Math.abs(e.clientX - this._toolboxStartX) < 4) {
                return;
            }
            this._toolboxDragMoved = true;
            this.setState({isDraggingToolbox: true});
        }
        const rect = this._blocksWrapperEl ?
            this._blocksWrapperEl.getBoundingClientRect() :
            {left: 0, right: window.innerWidth || 1366};
        const offset = this.props.isRtl ? (rect.right - e.clientX) : (e.clientX - rect.left);
        if (offset < 140) {
            if (!this.props.hideToolbox) {
                this.props.onSetHideToolbox(true);
                this.scheduleWindowResize();
            }
        } else {
            if (this.props.hideToolbox) {
                this.props.onSetHideToolbox(false);
            }
            const clamped = Math.max(180, Math.min(420, Math.round(offset)));
            if (clamped !== this.props.toolboxWidth) {
                this.props.onSetToolboxWidth(clamped);
            }
            this.scheduleWindowResize();
        }
    }
    handleToolboxPointerUp (e) {
        const wasMoved = this._toolboxDragMoved;
        this.stopToolboxDrag();
        if (!wasMoved) {
            if (e && e.detail >= 2) {
                if (this._toolboxClickTimeout !== null) {
                    clearTimeout(this._toolboxClickTimeout);
                    this._toolboxClickTimeout = null;
                }
                this.handleToolboxDoubleClick();
                return;
            }
            if (this._toolboxClickTimeout !== null) {
                clearTimeout(this._toolboxClickTimeout);
            }
            this._toolboxClickTimeout = setTimeout(() => {
                this._toolboxClickTimeout = null;
                this.props.onSetHideToolbox(!this.props.hideToolbox);
                this.scheduleWindowResize();
            }, 220);
            return;
        }
        this.scheduleWindowResize();
    }
    stopToolboxDrag () {
        this._toolboxDragMoved = false;
        if (this.state.isDraggingToolbox) {
            this.setState({isDraggingToolbox: false});
        }
        window.removeEventListener('pointermove', this.handleToolboxPointerMove);
        window.removeEventListener('pointerup', this.handleToolboxPointerUp);
        window.removeEventListener('pointercancel', this.handleToolboxPointerUp);
    }
    handleToolboxDoubleClick () {
        if (this._toolboxClickTimeout !== null) {
            clearTimeout(this._toolboxClickTimeout);
            this._toolboxClickTimeout = null;
        }
        this.props.onSetHideToolbox(false);
        this.props.onSetToolboxWidth(DEFAULT_TOOLBOX_WIDTH);
        this.scheduleWindowResize();
    }
    render () {
    const props = this.props;
    const {
        accountNavOpen,
        activeTabIndex,
        alertsVisible,
        authorId,
        authorThumbnailUrl,
        authorUsername,
        basePath,
        backdropLibraryVisible,
        backpackHost,
        backpackVisible,
        blocksId,
        blocksTabVisible,
        cardsVisible,
        canChangeLanguage,
        canChangeTheme,
        canCreateNew,
        canEditTitle,
        canManageFiles,
        canRemix,
        canSave,
        canCreateCopy,
        canShare,
        canUseCloud,
        children,
        classroomMode,
        codeFontSize,
        connectionModalVisible,
        costumeLibraryVisible,
        costumesTabVisible,
        customStageSize,
        enableCommunity,
        hideMenuBar,
        hideToolbox,
        intl,
        isCreating,
        isEmbedded,
        isFullScreen,
        isPlayerOnly,
        isRtl,
        isShared,
        isWindowFullScreen,
        isTelemetryEnabled,
        isTotallyNormal,
        loading,
        logo,
        renderLogin,
        onClickAbout,
        onClickAccountNav,
        onCloseAccountNav,
        onClickAddonSettings,
        onClickDesktopSettings,
        onClickNewWindow,
        onClickPackager,
        onLogOut,
        onOpenRegistration,
        onToggleLoginOpen,
        onActivateCostumesTab,
        onActivateSoundsTab,
        onActivateTab,
        onClickLogo,
        onExtensionButtonClick,
        onOpenCustomExtensionModal,
        onProjectTelemetryEvent,
        onRequestCloseBackdropLibrary,
        onRequestCloseCostumeLibrary,
        onRequestCloseTelemetryModal,
        onSeeCommunity,
        onSetCodeFontSize,
        onSetHideToolbox,
        onSetPlaylistExpanded,
        onSetProjectTitle,
        onSetStagePaneWidth,
        onSetToolboxWidth,
        onShare,
        onShowPrivacyPolicy,
        onStartSelectingFileUpload,
        onTelemetryModalCancel,
        onTelemetryModalOptIn,
        onTelemetryModalOptOut,
        playlistExpanded,
        securityManager,
        showComingSoon,
        showOpenFilePicker,
        showSaveFilePicker,
        soundsTabVisible,
        stagePaneWidth,
        stageSizeMode,
        targetIsStage,
        telemetryModalVisible,
        theme,
        tipsLibraryVisible,
        toolboxWidth,
        usernameModalVisible,
        settingsModalVisible,
        customExtensionModalVisible,
        fontsModalVisible,
        unknownPlatformModalVisible,
        invalidProjectModalVisible,
        vm,
        ...componentProps
    } = omit(props, 'dispatch');
    if (children) {
        return <Box {...componentProps}>{children}</Box>;
    }

    const tabClassNames = {
        tabs: styles.tabs,
        tab: classNames(tabStyles.reactTabsTab, styles.tab),
        tabList: classNames(tabStyles.reactTabsTabList, styles.tabList),
        tabPanel: classNames(tabStyles.reactTabsTabPanel, styles.tabPanel),
        tabPanelSelected: classNames(tabStyles.reactTabsTabPanelSelected, styles.isSelected),
        tabSelected: classNames(tabStyles.reactTabsTabSelected, styles.isSelected)
    };

    const unconstrainedWidth = (
        UNCONSTRAINED_NON_STAGE_WIDTH +
        FIXED_WIDTH +
        Math.max(0, customStageSize.width - FIXED_WIDTH)
    );
    return (<MediaQuery minWidth={unconstrainedWidth}>{isUnconstrained => {
        const stageSize = resolveStageSize(stageSizeMode, isUnconstrained);

        const alwaysEnabledModals = (
            <React.Fragment>
                <TWSecurityManager securityManager={securityManager} />
                <TWRestorePointManager />
                {usernameModalVisible && <TWUsernameModal />}
                {settingsModalVisible && <TWSettingsModal />}
                {customExtensionModalVisible && <TWCustomExtensionModal />}
                {fontsModalVisible && <TWFontsModal />}
                {unknownPlatformModalVisible && <TWUnknownPlatformModal />}
                {invalidProjectModalVisible && <TWInvalidProjectModal />}
            </React.Fragment>
        );

        return isPlayerOnly ? (
            <React.Fragment>
                {/* TW: When the window is fullscreen, use an element to display the background color */}
                {/* The default color for transparency is inconsistent between browsers and there isn't an existing */}
                {/* element for us to style that fills the entire screen. */}
                {isWindowFullScreen ? (
                    <div
                        className={styles.fullscreenBackground}
                        style={{
                            backgroundColor: fullscreenBackgroundColor
                        }}
                    />
                ) : null}
                <StageWrapper
                    isFullScreen={isFullScreen}
                    isEmbedded={isEmbedded}
                    isRendererSupported={isRendererSupported()}
                    isRtl={isRtl}
                    loading={loading}
                    stageSize={STAGE_SIZE_MODES.full}
                    vm={vm}
                >
                    {alertsVisible ? (
                        <Alerts className={styles.alertsContainer} />
                    ) : null}
                </StageWrapper>
                {alwaysEnabledModals}
            </React.Fragment>
        ) : (
            <Box
                className={styles.pageWrapper}
                dir={isRtl ? 'rtl' : 'ltr'}
                style={{
                    minWidth: 960,
                    minHeight: 600
                }}
                {...componentProps}
            >
                {alwaysEnabledModals}
                {telemetryModalVisible ? (
                    <TelemetryModal
                        isRtl={isRtl}
                        isTelemetryEnabled={isTelemetryEnabled}
                        onCancel={onTelemetryModalCancel}
                        onOptIn={onTelemetryModalOptIn}
                        onOptOut={onTelemetryModalOptOut}
                        onRequestClose={onRequestCloseTelemetryModal}
                        onShowPrivacyPolicy={onShowPrivacyPolicy}
                    />
                ) : null}
                {loading ? (
                    <Loader isFullScreen />
                ) : null}
                {isCreating ? (
                    <Loader
                        isFullScreen
                        messageId="gui.loader.creating"
                    />
                ) : null}
                {isBrowserSupported() ? null : (
                    <BrowserModal
                        isRtl={isRtl}
                        onClickDesktopSettings={onClickDesktopSettings}
                    />
                )}
                {tipsLibraryVisible ? (
                    <TipsLibrary />
                ) : null}
                {cardsVisible ? (
                    <Cards />
                ) : null}
                {alertsVisible ? (
                    <Alerts className={styles.alertsContainer} />
                ) : null}
                {connectionModalVisible ? (
                    <ConnectionModal
                        vm={vm}
                    />
                ) : null}
                {costumeLibraryVisible ? (
                    <CostumeLibrary
                        vm={vm}
                        onRequestClose={onRequestCloseCostumeLibrary}
                    />
                ) : null}
                {backdropLibraryVisible ? (
                    <BackdropLibrary
                        vm={vm}
                        onRequestClose={onRequestCloseBackdropLibrary}
                    />
                ) : null}
                <MenuBar
                    accountNavOpen={accountNavOpen}
                    authorId={authorId}
                    authorThumbnailUrl={authorThumbnailUrl}
                    authorUsername={authorUsername}
                    canChangeLanguage={canChangeLanguage}
                    canChangeTheme={canChangeTheme}
                    canCreateCopy={canCreateCopy}
                    canCreateNew={canCreateNew}
                    canEditTitle={canEditTitle}
                    canManageFiles={canManageFiles}
                    canRemix={canRemix}
                    canSave={canSave}
                    canShare={canShare}
                    className={classNames(styles.menuBarPosition, {
                        [styles.menuBarHidden]: hideMenuBar
                    })}
                    enableCommunity={enableCommunity}
                    isShared={isShared}
                    isTotallyNormal={isTotallyNormal}
                    logo={logo}
                    renderLogin={renderLogin}
                    showComingSoon={showComingSoon}
                    showOpenFilePicker={showOpenFilePicker}
                    showSaveFilePicker={showSaveFilePicker}
                    onClickAbout={onClickAbout}
                    onClickAccountNav={onClickAccountNav}
                    onClickAddonSettings={onClickAddonSettings}
                    onClickDesktopSettings={onClickDesktopSettings}
                    onClickNewWindow={onClickNewWindow}
                    onClickPackager={onClickPackager}
                    onClickLogo={onClickLogo}
                    onCloseAccountNav={onCloseAccountNav}
                    onLogOut={onLogOut}
                    onOpenRegistration={onOpenRegistration}
                    onProjectTelemetryEvent={onProjectTelemetryEvent}
                    onSeeCommunity={onSeeCommunity}
                    onShare={onShare}
                    onStartSelectingFileUpload={onStartSelectingFileUpload}
                    onToggleLoginOpen={onToggleLoginOpen}
                />
                <Box className={styles.bodyWrapper}>
                    <Box className={styles.flexWrapper}>
                        <Box className={styles.editorWrapper}>
                            <Tabs
                                forceRenderTabPanel
                                className={tabClassNames.tabs}
                                selectedIndex={activeTabIndex}
                                selectedTabClassName={tabClassNames.tabSelected}
                                selectedTabPanelClassName={tabClassNames.tabPanelSelected}
                                onSelect={onActivateTab}
                            >
                                <TabList className={tabClassNames.tabList}>
                                    <Tab className={tabClassNames.tab}>
                                        <img
                                            draggable={false}
                                            src={codeIcon()}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Code"
                                            description="Button to get to the code panel"
                                            id="gui.gui.codeTab"
                                        />
                                    </Tab>
                                    <Tab
                                        className={tabClassNames.tab}
                                        onClick={onActivateCostumesTab}
                                    >
                                        <img
                                            draggable={false}
                                            src={costumesIcon()}
                                        />
                                        {targetIsStage ? (
                                            <FormattedMessage
                                                defaultMessage="Backdrops"
                                                description="Button to get to the backdrops panel"
                                                id="gui.gui.backdropsTab"
                                            />
                                        ) : (
                                            <FormattedMessage
                                                defaultMessage="Costumes"
                                                description="Button to get to the costumes panel"
                                                id="gui.gui.costumesTab"
                                            />
                                        )}
                                    </Tab>
                                    <Tab
                                        className={tabClassNames.tab}
                                        onClick={onActivateSoundsTab}
                                    >
                                        <img
                                            draggable={false}
                                            src={soundsIcon()}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Sounds"
                                            description="Button to get to the sounds panel"
                                            id="gui.gui.soundsTab"
                                        />
                                    </Tab>
                                </TabList>
                                <TabPanel
                                    className={classNames(tabClassNames.tabPanel, {
                                        [styles.hideToolbox]: hideToolbox
                                    })}
                                >
                                    <Box
                                        className={styles.blocksWrapper}
                                        componentRef={this.setBlocksWrapperRef}
                                        style={{'--code-font-scale': (codeFontSize || DEFAULT_CODE_FONT_SIZE) / 100}}
                                    >
                                        <Blocks
                                            key={`${blocksId}/${theme.id}`}
                                            canUseCloud={canUseCloud}
                                            grow={1}
                                            isVisible={blocksTabVisible}
                                            options={{
                                                media: `${basePath}static/${theme.getBlocksMediaFolder()}/`
                                            }}
                                            stageSize={stageSize}
                                            onOpenCustomExtensionModal={onOpenCustomExtensionModal}
                                            theme={theme}
                                            vm={vm}
                                        />
                                        {blocksTabVisible && (
                                            <div
                                                className={styles.codeFontControl}
                                                role="group"
                                                aria-label="Điều chỉnh cỡ chữ vùng Code"
                                            >
                                                <button
                                                    type="button"
                                                    className={styles.codeFontBtn}
                                                    title="Thu nhỏ chữ & khối lệnh Code"
                                                    disabled={(codeFontSize || DEFAULT_CODE_FONT_SIZE) <= 70}
                                                    onClick={() => onSetCodeFontSize((codeFontSize || DEFAULT_CODE_FONT_SIZE) - 10)}
                                                >
                                                    A−
                                                </button>
                                                <button
                                                    type="button"
                                                    className={styles.codeFontValue}
                                                    title="Nhấn để đặt lại cỡ chữ Code mặc định (100%)"
                                                    onClick={() => onSetCodeFontSize(DEFAULT_CODE_FONT_SIZE)}
                                                >
                                                    {codeFontSize || DEFAULT_CODE_FONT_SIZE}%
                                                </button>
                                                <button
                                                    type="button"
                                                    className={styles.codeFontBtn}
                                                    title="Phóng to chữ & khối lệnh Code để trình chiếu"
                                                    disabled={(codeFontSize || DEFAULT_CODE_FONT_SIZE) >= 180}
                                                    onClick={() => onSetCodeFontSize((codeFontSize || DEFAULT_CODE_FONT_SIZE) + 10)}
                                                >
                                                    A+
                                                </button>
                                            </div>
                                        )}
                                        <div
                                            className={classNames(styles.toolboxSplitter, {
                                                [styles.toolboxSplitterActive]: this.state.isDraggingToolbox,
                                                [styles.toolboxSplitterCollapsed]: hideToolbox
                                            })}
                                            role="separator"
                                            aria-orientation="vertical"
                                            aria-label="Kéo để thu gọn hoặc ẩn bảng khối lệnh"
                                            title="Kéo sang trái để thu gọn/ẩn bảng khối lệnh, hoặc nhấn để ẩn/hiện nhanh"
                                            style={isRtl ? {
                                                right: hideToolbox ? 0 : `${Math.max(180, toolboxWidth || DEFAULT_TOOLBOX_WIDTH) - 5}px`
                                            } : {
                                                left: hideToolbox ? 0 : `${Math.max(180, toolboxWidth || DEFAULT_TOOLBOX_WIDTH) - 5}px`
                                            }}
                                            onPointerDown={this.handleToolboxPointerDown}
                                            onDoubleClick={this.handleToolboxDoubleClick}
                                        >
                                            <div className={styles.toolboxSplitterPill}>
                                                {hideToolbox ? (isRtl ? '‹' : '›') : (isRtl ? '›' : '‹')}
                                            </div>
                                        </div>
                                    </Box>
                                    <Box className={styles.extensionButtonContainer}>
                                        <button
                                            className={styles.extensionButton}
                                            title={intl.formatMessage(messages.addExtension)}
                                            onClick={onExtensionButtonClick}
                                        >
                                            <img
                                                className={styles.extensionButtonIcon}
                                                draggable={false}
                                                src={addExtensionIcon}
                                            />
                                        </button>
                                    </Box>
                                    <Box className={styles.watermark}>
                                        <Watermark />
                                    </Box>
                                </TabPanel>
                                <TabPanel
                                    className={classNames(tabClassNames.tabPanel, {
                                        [styles.hideToolbox]: hideToolbox
                                    })}
                                >
                                    {costumesTabVisible ? <CostumeTab
                                        vm={vm}
                                    /> : null}
                                </TabPanel>
                                <TabPanel
                                    className={classNames(tabClassNames.tabPanel, {
                                        [styles.hideToolbox]: hideToolbox
                                    })}
                                >
                                    {soundsTabVisible ? <SoundTab vm={vm} /> : null}
                                </TabPanel>
                            </Tabs>
                            {backpackVisible ? (
                                <Backpack host={backpackHost} />
                            ) : null}
                        </Box>

                        <div
                            className={classNames(styles.paneSplitter, {
                                [styles.paneSplitterActive]: this.state.isDraggingSplitter
                            })}
                            role="separator"
                            aria-orientation="vertical"
                            title="Kéo để thay đổi kích thước khung Code và màn Output (nhấn đúp để đặt lại)"
                            onPointerDown={this.handleSplitterPointerDown}
                            onDoubleClick={this.handleSplitterDoubleClick}
                        >
                            <div className={styles.paneSplitterGrip} />
                        </div>

                        <Box
                            className={classNames(styles.stageAndTargetWrapper, styles[stageSize], {
                                [styles.stagePaneClassroom]: classroomMode
                            })}
                            style={!isFullScreen && stageSize !== STAGE_DISPLAY_SIZES.small && stagePaneWidth ? {
                                width: `${stagePaneWidth + 18}px`,
                                flex: '0 0 auto'
                            } : null}
                        >
                            <StageWrapper
                                isFullScreen={isFullScreen}
                                isRendererSupported={isRendererSupported()}
                                isRtl={isRtl}
                                stageSize={stageSize}
                                vm={vm}
                            />
                            {classroomMode ? (
                                <ClassroomPlaylist
                                    expanded={playlistExpanded}
                                    vm={vm}
                                    onSetProjectTitle={onSetProjectTitle}
                                    onToggleExpanded={onSetPlaylistExpanded}
                                />
                            ) : (
                                <Box className={styles.targetWrapper}>
                                    <TargetPane
                                        stageSize={stageSize}
                                        vm={vm}
                                    />
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Box>
                {(this.state.isDraggingSplitter || this.state.isDraggingToolbox) ? (
                    <div className={styles.dragOverlay} />
                ) : null}
                <DragLayer />
            </Box>
        );
    }}</MediaQuery>);
    }
}

GUIComponent.propTypes = {
    accountNavOpen: PropTypes.bool,
    activeTabIndex: PropTypes.number,
    authorId: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    authorThumbnailUrl: PropTypes.string,
    authorUsername: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    backdropLibraryVisible: PropTypes.bool,
    backpackHost: PropTypes.string,
    backpackVisible: PropTypes.bool,
    basePath: PropTypes.string,
    blocksTabVisible: PropTypes.bool,
    blocksId: PropTypes.string,
    canChangeLanguage: PropTypes.bool,
    canChangeTheme: PropTypes.bool,
    canCreateCopy: PropTypes.bool,
    canCreateNew: PropTypes.bool,
    canEditTitle: PropTypes.bool,
    canManageFiles: PropTypes.bool,
    canRemix: PropTypes.bool,
    canSave: PropTypes.bool,
    canShare: PropTypes.bool,
    canUseCloud: PropTypes.bool,
    cardsVisible: PropTypes.bool,
    children: PropTypes.node,
    classroomMode: PropTypes.bool,
    codeFontSize: PropTypes.number,
    costumeLibraryVisible: PropTypes.bool,
    costumesTabVisible: PropTypes.bool,
    customStageSize: PropTypes.shape({
        width: PropTypes.number,
        height: PropTypes.number
    }),
    enableCommunity: PropTypes.bool,
    hideMenuBar: PropTypes.bool,
    hideToolbox: PropTypes.bool,
    intl: intlShape.isRequired,
    isCreating: PropTypes.bool,
    isEmbedded: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isPlayerOnly: PropTypes.bool,
    isRtl: PropTypes.bool,
    isShared: PropTypes.bool,
    isWindowFullScreen: PropTypes.bool,
    isTotallyNormal: PropTypes.bool,
    loading: PropTypes.bool,
    logo: PropTypes.string,
    onActivateCostumesTab: PropTypes.func,
    onActivateSoundsTab: PropTypes.func,
    onActivateTab: PropTypes.func,
    onClickAccountNav: PropTypes.func,
    onClickAddonSettings: PropTypes.func,
    onClickDesktopSettings: PropTypes.func,
    onClickNewWindow: PropTypes.func,
    onClickPackager: PropTypes.func,
    onClickLogo: PropTypes.func,
    onCloseAccountNav: PropTypes.func,
    onExtensionButtonClick: PropTypes.func,
    onOpenCustomExtensionModal: PropTypes.func,
    onLogOut: PropTypes.func,
    onOpenRegistration: PropTypes.func,
    onRequestCloseBackdropLibrary: PropTypes.func,
    onRequestCloseCostumeLibrary: PropTypes.func,
    onRequestCloseTelemetryModal: PropTypes.func,
    onSeeCommunity: PropTypes.func,
    onSetCodeFontSize: PropTypes.func,
    onSetHideToolbox: PropTypes.func,
    onSetPlaylistExpanded: PropTypes.func,
    onSetProjectTitle: PropTypes.func,
    onSetStagePaneWidth: PropTypes.func,
    onSetToolboxWidth: PropTypes.func,
    onShare: PropTypes.func,
    onShowPrivacyPolicy: PropTypes.func,
    onStartSelectingFileUpload: PropTypes.func,
    onTabSelect: PropTypes.func,
    onTelemetryModalCancel: PropTypes.func,
    onTelemetryModalOptIn: PropTypes.func,
    onTelemetryModalOptOut: PropTypes.func,
    onToggleLoginOpen: PropTypes.func,
    playlistExpanded: PropTypes.bool,
    renderLogin: PropTypes.func,
    securityManager: PropTypes.shape({}),
    showComingSoon: PropTypes.bool,
    showOpenFilePicker: PropTypes.func,
    showSaveFilePicker: PropTypes.func,
    soundsTabVisible: PropTypes.bool,
    stagePaneWidth: PropTypes.number,
    stageSizeMode: PropTypes.oneOf(Object.keys(STAGE_SIZE_MODES)),
    targetIsStage: PropTypes.bool,
    telemetryModalVisible: PropTypes.bool,
    theme: PropTypes.instanceOf(Theme),
    tipsLibraryVisible: PropTypes.bool,
    toolboxWidth: PropTypes.number,
    usernameModalVisible: PropTypes.bool,
    settingsModalVisible: PropTypes.bool,
    customExtensionModalVisible: PropTypes.bool,
    fontsModalVisible: PropTypes.bool,
    unknownPlatformModalVisible: PropTypes.bool,
    invalidProjectModalVisible: PropTypes.bool,
    vm: PropTypes.instanceOf(VM).isRequired
};
GUIComponent.defaultProps = {
    backpackHost: null,
    backpackVisible: false,
    basePath: './',
    blocksId: 'original',
    canChangeLanguage: true,
    canChangeTheme: true,
    canCreateNew: false,
    canEditTitle: false,
    canManageFiles: true,
    canRemix: false,
    canSave: false,
    canCreateCopy: false,
    canShare: false,
    canUseCloud: false,
    enableCommunity: false,
    isCreating: false,
    isShared: false,
    isTotallyNormal: false,
    loading: false,
    showComingSoon: false,
    stageSizeMode: STAGE_SIZE_MODES.large
};

const mapStateToProps = state => ({
    customStageSize: state.scratchGui.customStageSize,
    isWindowFullScreen: state.scratchGui.tw.isWindowFullScreen,
    // This is the button's mode, as opposed to the actual current state
    blocksId: state.scratchGui.timeTravel.year.toString(),
    stageSizeMode: state.scratchGui.stageSize.stageSize,
    classroomMode: state.scratchGui.stageSize.classroomMode,
    codeFontSize: state.scratchGui.stageSize.codeFontSize,
    hideMenuBar: state.scratchGui.stageSize.hideMenuBar,
    hideToolbox: state.scratchGui.stageSize.hideToolbox,
    playlistExpanded: state.scratchGui.stageSize.playlistExpanded,
    stagePaneWidth: state.scratchGui.stageSize.stagePaneWidth,
    toolboxWidth: state.scratchGui.stageSize.toolboxWidth,
    theme: state.scratchGui.theme.theme
});

const mapDispatchToProps = dispatch => ({
    onSetCodeFontSize: size => dispatch(setCodeFontSize(size)),
    onSetHideToolbox: hidden => dispatch(setHideToolbox(hidden)),
    onSetPlaylistExpanded: expanded => dispatch(setPlaylistExpanded(expanded)),
    onSetProjectTitle: title => dispatch(setProjectTitle(title)),
    onSetStagePaneWidth: width => dispatch(setStagePaneWidth(width)),
    onSetToolboxWidth: width => dispatch(setToolboxWidth(width))
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(GUIComponent));
