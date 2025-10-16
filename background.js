chrome.commands.onCommand.addListener(async (cmd) => {
    if (cmd !== "drop-textarea") return;

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    // посылаем сигнал в активную вкладку (молча игнорим страницы без контент-скрипта)
    chrome.tabs.sendMessage(tab.id, { type: "HOTKEY_TOGGLE_TEXTAREA" }).catch(() => {});
});
