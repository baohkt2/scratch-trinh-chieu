import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import VM from 'scratch-vm';

import styles from './classroom-playlist.css';

const parseProjectTitle = fileName => {
    if (!fileName) return 'Dự án';
    const match = fileName.match(/^(.*)\.(sb|sb2|sb3)$/i);
    return (match ? match[1] : fileName).substring(0, 100);
};

const isScratchFile = file => (
    file && typeof file.name === 'string' && /\.(sb|sb2|sb3)$/i.test(file.name)
);

const readFileAsArrayBuffer = file => {
    if (typeof file.arrayBuffer === 'function') {
        return file.arrayBuffer();
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('Không đọc được tệp'));
        reader.readAsArrayBuffer(file);
    });
};

class ClassroomPlaylist extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            projects: [],
            activeId: null,
            isLoading: false,
            isDragOver: false,
            errorMsg: null
        };
        this.fileInputRef = null;
        this.setFileInputRef = this.setFileInputRef.bind(this);
        this.handleUploadClick = this.handleUploadClick.bind(this);
        this.handleFilesSelected = this.handleFilesSelected.bind(this);
        this.handleDragOver = this.handleDragOver.bind(this);
        this.handleDragLeave = this.handleDragLeave.bind(this);
        this.handleDrop = this.handleDrop.bind(this);
        this.handlePrevClick = this.handlePrevClick.bind(this);
        this.handleNextClick = this.handleNextClick.bind(this);
        this.handleResetOriginal = this.handleResetOriginal.bind(this);
        this.handleClearAll = this.handleClearAll.bind(this);
    }
    setFileInputRef (el) {
        this.fileInputRef = el;
    }
    handleUploadClick () {
        if (this.fileInputRef) {
            this.fileInputRef.value = '';
            this.fileInputRef.click();
        }
    }
    handleFilesSelected (e) {
        const files = Array.from((e.target && e.target.files) || []);
        if (files.length > 0) {
            this.importFiles(files);
        }
        if (e.target) {
            e.target.value = '';
        }
    }
    handleDragOver (e) {
        if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files')) {
            e.preventDefault();
            e.stopPropagation();
            if (!this.state.isDragOver) {
                this.setState({isDragOver: true});
            }
        }
    }
    handleDragLeave (e) {
        e.preventDefault();
        e.stopPropagation();
        if (this.state.isDragOver) {
            this.setState({isDragOver: false});
        }
    }
    handleDrop (e) {
        e.preventDefault();
        e.stopPropagation();
        this.setState({isDragOver: false});
        const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
        if (files.length > 0) {
            this.importFiles(files);
        }
    }
    async snapshotActiveProject (projectsList, activeId) {
        if (!activeId || !this.props.vm) return projectsList;
        const activeIndex = projectsList.findIndex(item => item.id === activeId);
        if (activeIndex === -1) return projectsList;
        try {
            let saved = await this.props.vm.saveProjectSb3('arraybuffer');
            if (typeof Blob !== 'undefined' && saved instanceof Blob) {
                saved = await saved.arrayBuffer();
            }
            if (saved) {
                const updated = projectsList.slice();
                updated[activeIndex] = Object.assign({}, updated[activeIndex], {
                    currentBuffer: saved
                });
                return updated;
            }
        } catch (err) {
            // Keep existing buffer if snapshot fails
        }
        return projectsList;
    }
    async loadBufferIntoVm (item) {
        const {vm, onSetProjectTitle} = this.props;
        vm.quit();
        await vm.loadProject(item.currentBuffer);
        if (onSetProjectTitle) {
            onSetProjectTitle(item.name);
        }
        if (vm.renderer) {
            vm.renderer.draw();
        }
        requestAnimationFrame(() => {
            window.dispatchEvent(new Event('resize'));
        });
    }
    async importFiles (rawFiles) {
        const scratchFiles = rawFiles.filter(isScratchFile);
        if (scratchFiles.length === 0) {
            this.setState({errorMsg: 'Vui lòng chọn tệp Scratch (.sb3, .sb2, .sb)'});
            return;
        }
        scratchFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: 'base'
        }));

        this.setState({isLoading: true, errorMsg: null});
        try {
            const loadedEntries = [];
            for (let i = 0; i < scratchFiles.length; i++) {
                const file = scratchFiles[i];
                const buffer = await readFileAsArrayBuffer(file);
                const id = `${file.name}`;
                loadedEntries.push({
                    id: id,
                    fileName: file.name,
                    name: parseProjectTitle(file.name),
                    originalBuffer: buffer,
                    currentBuffer: buffer
                });
            }

            let merged = await this.snapshotActiveProject(this.state.projects, this.state.activeId);
            const mapById = new Map(merged.map(item => [item.id, item]));
            loadedEntries.forEach(entry => {
                mapById.set(entry.id, entry);
            });
            merged = Array.from(mapById.values()).sort((a, b) => a.fileName.localeCompare(b.fileName, undefined, {
                numeric: true,
                sensitivity: 'base'
            }));

            const targetEntry = loadedEntries[0];
            await this.loadBufferIntoVm(targetEntry);
            this.setState({
                projects: merged,
                activeId: targetEntry.id,
                isLoading: false,
                errorMsg: null
            });
            if (!this.props.expanded && this.props.onToggleExpanded) {
                this.props.onToggleExpanded(true);
            }
        } catch (err) {
            this.setState({
                isLoading: false,
                errorMsg: 'Không thể nạp tệp .sb3. Vui lòng kiểm tra lại tệp dự án.'
            });
        }
    }
    async switchToProject (targetId) {
        if (this.state.isLoading || !targetId) return;
        const target = this.state.projects.find(item => item.id === targetId);
        if (!target) return;
        if (targetId === this.state.activeId) return;

        this.setState({isLoading: true, errorMsg: null});
        try {
            const updated = await this.snapshotActiveProject(this.state.projects, this.state.activeId);
            const refreshedTarget = updated.find(item => item.id === targetId) || target;
            await this.loadBufferIntoVm(refreshedTarget);
            this.setState({
                projects: updated,
                activeId: refreshedTarget.id,
                isLoading: false
            });
        } catch (err) {
            this.setState({
                isLoading: false,
                errorMsg: `Lỗi khi chuyển sang "${target.name}".`
            });
        }
    }
    async handleResetOriginal () {
        if (this.state.isLoading || !this.state.activeId) return;
        const idx = this.state.projects.findIndex(item => item.id === this.state.activeId);
        if (idx === -1) return;
        const current = this.state.projects[idx];
        const restored = Object.assign({}, current, {
            currentBuffer: current.originalBuffer
        });
        this.setState({isLoading: true, errorMsg: null});
        try {
            await this.loadBufferIntoVm(restored);
            const nextList = this.state.projects.slice();
            nextList[idx] = restored;
            this.setState({
                projects: nextList,
                isLoading: false
            });
        } catch (err) {
            this.setState({
                isLoading: false,
                errorMsg: 'Không khôi phục được bản gốc.'
            });
        }
    }
    handlePrevClick () {
        const {projects, activeId} = this.state;
        if (projects.length < 2) return;
        const idx = projects.findIndex(item => item.id === activeId);
        const prevIdx = idx <= 0 ? projects.length - 1 : idx - 1;
        this.switchToProject(projects[prevIdx].id);
    }
    handleNextClick () {
        const {projects, activeId} = this.state;
        if (projects.length < 2) return;
        const idx = projects.findIndex(item => item.id === activeId);
        const nextIdx = (idx + 1) % projects.length;
        this.switchToProject(projects[nextIdx].id);
    }
    handleRemoveProject (e, targetId) {
        e.stopPropagation();
        const remaining = this.state.projects.filter(item => item.id !== targetId);
        let nextActiveId = this.state.activeId;
        if (nextActiveId === targetId) {
            nextActiveId = remaining.length > 0 ? remaining[0].id : null;
            if (nextActiveId) {
                this.loadBufferIntoVm(remaining[0]).catch(() => {});
            }
        }
        this.setState({
            projects: remaining,
            activeId: nextActiveId
        });
    }
    handleClearAll () {
        this.setState({
            projects: [],
            activeId: null,
            errorMsg: null
        });
    }
    render () {
        const {expanded, onToggleExpanded} = this.props;
        const {projects, activeId, isLoading, isDragOver, errorMsg} = this.state;

        return (
            <div
                className={classNames(styles.playlistDock, {
                    [styles.collapsed]: !expanded,
                    [styles.dragOver]: isDragOver
                })}
                onDragOver={this.handleDragOver}
                onDragLeave={this.handleDragLeave}
                onDrop={this.handleDrop}
            >
                <input
                    ref={this.setFileInputRef}
                    className={styles.fileInput}
                    type="file"
                    accept=".sb,.sb2,.sb3"
                    multiple
                    onChange={this.handleFilesSelected}
                />
                <div className={styles.playlistHeader}>
                    <div className={styles.headerLeft}>
                        <button
                            type="button"
                            className={styles.uploadButton}
                            disabled={isLoading}
                            title="Chọn cùng lúc nhiều tệp .sb3 để chuyển đổi nhanh khi dạy"
                            onClick={this.handleUploadClick}
                        >
                            {isLoading ? 'Đang nạp...' : '+ Nạp nhiều .sb3'}
                        </button>
                        <span className={styles.countBadge}>
                            {projects.length > 0 ?
                                `Đã nạp: ${projects.length} bài` :
                                'Hoặc kéo thả các tệp .sb3 vào đây'}
                        </span>
                    </div>
                    <div className={styles.headerRight}>
                        <button
                            type="button"
                            className={styles.actionButton}
                            disabled={projects.length < 2 || isLoading}
                            title="Chuyển về bài trước"
                            onClick={this.handlePrevClick}
                        >
                            {'◀'}
                        </button>
                        <button
                            type="button"
                            className={styles.actionButton}
                            disabled={projects.length < 2 || isLoading}
                            title="Chuyển sang bài tiếp theo"
                            onClick={this.handleNextClick}
                        >
                            {'▶'}
                        </button>
                        <button
                            type="button"
                            className={styles.actionButton}
                            disabled={!activeId || isLoading}
                            title="Khôi phục bài đang mở về trạng thái gốc lúc mới nạp"
                            onClick={this.handleResetOriginal}
                        >
                            {'↺ Gốc'}
                        </button>
                        {projects.length > 0 && (
                            <button
                                type="button"
                                className={styles.actionButton}
                                disabled={isLoading}
                                title="Xóa danh sách bài đã nạp"
                                onClick={this.handleClearAll}
                            >
                                {'Xóa hết'}
                            </button>
                        )}
                        <button
                            type="button"
                            className={styles.actionButton}
                            title={expanded ?
                                'Thu gọn thanh danh sách để tăng thêm chiều cao Sân khấu' :
                                'Mở rộng thanh danh sách bài .sb3'}
                            onClick={() => onToggleExpanded && onToggleExpanded(!expanded)}
                        >
                            {expanded ? 'Thu gọn' : 'Danh sách'}
                        </button>
                    </div>
                </div>
                {errorMsg ? (
                    <div className={styles.errorText}>{errorMsg}</div>
                ) : null}
                {expanded && (
                    <div className={styles.playlistBody}>
                        {projects.length === 0 ? (
                            <span className={styles.emptyHint}>
                                {'Chọn nhiều tệp .sb3 cùng lúc (giữ Ctrl hoặc quét chọn tất cả) để chuyển đổi 1 chạm khi giảng dạy.'}
                            </span>
                        ) : projects.map((item, idx) => (
                            <div
                                key={item.id}
                                className={classNames(styles.projectChip, {
                                    [styles.activeChip]: item.id === activeId
                                })}
                                title={item.fileName}
                            >
                                <button
                                    type="button"
                                    className={styles.chipSelectBtn}
                                    disabled={isLoading}
                                    onClick={() => this.switchToProject(item.id)}
                                >
                                    {`${idx + 1}. ${item.name}`}
                                </button>
                                <button
                                    type="button"
                                    className={styles.chipRemoveBtn}
                                    title={`Gỡ ${item.fileName} khỏi danh sách`}
                                    onClick={e => this.handleRemoveProject(e, item.id)}
                                >
                                    {'×'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }
}

ClassroomPlaylist.propTypes = {
    expanded: PropTypes.bool,
    onSetProjectTitle: PropTypes.func,
    onToggleExpanded: PropTypes.func,
    vm: PropTypes.instanceOf(VM).isRequired
};

ClassroomPlaylist.defaultProps = {
    expanded: true
};

export default ClassroomPlaylist;
