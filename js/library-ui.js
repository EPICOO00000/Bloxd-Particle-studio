// Bloxd Particle Studio: the My scenes window, a card with a small picture
// for every scene the browser keeps. Where the scenes are kept is in
// js/library.js; what the studio does when one is opened, made or deleted is
// in js/app.js.

import { whenText, MAX_NAME, SCENE_KEY } from './library.js';
import { $, h, selectOnEntry } from './ui.js';

const count = (n, word) => `${n.toLocaleString('en')} ${word}${n === 1 ? '' : 's'}`;

/**
 * hooks:
 *   list()           : the scenes, the one changed last first (see list() in js/library.js)
 *   current()        : the id of the scene that is open
 *   refresh()        : the scene that is open goes into the list as it is now, with a new picture
 *   open(id)         : opens a scene; true when it is the one that is open now
 *   fresh()          : a new empty scene; true when there is one now
 *   rename(id, name) : gives the name the scene has after that
 *   duplicate(id)    : a copy, as a scene of its own; gives its name, or null
 *   remove(id)       : deletes a scene; gives a function that brings it back, or null
 *   trouble()        : why scenes are not kept in this browser: { text, kind }, or null
 * What a hook has to say while the window is open, it says with say().
 */
export function createScenes(hooks) {
  const dialog = $('#scenes-dialog');
  const grid = $('#scenes-grid');
  const status = $('#scenes-status');
  const deleted = $('#scenes-deleted');
  const search = $('#scenes-search');
  const folderFilter = $('#scenes-folder');
  let said = null; // what the window says about the last thing done: { text, kind, undo }
  let opening = false; // the window is on its way up: what is said now is for it

  /** The line (or two) above the cards: what is wrong with the store, and what was done last. */
  function report() {
    const trouble = hooks.trouble();
    // (replaceChildren() would write the word "null" for a line that is not there)
    status.replaceChildren(...[
      trouble ? h('p', { class: trouble.kind || 'warn' }, trouble.text) : null,
      said ? h('p', said.kind ? { class: said.kind } : {}, said.text, said.undo ? h('button', { type: 'button', class: 'undo', onclick: said.undo }, 'Undo') : null) : null,
    ].filter(Boolean));
  }

  /** The card of one scene. */
  function card(entry, open) {
    // (a click into the name selects it, so typing replaces it: as in every box of the page)
    const name = selectOnEntry(h('input', {
      class: 'scene-name', type: 'text', maxLength: MAX_NAME, value: entry.name, spellcheck: false, autocomplete: 'off',
      'aria-label': `Name of the scene ${entry.name}`, title: 'Click to give the scene another name',
    }));
    const picture = h('button', {
      type: 'button', class: 'scene-pic', title: open ? 'This scene is open. Click to go back to it' : `Open "${entry.name}"`,
      onclick: () => { if (hooks.open(entry.id)) dialog.close(); else render(); },
    },
    entry.thumb ? h('img', { src: entry.thumb, alt: '', draggable: false }) : h('span', { class: 'blank' }, 'No picture yet'),
    open ? h('span', { class: 'badge' }, 'Open') : null);
    name.onchange = () => {
      const now = hooks.rename(entry.id, name.value);
      name.value = now;
      entry.name = now;
      picture.title = open ? picture.title : `Open "${now}"`;
      name.setAttribute('aria-label', `Name of the scene ${now}`);
    };
    name.onkeydown = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); name.blur(); }
      // (Esc while typing: the old name is back, and the window stays open)
      else if (e.key === 'Escape' && name.value !== entry.name) { e.preventDefault(); e.stopPropagation(); name.value = entry.name; }
    };
    const folder = h('input', { type: 'text', maxLength: 40, value: entry.folder || '', placeholder: 'Unfiled', 'aria-label': `Folder for ${entry.name}` });
    const tags = h('input', { type: 'text', maxLength: 250, value: (entry.tags || []).join(', '), placeholder: 'comma, separated', 'aria-label': `Tags for ${entry.name}` });
    const organise = h('details', { class: 'scene-organize' }, h('summary', {}, 'Folder & tags'),
      h('label', {}, 'Folder', folder), h('label', {}, 'Tags', tags),
      h('button', { type: 'button', onclick: () => {
        const result = hooks.organize(entry.id, folder.value, tags.value);
        said = result.error ? { text: result.error, kind: 'warn' } : result.kept
          ? { text: `Organised "${entry.name}".` } : { text: 'Browser storage is full: these labels may be lost after closing this tab.', kind: 'warn' };
        render();
      } }, 'Save labels'));
    return h('div', { class: `scene-card${open ? ' is-open' : ''}`, 'data-id': entry.id },
      picture,
      name,
      h('div', { class: 'scene-meta' }, [count(entry.count, 'object'), whenText(entry.updated)].filter(Boolean).join(' · ')),
      entry.folder || entry.tags.length ? h('div', { class: 'scene-meta', title: [entry.folder, ...entry.tags].filter(Boolean).join(' · ') }, [entry.folder, ...entry.tags].filter(Boolean).join(' · ')) : null,
      organise,
      h('div', { class: 'scene-tools' },
        h('button', {
          type: 'button', title: `A copy of "${entry.name}", as a scene of its own`,
          onclick: () => {
            const made = hooks.duplicate(entry.id);
            said = made ? { text: `Copied: "${made}" is a scene of its own now.` } : { text: 'My scenes is full: delete a scene first.', kind: 'warn' };
            render();
          },
        }, 'Copy'),
        h('button', {
          type: 'button', class: 'danger', title: `Delete "${entry.name}"`,
          onclick: () => {
            const back = hooks.remove(entry.id);
            if (back) {
              said = {
                text: `Deleted "${entry.name}".`,
                undo: () => { back(); said = { text: `"${entry.name}" is back.` }; render(); },
              };
            }
            render();
          },
        }, 'Delete')));
  }

  /** Draws the cards again: the list as it is now. */
  function render() {
    const open = hooks.current();
    const at = grid.scrollTop;
    const entries = hooks.list();
    const was = folderFilter.value;
    folderFilter.replaceChildren(h('option', { value: '' }, 'All folders'), h('option', { value: 'unfiled' }, 'Unfiled'), ...[...new Set(entries.map((e) => e.folder).filter(Boolean))].sort((a,b) => a.localeCompare(b)).map((name) => h('option', { value: `folder:${name}` }, name)));
    folderFilter.value = [...folderFilter.options].some((o) => o.value === was) ? was : '';
    const term = search.value.trim().toLowerCase();
    const shown = entries.filter((e) => (!folderFilter.value || (folderFilter.value === 'unfiled' ? !e.folder : e.folder === folderFilter.value.slice(7))) && [e.name, e.folder, ...e.tags].join(' ').toLowerCase().includes(term));
    grid.replaceChildren(
      h('button', {
        type: 'button', class: 'scene-new', title: 'A new empty scene',
        onclick: () => { if (hooks.fresh()) dialog.close(); else render(); },
      }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), 'New scene'),
      ...shown.map((entry) => card(entry, entry.id === open)),
      !shown.length && entries.length ? h('p', { class: 'note' }, 'No scenes match these filters.') : null);
    grid.scrollTop = at;
    const backups = hooks.deleted ? hooks.deleted() : [];
    deleted.replaceChildren(...(backups.length ? backups.map((entry) => h('div', { class: 'revision-row' },
      h('span', {}, `${entry.raw.name || 'Scene'} · ${new Date(entry.time).toLocaleString()}`),
      h('button', { type: 'button', onclick: () => {
        const error = hooks.restoreDeleted(entry);
        said = error ? { text: error, kind: 'warn' } : { text: `Restored "${entry.raw.name || 'Scene'}" to My scenes.` };
        render();
      } }, 'Restore'))) : [h('p', { class: 'note' }, 'No deleted scenes kept here.')]));
    report();
  }

  search.addEventListener('input', render);
  folderFilter.addEventListener('change', render);

  // another tab made, changed or deleted a scene while the window is open here
  window.addEventListener('storage', (e) => {
    if (!dialog.open || (e.key !== null && !String(e.key).startsWith(SCENE_KEY))) return;
    if (grid.contains(document.activeElement) && document.activeElement.matches('input')) return; // Do not discard a name or labels being typed.
    render();
  });

  return {
    /** Open the window. */
    show() {
      said = null;
      search.value = ''; folderFilter.value = '';
      opening = true;
      try {
        hooks.refresh();
      } finally {
        opening = false;
      }
      render();
      if (!dialog.open) dialog.showModal();
      grid.scrollTop = 0;
      const mine = grid.querySelector('.scene-card.is-open .scene-pic');
      if (mine) mine.focus();
    },
    /** Shut it: another scene is open now, by another way than this window. */
    hide() {
      if (dialog.open) dialog.close();
    },
    /**
     * Words about the scenes, for the line above the cards. True when the
     * window is there to show them; else they are for a toast (a toast lies
     * under an open window, where nobody reads it).
     */
    say(text, kind = '') {
      if (!dialog.open && !opening) return false;
      said = { text, kind };
      if (dialog.open) report();
      return true;
    },
    /** For tests. */
    debug: () => ({
      open: dialog.open,
      cards: [...grid.querySelectorAll('.scene-card')].map((el) => ({
        id: el.dataset.id, name: el.querySelector('.scene-name').value, meta: el.querySelector('.scene-meta').textContent,
        picture: !!el.querySelector('img'), open: el.classList.contains('is-open'),
      })),
      status: [...status.querySelectorAll('p')].map((p) => p.firstChild ? p.firstChild.textContent : ''),
    }),
  };
}
