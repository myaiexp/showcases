// The editable HTML text the generated font is shown in
export function editableText(pane: HTMLElement, family: string, text: string, preview: boolean): HTMLDivElement {
  const box = document.createElement('div');
  box.textContent = text;
  box.contentEditable = preview ? 'false' : 'plaintext-only';
  box.spellcheck = false;
  box.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
    padding:16px 24px;text-align:center;outline:none;color:#e8e6e3;line-height:1.15;
    font-family:'${family}', sans-serif;font-size:${preview ? 56 : 64}px`;
  pane.append(box);
  return box;
}
