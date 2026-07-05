document.addEventListener('DOMContentLoaded', () => {
  const bookmarkList = document.getElementById('bookmarkList');

  // 从存储中获取收藏数据
  chrome.storage.local.get(['bookmarks'], (result) => {
    const bookmarks = result.bookmarks || [];
    renderBookmarks(bookmarks);
  });

  // 渲染收藏列表
  function renderBookmarks(bookmarks) {
    bookmarkList.innerHTML = '';
    bookmarks.forEach((bookmark, index) => {
      const bookmarkItem = document.createElement('div');
      bookmarkItem.className = 'bookmark-item';
      bookmarkItem.innerHTML = `
        <img src="${bookmark.favicon || 'images/icon16.png'}" class="bookmark-favicon" alt="favicon" onerror="this.src='images/icon16.png'">
        <a href="${bookmark.url}" class="bookmark-title" target="_blank" title="${bookmark.title}">
          ${bookmark.title}
        </a>
        <button class="delete-btn" data-index="${index}">×</button>
      `;
      bookmarkList.appendChild(bookmarkItem);

      // 添加删除按钮事件
      const deleteBtn = bookmarkItem.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        chrome.storage.local.get(['bookmarks'], (result) => {
          const updatedBookmarks = result.bookmarks || [];
          updatedBookmarks.splice(index, 1);
          chrome.storage.local.set({ bookmarks: updatedBookmarks }, () => {
            renderBookmarks(updatedBookmarks);
          });
        });
      });
    });
  }
});