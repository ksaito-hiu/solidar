"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const chokidar_1 = __importDefault(require("chokidar"));
const dotenv = __importStar(require("dotenv"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
// .envファイルの読み込み
dotenv.config();
const WATCH_PATH = process.env.WATCH_PATH;
const SOLID_POD_URL = process.env.SOLID_POD_URL;
// 1. 起動時のバリデーション
if (!WATCH_PATH || !SOLID_POD_URL) {
    console.error('Error: WATCH_PATH or SOLID_POD_URL is not defined in .env');
    process.exit(1);
}
if (!fs_1.default.existsSync(WATCH_PATH)) {
    console.error(`Error: Watch path does not exist: ${WATCH_PATH}`);
    process.exit(1);
}
console.log(`[solidar] Starting watcher on: ${WATCH_PATH}`);
console.log(`[solidar] Notifications will be sent to: ${SOLID_POD_URL}`);
// 2. Chokidarの設定
// ignoreInitial: true にすることで、起動時に既存ファイルをすべて「追加」として検知するのを防ぎます
const watcher = chokidar_1.default.watch(WATCH_PATH, {
    ignored: /(^|[\/\\])\../, // 隠しファイルを無視
    persistent: true,
    ignoreInitial: true,
    recursive: true
});
/**
 * Solidサーバーへ通知を送るための関数（将来の実装ポイント）
 */
const notifySolid = async (event, filePath) => {
    const relativePath = path_1.default.relative(WATCH_PATH, filePath);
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
//# sourceMappingURL=index.js.map