import http from 'node:http';
import { readFile} from 'node:fs/promises';
import path from 'node:path';

const PUBLIC_DIR = path.resolve('public');
const MIME = {
    '.html': 'text/html; charset=UTF-8',
    '.js': 'text/javascript; charset=UTF-8',
    '.css': 'text/css; charset=UTF-8',
};

const server = http.createServer(async (req, res) => {
    // Hostヘッダーはクライアントが自由に書き換えられるから使わない
    const url = new URL(req.url, `http://localhost`);

    let pathname;
    try {
        pathname = decodeURIComponent(url.pathname);
    } catch {
        res.writeHead(400).end('Bad Request');
        return;
    }
    
    const filePath = path.join(PUBLIC_DIR, pathname === '/' ? '/index.html' : pathname);
    // publicの外を読ませない（パストラバーサル対策）
    if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
        res.writeHead(403).end('Forbidden');
        return;
    }

    try {
        const data = await readFile(filePath);
        const type = MIME[path.extname(filePath)] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': type });
        res.end(data);
    } catch (err) {
        if( err.code === 'ENOENT' || err.code === 'EISDIR') {
            res.writeHead(404).end('Not Found');
        } else {
            console.error(err)
            res.writeHead(500).end('Internal Server Error');
        }
    }
});

server.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});