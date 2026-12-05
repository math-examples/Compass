/* ===== js/i18n.js ===== */
const I18N = {
en: {
appName: 'Compass',
navSettings: 'Settings', navExport: 'Export', navImport: 'Import',
privacyZero: '🔒 Zero storage. Zero cache. Zero tracking.<br>Data lives only in this session — export to save.',
privacyLocal: '💾 Data saved locally in your browser.<br>Disable cache in Settings for zero storage.',
searchPh: 'Search or enter URL...',
addLink: 'Add Link', urlPh: 'https://example.com',
namePh: 'Name (optional)', groupPh: 'Group (e.g. Work)',
cancel: 'Cancel', add: 'Add', ok: 'OK', delete: 'Delete',
setBtn: 'Set',
importBtn: 'Import',
applyBtn: 'Apply',
languageLabel: '🌐 Language',
engineGoogle: 'Google',
engineBing: 'Bing',
engineBaidu: 'Baidu',
bgSelectImage: 'Choose from Device',
bgPasteUrl: 'Paste URL',
bgNone: 'No background',
bgLoading: 'Loading...',
bgSet: 'Background set',
bgFail: 'Failed to load image',
bgInvalid: 'Please select an image',
// --- Sync Preview ---
syncPreviewTitle: '📡 Sync Preview',
// --- Pull-to-refresh ---
pullDown: '↓ Pull to check bookmarks',
pullRelease: '↑ Release to check bookmarks',
pullChecking: '⟳ Checking…',
pullUpToDate: '✓ Up to date',
// --- Toasts ---
fetching: 'Fetching...',
noUpdates: 'No bookmark updates found',
synced: 'Synced: +{n}',
alreadyUpToDate: 'Already up to date',
// --- Settings keys (consolidated, no duplicates) ---
settings: 'Settings',
theme: 'Theme',
customBg: 'Or paste custom image URL...',
engine: 'Search engine',
auto: 'Auto', google: 'Google', bing: 'Bing', baidu: 'Baidu',
cacheLabel: 'Enable local cache (save data in browser)',
clearCache: 'Clear Cache',
done: 'Done',
versionCheck: 'App updates automatically. New versions install on next launch.',
// --- Other UI ---
empty: 'No links yet.<br>Tap <b>Import</b> to load your saved links,<br>or use the + button in a group to add new ones.<br><br><small>⚠️ Nothing is saved automatically.<br>Export to keep your changes.</small>',
delTitle: 'Delete this link?', delMsg: 'This cannot be undone.',
delGroupTitle: 'Delete group?', delGroupMsg: 'All links in this group will be removed.',
clearConfirm: 'Clear all locally cached data?', clearMsg: 'This will remove all saved links and settings from this browser.',
rename: 'Rename:', renamePh: 'New name...', renameGroup: 'Rename group', renameLink: 'Rename link',
noLinksExport: 'No links to export. Export empty file anyway?',
noLinksExportMsg: 'This will export an empty file.',
imported: 'Imported {n}. Skipped {d} duplicates.',
allExists: 'All links already exist.',
invalid: 'Invalid file',
cleared: 'Cache cleared. Refresh to start fresh.',
saveOk: 'Saved', delOk: 'Deleted', importOk: 'Imported',
themeOk: 'Theme changed', bgOk: 'Background updated', searchModeSet: 'Search engine set',
renameOk: 'Renamed', exportOk: 'Exported',
updateTitle: '🆕 A new version is available', updateBtn: 'Update',
importUrlLabel: 'Import from URL',
importUrlHint: 'Tip: Use jsDelivr/GitHub URL, or ensure your server has CORS enabled.',
importUrlOk: 'Imported {n} links from URL',
importUrlFail: 'Cannot access this URL. Check CORS or use jsDelivr.'
},
zh: {
appName: 'AI 小工具',
navSettings: '设置', navExport: '导出', navImport: '导入',
privacyZero: '🔒 零存储、零缓存、零追踪。<br>数据仅存在于本次会话——导出即保存。',
privacyLocal: '💾 数据已保存在浏览器本地。<br>在设置中关闭缓存即可恢复零存储。',
searchPh: '搜索或输入网址…',
addLink: '添加链接', urlPh: 'https://example.com',
namePh: '名称（可选）', groupPh: '分组（如 工作）',
cancel: '取消', add: '添加', ok: '确定', delete: '删除',
setBtn: '设置',
importBtn: '导入',
applyBtn: '应用',
languageLabel: '🌐 语言',
engineGoogle: '谷歌',
engineBing: '必应',
engineBaidu: '百度',
bgSelectImage: '从设备选择',
bgPasteUrl: '粘贴链接',
bgNone: '无背景',
bgLoading: '加载中...',
bgSet: '背景已设置',
bgFail: '图片加载失败',
bgInvalid: '请选择图片',
// --- Sync Preview ---
syncPreviewTitle: '📡 同步预览',
// --- Pull-to-refresh ---
pullDown: '↓ 下拉检查书签',
pullRelease: '↑ 松开检查书签',
pullChecking: '⟳ 检查中…',
pullUpToDate: '✓ 已是最新',
// --- Toasts ---
fetching: '正在获取…',
noUpdates: '未发现书签更新',
synced: '已同步: +{n}',
alreadyUpToDate: '已是最新',
// --- Settings keys (consolidated, no duplicates) ---
settings: '设置',
theme: '主题',
customBg: '或粘贴自定义背景图 URL…',
engine: '搜索引擎',
auto: '自动', google: '谷歌', bing: '必应', baidu: '百度',
cacheLabel: '启用本地缓存（将数据存到浏览器）',
clearCache: '清除缓存',
done: '完成',
versionCheck: '应用自动检测更新，新版本将在下次启动时生效。',
// --- Other UI ---
empty: '还没有链接。<br>点「导入」加载已保存的链接，<br>或点分组里的 + 新建。<br><br><small>⚠️ 不会自动保存。<br>导出才能保留更改。</small>',
delTitle: '删除这个链接？', delMsg: '此操作无法撤销。',
delGroupTitle: '删除分组？', delGroupMsg: '该分组下的所有链接都会被移除。',
clearConfirm: '清除所有本地缓存数据？', clearMsg: '这将从浏览器中删除所有已保存的链接和设置。',
rename: '重命名：', renamePh: '新名称…', renameGroup: '重命名分组', renameLink: '重命名链接',
noLinksExport: '没有链接可导出。仍要导出空文件吗？',
noLinksExportMsg: '这将导出一个空文件。',
imported: '已导入 {n} 条，跳过 {d} 条重复。',
allExists: '链接已全部存在。', invalid: '文件无效',
cleared: '缓存已清除，刷新后重新开始。',
saveOk: '已保存', delOk: '已删除', importOk: '已导入',
themeOk: '主题已切换', bgOk: '背景已更新', searchModeSet: '搜索引擎已设置',
renameOk: '已重命名', exportOk: '已导出',
updateTitle: '🆕 有新版本可用', updateBtn: '更新',
importUrlLabel: '从 URL 导入',
importUrlHint: '提示：使用 jsDelivr/GitHub URL，或确保你的服务器开启了 CORS。',
importUrlOk: '已从 URL 导入 {n} 条链接',
importUrlFail: '无法访问此 URL。请检查 CORS 设置或使用 jsDelivr。'
}
};

let LANG = 'en';
try {
LANG = localStorage.getItem('compassLang') || (navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en');
} catch {}

function L(key, vars) {
let s = (I18N[LANG] && I18N[LANG][key]) || key;
if (vars) { for (const p in vars) s = s.replace('{' + p + '}', vars[p]); }
return s;
}