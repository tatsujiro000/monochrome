// バックグラウンドスクリプト
let enabled = false;

// 初期設定の読み込み
chrome.storage.sync.get(['enabled', 'whitelist'], (result) => {
  if (result.enabled !== undefined) {
    enabled = result.enabled;
  } else {
    // デフォルトでは無効
    chrome.storage.sync.set({ enabled: false });
  }
  
  // ホワイトリストが未設定の場合は初期化
  if (!result.whitelist) {
    chrome.storage.sync.set({ whitelist: [] });
  }
  
  updateIcon();
});

// アイコンの更新
function updateIcon() {
  const iconPath = enabled ? 
    {
      16: 'images/icon16_active.png',
      48: 'images/icon48_active.png',
      128: 'images/icon128_active.png'
    } : 
    {
      16: 'images/icon16.png',
      48: 'images/icon48.png',
      128: 'images/icon128.png'
    };
  
  chrome.action.setIcon({ path: iconPath });
}

// 拡張機能のアイコンがクリックされたときの処理
chrome.action.onClicked.addListener((tab) => {
  // ポップアップがあるので、ここでは特に何もしない
});

// タブが更新されたときの処理
chrome.webNavigation.onCompleted.addListener((details) => {
  if (details.frameId === 0) { // メインフレームのみ
    chrome.storage.sync.get(['enabled', 'whitelist'], (result) => {
      if (result.enabled) {
        // 現在のURLがホワイトリストに含まれているか確認
        chrome.tabs.get(details.tabId, (tab) => {
          const hostname = new URL(tab.url).hostname;
          const whitelist = result.whitelist || [];
          
          if (!whitelist.includes(hostname)) {
            // ホワイトリストに含まれていない場合はグレースケールを適用
            chrome.tabs.sendMessage(details.tabId, { 
              action: 'toggle', 
              enabled: true 
            });
          }
        });
      }
    });
  }
});

// メッセージリスナー
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getState') {
    sendResponse({ enabled: enabled });
  } else if (request.action === 'setState') {
    enabled = request.enabled;
    chrome.storage.sync.set({ enabled: enabled });
    updateIcon();
    
    // 現在開いているすべてのタブに状態を通知
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, { 
          action: 'toggle', 
          enabled: enabled 
        }).catch(() => {
          // タブがメッセージを受け取れない場合は無視
        });
      });
    });
    
    sendResponse({ success: true });
  } else if (request.action === 'toggleWhitelist') {
    const url = request.url;
    
    chrome.storage.sync.get(['whitelist'], (result) => {
      let whitelist = result.whitelist || [];
      
      if (request.add) {
        // ホワイトリストに追加
        if (!whitelist.includes(url)) {
          whitelist.push(url);
        }
      } else {
        // ホワイトリストから削除
        whitelist = whitelist.filter(item => item !== url);
      }
      
      chrome.storage.sync.set({ whitelist: whitelist });
      sendResponse({ success: true, whitelist: whitelist });
    });
    
    return true; // 非同期レスポンスのために必要
  }
}); 