// Tests for js/storage.js backup and restore.
// Run with: npm test  (node --test tests/)

import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal localStorage so storage.js can run in Node.
class MemoryStorage {
  constructor() { this.map = new Map(); }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(k); }
  clear() { this.map.clear(); }
}

globalThis.localStorage = new MemoryStorage();

const storage = await import('../js/storage.js');

test('exportAll includes the in-progress draft of each template', () => {
  localStorage.clear();
  const draft = { personal: { fullName: 'Arif Hasan' }, sections: [] };
  storage.saveDraftData(draft, 'aurora');

  const backup = storage.exportAll();

  assert.equal(backup.kind, 'cvnova-backup');
  assert.deepEqual(backup.draftDataByTemplate.aurora, draft);
});

test('importJSON restores per-template drafts from a backup', () => {
  localStorage.clear();
  const draft = { personal: { fullName: 'Nadia Karim' }, sections: [] };
  const backup = {
    version: 1,
    kind: 'cvnova-backup',
    resumes: [],
    drafts: {},
    draftData: null,
    draftDataByTemplate: { aurora: draft, 'en-aurel-pro': { personal: { fullName: 'X' } } }
  };

  const res = storage.importJSON(backup);

  assert.deepEqual(storage.loadDraftData('aurora'), draft);
  assert.equal(storage.loadDraftData('en-aurel-pro').personal.fullName, 'X');
  assert.equal(res.draftRestored, true);
});

test('export/import round trip keeps template drafts', () => {
  localStorage.clear();
  const draft = { personal: { fullName: 'Round Trip' }, sections: [{ id: 'summary' }] };
  storage.saveDraftData(draft, 'nova');
  const backup = JSON.parse(JSON.stringify(storage.exportAll()));

  localStorage.clear();
  storage.importJSON(backup);

  assert.deepEqual(storage.loadDraftData('nova'), draft);
});
