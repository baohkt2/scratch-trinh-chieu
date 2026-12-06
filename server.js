const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8601;
const HOST = '127.0.0.1';
const BUILD_DIR = path.resolve(__dirname, 'build');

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

const server = http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let relPath = decodeURIComponent(rawUrl);
    if (relPath === '/' || relPath === '') {
        relPath = '/editor.html';
    }

    const filePath = path.resolve(BUILD_DIR, '.' + relPath);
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

server.on('error', err => {
    console.error('Server error:', err.message);
    process.exit(1);
});

server.listen(PORT, HOST, () => {
    console.log(`Scratch Trinh Chieu dang chay tai http://${HOST}:${PORT}/editor.html`);
    console.log('Giu cua so nay mo trong khi giang day. Nhan Ctrl+C hoac dong cua so de tat.');
});
