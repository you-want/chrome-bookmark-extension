// 创建收藏按钮
function createBookmarkButton() {
  const button = document.createElement('div');
  button.className = 'smart-bookmark-btn';
  button.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
    </svg>
    <span>收藏</span>
  `;

  // 添加拖拽功能
  let isDragging = false;
  let startY = 0;
  let startTop = 0;

  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // 只响应左键点击
    e.preventDefault();
    e.stopPropagation();
    
    isDragging = true;
    button.style.transition = 'none';
    
    // 记录鼠标起始位置和按钮初始位置
    startY = e.clientY;
    const computedStyle = window.getComputedStyle(button);
    startTop = parseInt(computedStyle.top) || 0;
    
    // 确保按钮固定在右侧
    button.style.right = '20px';
    button.style.left = 'auto';
    
    // 添加mousemove和mouseup事件监听
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // 只计算垂直方向的偏移
    const deltaY = e.clientY - startY;
    
    // 计算新的垂直位置，限制在窗口高度范围内
    const newY = Math.max(20, Math.min(startTop + deltaY, window.innerHeight - button.offsetHeight - 20));

    // 只更新垂直位置，保持右侧固定
    requestAnimationFrame(() => {
      button.style.top = `${newY}px`;
      button.style.transition = 'none';
    });
  };

  const handleMouseUp = (e) => {
    if (!isDragging) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    isDragging = false;
    button.style.transition = 'all 0.3s ease';
    
    // 保存最终位置到storage
    const position = {
      top: button.style.top,
      right: '20px'
    };
    
    chrome.storage.local.set({ buttonPosition: position })
      .catch(error => console.error('保存按钮位置失败:', error));
      
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.removeEventListener('mouseleave', handleMouseLeave);
  };

  // 添加鼠标离开窗口时的处理
  const handleMouseLeave = () => {
    if (isDragging) {
      isDragging = false;
      button.style.transition = 'all 0.3s ease';
    }
  };

  // 绑定事件监听器
  button.addEventListener('mousedown', handleMouseDown);

  // 从storage中获取按钮位置，默认固定在右上角
  chrome.storage.local.get(['buttonPosition'], (result) => {
    button.style.position = 'fixed';
    button.style.right = '20px';
    button.style.left = 'auto';
    button.style.bottom = 'auto';
    
    if (result.buttonPosition && result.buttonPosition.top) {
      button.style.top = result.buttonPosition.top;
    } else {
      button.style.top = '20px';
    }
  });

  // 添加右键菜单事件
  button.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    
    // 创建菜单容器
    const menu = document.createElement('div');
    menu.style.position = 'fixed';
    menu.style.background = 'white';
    menu.style.border = '1px solid #ccc';
    menu.style.borderRadius = '4px';
    menu.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
    menu.style.zIndex = '1000000';
    menu.style.minWidth = '200px';
    menu.style.maxHeight = '400px';
    menu.style.overflowY = 'auto';
    
    const buttonRect = button.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    
    // 计算菜单位置
    const menuWidth = 200; // 菜单最小宽度
    const menuHeight = 400; // 菜单最大高度
    
    // 计算水平位置，优先显示在按钮的左下方
    let left = buttonRect.left - menuWidth - 10;
    if (left < 10) {
      left = buttonRect.right + 10;
    }
    
    // 计算垂直位置，优先显示在按钮的左下方
    let top = buttonRect.bottom + 20;
    if (top + menuHeight > viewportHeight - 10) {
      top = buttonRect.top - menuHeight - 20;
    }
    
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    
    // 获取收藏列表
    chrome.storage.local.get(['bookmarks'], (result) => {
      const bookmarks = result.bookmarks || [];
      if (bookmarks.length === 0) {
        menu.innerHTML = '<div style="padding: 8px; color: #666;">暂无收藏</div>';
      } else {
        bookmarks.forEach(bookmark => {
          const item = document.createElement('a');
          item.href = bookmark.url;
          item.style.display = 'flex';
          item.style.alignItems = 'center';
          item.style.padding = '8px';
          item.style.textDecoration = 'none';
          item.style.color = '#333';
          item.style.borderBottom = '1px solid #eee';
          
          const favicon = document.createElement('img');
          favicon.src = bookmark.favicon;
          favicon.style.width = '16px';
          favicon.style.height = '16px';
          favicon.style.marginRight = '8px';
          favicon.style.objectFit = 'contain';
          
          item.appendChild(favicon);
          item.appendChild(document.createTextNode(bookmark.title));
          
          item.addEventListener('mouseover', () => {
            item.style.backgroundColor = '#f5f5f5';
          });
          
          item.addEventListener('mouseout', () => {
            item.style.backgroundColor = 'transparent';
          });
          
          menu.appendChild(item);
        });
      }
      
      document.body.appendChild(menu);
      
      // 点击其他区域关闭菜单
      const closeMenu = (e) => {
        if (!menu.contains(e.target)) {
          menu.remove();
          document.removeEventListener('click', closeMenu);
        }
      };
      
      setTimeout(() => {
        document.addEventListener('click', closeMenu);
      }, 0);
    });
  });

  // 添加点击事件
  button.addEventListener('click', () => {
    // 获取当前页面信息
    // 获取favicon URL
    let faviconUrl = '';
    const faviconElement = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
    if (faviconElement) {
      faviconUrl = faviconElement.href;
    } else {
      // 如果没有找到favicon标签，使用默认的favicon路径
      faviconUrl = new URL('/favicon.ico', window.location.origin).href;
    }

    const bookmark = {
      url: window.location.href,
      title: document.title,
      timestamp: new Date().getTime(),
      favicon: faviconUrl
    };

    // 保存到存储
    chrome.storage.local.get(['bookmarks'], (result) => {
      const bookmarks = result.bookmarks || [];
      // 检查是否已经收藏
      const isBookmarked = bookmarks.some(b => b.url === bookmark.url);
      if (!isBookmarked) {
        bookmarks.push(bookmark);
        chrome.storage.local.set({ bookmarks }, () => {
          button.classList.add('bookmarked');
          button.querySelector('span').textContent = '已收藏';
        });
      }
    });
  });

  // 检查当前页面是否已收藏
  chrome.storage.local.get(['bookmarks'], (result) => {
    const bookmarks = result.bookmarks || [];
    const isBookmarked = bookmarks.some(b => b.url === window.location.href);
    if (isBookmarked) {
      button.classList.add('bookmarked');
      button.querySelector('span').textContent = '已收藏';
    }
  });

  return button;
}

// 将按钮添加到页面
const button = createBookmarkButton();
document.body.appendChild(button);