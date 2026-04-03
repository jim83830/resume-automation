/**
 * Service Worker (Manifest V3)
 * 目前僅作為佔位，未來可處理進階邏輯（如 badge 更新、context menu）
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("履歷快填助手 已安裝");
});
