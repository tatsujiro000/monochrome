// グレースケールの適用・解除を行うメインスクリプト
let enabled = false;

// グレースケールスタイルを適用
function applyMonochrome() {
  const style = document.createElement('style');
  style.id = 'monochrome-style';
  style.textContent = `
    html {
      filter: grayscale(100%) !important;
      -webkit-filter: grayscale(100%) !important;
    }
  `;
  document.head.appendChild(style);
}

// グレースケールスタイルを解除
function removeMonochrome() {
  const style = document.getElementById('monochrome-style');
  if (style) {
    style.remove();
  }
}

// 設定を読み込み
chrome.storage.sync.get(['enabled', 'whitelist'], (result) => {
  if (result.enabled !== undefined) {
    enabled = result.enabled;
  }
  
  // ホワイトリストの確認
  const currentUrl = window.location.hostname;
  const whitelist = result.whitelist || [];
  
  if (whitelist.includes(currentUrl)) {
    enabled = false;
  }
  
  if (enabled) {
    applyMonochrome();
  }
});

// 拡張機能からのメッセージを受信
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggle') {
    enabled = request.enabled;
    
    if (enabled) {
      applyMonochrome();
    } else {
      removeMonochrome();
    }
    
    sendResponse({ success: true });
  }
}); 