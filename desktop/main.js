const http = require('http');
const fs = require('fs');
const path = require('path');
const {app, BrowserWindow, dialog} = require('electron');

const HOST = '127.0.0.1';
const BUILD_DIR = app.isPackaged ?
    path.join(process.resourcesPath, 'build') :
    path.resolve(__dirname, '..', 'build');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.wasm': 'application/wasm',
    '.hex': 'application/octet-stream',
    '.webmanifest': 'application/manifest+json'
};

let server = null;
let mainWindow = null;

const createStaticServer = () => new Promise((resolve, reject) => {
    const httpServer = http.createServer((req, res) => {
        const rawUrl = (req.url || '/').split('?')[0];
        let relPath = decodeURIComponent(rawUrl);
        if (relPath === '/' || relPath === '') {
            relPath = '/editor.html';
        }

        const filePath = path.resolve(BUILD_DIR, `.${relPath}`);
        if (!filePath.startsWith(BUILD_DIR + path.sep) && filePath !== BUILD_DIR) {
            res.writeHead(403, {'Content-Type': 'text/plain; charset=utf-8'});
            res.end('Forbidden');
            return;
        }

        fs.stat(filePath, (err, stats) => {
            if (err || !stats.isFile()) {
                res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
                res.end('Not found');
                return;
            }

            const ext = path.extname(filePath).toLowerCase();
            const contentType = MIME_TYPES[ext] || 'application/octet-stream';
            res.writeHead(200, {
                'Content-Type': contentType,
                'Content-Length': stats.size,
                'Cache-Control': 'no-cache'
            });

            const stream = fs.createReadStream(filePath);
            stream.on('error', () => {
                if (!res.headersSent) {
                    res.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'});
                }
                res.end();
            });
            stream.pipe(res);
        });
    });

    httpServer.on('error', reject);
    httpServer.listen(0, HOST, () => {
        const address = httpServer.address();
        resolve({httpServer, port: address.port});
    });
});

const openMainWindow = port => {
    mainWindow = new BrowserWindow({
        width: 1366,
        height: 768,
        minWidth: 960,
        minHeight: 600,
        show: false,
        autoHideMenuBar: true,
        title: 'Scratch Trình Chiếu — Dạy học Tin học',
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.setMenuBarVisibility(false);
    mainWindow.once('ready-to-show', () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.maximize();
            mainWindow.show();
        }
    });
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    mainWindow.loadURL(`http://${HOST}:${port}/editor.html`);
};

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    app.whenReady().then(async () => {
        if (!fs.existsSync(path.join(BUILD_DIR, 'editor.html'))) {
            dialog.showErrorBox(
                'Thiếu thư mục build',
                `Không tìm thấy tệp editor.html tại:\n${BUILD_DIR}`
            );
            app.quit();
            return;
        }
        try {
            const started = await createStaticServer();
            server = started.httpServer;
            openMainWindow(started.port);
        } catch (err) {
            dialog.showErrorBox('Lỗi khởi chạy', err.message || String(err));
            app.quit();
        }
    });

    app.on('window-all-closed', () => {
        if (server) {
            server.close();
            server = null;
        }
        if (process.platform !== 'darwin') {
            app.quit();
        }
    });
}
