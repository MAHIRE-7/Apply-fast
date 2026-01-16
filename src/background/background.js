chrome.runtime.onInstalled.addListener(() => {
  console.log('Job Autofill Assistant installed');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getProfile') {
    chrome.storage.sync.get('profile', (data) => {
      sendResponse({ profile: data.profile });
    });
    return true;
  }
});
