// Embed on any site: <script src="https://YOUR-HOST/widget.js" defer></script>
(() => {
  const base = new URL('.', document.currentScript.src);
  const style = document.createElement('style');
  style.textContent = `
    .tgr-launch{position:fixed;right:20px;bottom:20px;z-index:2147483000;display:flex;align-items:center;gap:10px;height:60px;padding:0 20px 0 12px;border:1px solid #ad4ffb;border-radius:999px;background:#170d22;color:#fff;font:600 16px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 32px -8px rgba(0,0,0,.6)}
    .tgr-launch img{width:36px;height:40px;object-fit:contain}
    .tgr-launch:focus-visible{outline:2px solid #c77dff;outline-offset:3px}
    .tgr-frame{position:fixed;right:20px;bottom:92px;z-index:2147483001;width:400px;height:min(640px,calc(100dvh - 112px));border:0;border-radius:16px;box-shadow:0 24px 60px -12px rgba(0,0,0,.6);color-scheme:dark;visibility:hidden;opacity:0;transform:translateY(16px) scale(.98);transform-origin:bottom right;transition:opacity .2s,transform .3s cubic-bezier(.16,1,.3,1),visibility 0s .3s}
    .tgr-frame.open{visibility:visible;opacity:1;transform:none;transition:opacity .2s,transform .3s cubic-bezier(.16,1,.3,1)}
    @media (max-width:520px){.tgr-frame{inset:0;width:100%;height:100dvh;border-radius:0}}
    @media (prefers-reduced-motion:reduce){.tgr-frame,.tgr-frame.open{transition:none}}`;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tgr-launch';
  button.setAttribute('aria-expanded', 'false');
  const img = new Image();
  img.src = new URL('assets/shield.png', base);
  img.alt = '';
  button.append(img, 'ATV Support');

  const frame = document.createElement('iframe');
  frame.className = 'tgr-frame';
  frame.title = 'ATV Support chat';

  const toggle = open => {
    if (open && !frame.src) frame.src = new URL('embed', base);
    frame.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    if (open) frame.focus(); else button.focus();
  };
  button.onclick = () => toggle(!frame.classList.contains('open'));
  addEventListener('message', e => {
    if (e.source === frame.contentWindow && e.data === 'tgr-chat-close') toggle(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && frame.classList.contains('open')) toggle(false);
  });
  document.head.append(style);
  document.body.append(frame, button);
})();
