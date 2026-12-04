export class UIManager {
  constructor() {
    this.overlay = document.querySelector('#overlay');
    this.content = document.querySelector('#dialogContent');
    this.closeButton = document.querySelector('#closeDialog');
    this.onClose = () => {};
    this.previousFocus = null;
    this.closeButton.onclick = () => this.close();
    this.overlay.addEventListener('click', (event) => { if (event.target === this.overlay) this.close(); });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.overlay.classList.contains('hidden')) { event.preventDefault(); this.close(); }
      if (event.key === 'Tab' && !this.overlay.classList.contains('hidden')) this.trapFocus(event);
    });
  }
  open(html, onClose = () => {}) {
    if (this.overlay.classList.contains('hidden')) this.previousFocus = document.activeElement;
    this.content.innerHTML = html;
    this.onClose = onClose;
    this.overlay.classList.remove('hidden');
    requestAnimationFrame(() => {
      const target = this.content.querySelector('.academic-lab #labHeaderClose, .challenge-close, #closeDialog, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
      (target || this.closeButton).focus();
    });
  }
  trapFocus(event) {
    const items = [...this.overlay.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])')].filter((item) => item.getClientRects().length && getComputedStyle(item).visibility !== 'hidden');
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || !this.overlay.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  close() {
    if (this.overlay.classList.contains('hidden')) return;
    this.overlay.classList.add('hidden');
    this.onClose();
    if (this.previousFocus?.isConnected) this.previousFocus.focus();
  }
  get isOpen() { return !this.overlay.classList.contains('hidden'); }
}
