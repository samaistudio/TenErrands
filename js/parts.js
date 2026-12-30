// Small building blocks for the shop pages.
export const money = (n) => n.toFixed(2);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const radio = (name, value, v, label, more = '') =>
  `<label class="pick"><input type="radio" name="${name}" value="${value}"${v[name] === value ? ' checked' : ''}><span><b>${label}</b>${more ? `<small>${more}</small>` : ''}</span></label>`;
export const box = (name, v, label) =>
  `<label class="box"><input type="checkbox" name="${name}"${v[name] ? ' checked' : ''}><span>${label}</span></label>`;
export const select = (name, v, label, options) =>
  `<label class="field"><span>${label}</span><select name="${name}">${options.map((o) => `<option value="${o}"${v[name] === o ? ' selected' : ''}>${o || 'Please choose'}</option>`).join('')}</select></label>`;
export const text = (name, v, label) =>
  `<label class="field"><span>${label}</span><input type="text" name="${name}" value="${esc(v[name])}" autocomplete="off"></label>`;
export const button = (id, label, kind = 'main') => `<button type="submit" class="${kind}" value="${id}">${label}</button>`;
export const row = (...b) => `<div class="buttons">${b.join('')}</div>`;
