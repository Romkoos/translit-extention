let box;
let textarea;

function ensureBox() {
    if (box) return;

    box = document.createElement("div");
    box.id = "hk-textarea-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Quick input");

    Object.assign(box.style, {
        position: "fixed",
        top: "24px",
        right: "24px",
        zIndex: "2147483647",
        display: "none",
        background: "rgba(17,17,17,0.98)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: "12px",
        boxShadow: "0 10px 36px rgba(0,0,0,0.35)",
        padding: "12px",
        width: "min(520px, 92vw)"
    });

    textarea = document.createElement("textarea");
    textarea.placeholder = "Введите текст…";
    Object.assign(textarea.style, {
        width: "100%",
        minHeight: "140px",
        outline: "none",
        border: "1px solid rgba(255,255,255,0.16)",
        borderRadius: "10px",
        padding: "10px 12px",
        background: "#1a1a1a",
        color: "#eee",
        font: "16px/1.4 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
        resize: "vertical",
    });

    const hint = document.createElement("div");
    hint.textContent = "Enter — копировать в буфер; Esc / клик вне — закрыть";
    Object.assign(hint.style, {
        marginTop: "8px",
        fontSize: "12px",
        opacity: "0.7",
        color: "#ddd",
        userSelect: "none"
    });

    box.appendChild(textarea);
    box.appendChild(hint);
    document.documentElement.appendChild(box);

    // Изоляция событий от страницы
    // box.addEventListener("keydown", (e) => e.stopPropagation(), true);
    // box.addEventListener("keyup", (e) => e.stopPropagation(), true);
    // box.addEventListener("keypress", (e) => e.stopPropagation(), true);
    box.addEventListener("wheel", (e) => e.stopPropagation(), { capture: true });

    // Закрытие по клику вне
    document.addEventListener("mousedown", onDocClick, true);

    // Горячие клавиши внутри панели
    box.addEventListener("keydown", async (e) => {
        if (e.key === "Escape") {
            e.preventDefault();
            toggle(false);
        }
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            await copyToClipboard(textarea.value);
            toggle(false);
        }
    });
}

function onDocClick(e) {
    if (!box || box.style.display === "none") return;
    if (!box.contains(e.target)) toggle(false);
}

function toggle(force) {
    ensureBox();
    const show = force ?? (box.style.display === "none");
    box.style.display = show ? "block" : "none";
    if (show) {
        textarea.value = "";
        // Автофокус при показе
        setTimeout(() => textarea.focus({ preventScroll: true }), 0);
    }
}

async function copyToClipboard(text) {
    const val = String(text ?? "");
    try {
        // Современный путь
        await navigator.clipboard.writeText(val);
        return true;
    } catch {
        // Фоллбек через временное поле
        try {
            const tmp = document.createElement("textarea");
            tmp.value = val;
            // вне экрана
            tmp.style.position = "fixed";
            tmp.style.left = "-9999px";
            document.body.appendChild(tmp);
            tmp.focus();
            tmp.select();
            const ok = document.execCommand("copy"); // требует clipboardWrite в манифесте
            tmp.remove();
            return ok;
        } catch {
            return false;
        }
    }
}

// Сообщение от background по хоткею
chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "HOTKEY_TOGGLE_TEXTAREA") toggle();
});
