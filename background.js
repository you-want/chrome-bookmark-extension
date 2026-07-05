// 监听安装事件
chrome.runtime.onInstalled.addListener(() => {
  // 初始化存储
  chrome.storage.local.get(['bookmarks'], (result) => {
    if (!result.bookmarks) {
      chrome.storage.local.set({ bookmarks: [] });
    }
  });
});

// 提供获取所有收藏的API
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'getBookmarks') {
    chrome.storage.local.get(['bookmarks'], (result) => {
      sendResponse({ bookmarks: result.bookmarks || [] });
    });
    return true; // 异步响应
  }
});

// 监听存储变化
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.bookmarks) {
    // 可以在这里添加数据同步或其他处理逻辑
    console.log('Bookmarks updated:', changes.bookmarks.newValue);
  }
});