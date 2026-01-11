// ポップアップのJavaScript

document.addEventListener('DOMContentLoaded', () => {
  const toggleMonochrome = document.getElementById('toggle-monochrome');
  const toggleWhitelist = document.getElementById('toggle-whitelist');
  const whitelistStatus = document.getElementById('whitelist-status');
  
  let currentUrl = '';
  let isInWhitelist = false;
  
  // 現在のタブのURLを取得
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      const url = new URL(tabs[0].url);
      currentUrl = url.hostname;
      
      // ホワイトリストの状態を確認
      checkWhitelistStatus();
    }
  });
  
  // 現在の拡張機能の状態を取得
  chrome.runtime.sendMessage({ action: 'getState' }, (response) => {
    if (response) {
      toggleMonochrome.checked = response.enabled;
    }
  });
  
  // グレースケールトグルの変更イベント
  toggleMonochrome.addEventListener('change', () => {
    const enabled = toggleMonochrome.checked;
    
    chrome.runtime.sendMessage({ 
      action: 'setState', 
      enabled: enabled 
    });
  });
  
  // ホワイトリストの状態を確認
  function checkWhitelistStatus() {
    chrome.storage.sync.get(['whitelist'], (result) => {
      const whitelist = result.whitelist || [];
      isInWhitelist = whitelist.includes(currentUrl);
      
      // ボタンのテキストを更新
      toggleWhitelist.textContent = isInWhitelist ? 
        'このサイトをホワイトリストから削除' : 
        'このサイトをホワイトリストに追加';
      
      // ステータステキストを更新
      whitelistStatus.textContent = isInWhitelist ? 
        'このサイトはホワイトリストに登録されています（グレースケールは適用されません）' : 
        '';
    });
  }
  
  // ホワイトリストトグルの変更イベント
  toggleWhitelist.addEventListener('click', () => {
    chrome.runtime.sendMessage({ 
      action: 'toggleWhitelist', 
      url: currentUrl,
      add: !isInWhitelist
    }, (response) => {
      if (response && response.success) {
        // 状態を更新
        checkWhitelistStatus();
        
        // 現在のタブに変更を通知
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, { 
              action: 'toggle', 
              enabled: !isInWhitelist ? false : toggleMonochrome.checked 
            });
          }
        });
      }
    });
  });
}); 