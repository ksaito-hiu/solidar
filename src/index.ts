import chokidar from 'chokidar';
import * as dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// .envファイルの読み込み
dotenv.config();

const WATCH_PATH = process.env.WATCH_PATH;
const SOLID_POD_URL = process.env.SOLID_POD_URL;

// 1. 起動時のバリデーション
if (!WATCH_PATH || !SOLID_POD_URL) {
  console.error('Error: WATCH_PATH or SOLID_POD_URL is not defined in .env');
  process.exit(1);
}

if (!fs.existsSync(WATCH_PATH)) {
  console.error(`Error: Watch path does not exist: ${WATCH_PATH}`);
  process.exit(1);
}

console.log(`[solidar] Starting watcher on: ${WATCH_PATH}`);
console.log(`[solidar] Notifications will be sent to: ${SOLID_POD_URL}`);

// 2. Chokidarの設定
// ignoreInitial: true にすることで、起動時に既存ファイルをすべて「追加」として検知するのを防ぎます
const watcher = chokidar.watch(WATCH_PATH, {
  ignored: /(^|[\/\\])\../, // 隠しファイルを無視
  persistent: true,
  ignoreInitial: true,
  //recursive: true
});

/**
 * Solidサーバーへ通知を送るための関数（将来の実装ポイント）
 */
const notifySolid = async (event: string, filePath: string) => {
  const relativePath = path.relative(WATCH_PATH, filePath);
  const timestamp = new Date().toISOString();

  // 現時点ではログ出力のみ
  console.log(`[${timestamp}] ${event.toUpperCase()}: ${relativePath}`);

  // TODO: ここに Solid サーバーへの HTTPリクエスト（POST/PUT等）を実装する
  // 例: fetch(SOLID_POD_URL, { method: 'POST', body: ... })
};

// 3. イベントリスナーの設定
watcher
  .on('add', (path) => notifySolid('add', path))
  .on('change', (path) => notifySolid('change', path))
  .on('unlink', (path) => notifySolid('unlink', path))
  .on('addDir', (path) => notifySolid('addDir', path))
  .on('unlinkDir', (path) => notifySolid('unlinkDir', path))
  .on('error', (error) => console.error(`[solidar] Watcher error: ${error}`));

// 4. systemd 等での停止をクリーンに処理する
process.on('SIGINT', () => {
  watcher.close().then(() => {
    console.log('[solidar] Watcher stopped.');
    process.exit(0);
  });
});
