#!/usr/bin/env node
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const htmlPath = path.resolve(__dirname, '..', 'preview.html');
const PORT = process.env.PORT || 5173;

const server = http.createServer((req, res) => {
  fs.readFile(htmlPath, 'utf8', (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Erro ao carregar preview.html: ' + err.message);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('\n  ⬡ AGENT MESH — Terminal Web rodando!');
  console.log(`  ➜  Local:   http://localhost:${PORT}`);
  console.log('  ➜  Pressione Ctrl+C para encerrar.\n');
});
