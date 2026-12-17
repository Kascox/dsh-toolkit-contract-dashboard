import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));
const source = read('client.js');

function load(fetch, expose = false) {
  let registration;
  const storage = new Map();
  const window = {
    __ModuleLoader__: { load: entry => { registration = entry; } },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  };
  // Expose private helpers only inside the test VM.
  const marker = "inject: ['slots', 'layout', 'locale'],";
  runInNewContext(expose ? source.replace(marker, marker + 'loadMarket, readWatchlist, saveWatchlist, readUiPrefs,') : source, { window, fetch });
  assert.equal(registration.id, pkg.name);
  const plugin = registration.factory(id => { assert.equal(id, 'react'); return {}; });
  return { plugin, storage };
}

test('Loader, sidebar, page and locale share the public identity', () => {
  assert.ok(read(pkg.dsh.bundle.patch).includes(`name: '${pkg.name}'`));
  const { plugin } = load();
  const slots = new Map();
  plugin.apply({
    locale: { bind: ns => { assert.equal(ns, pkg.name); return key => key; }, register() {} },
    effect: install => install(),
    slots: { inject: (_, install) => install(), register: opts => slots.set(opts.name, opts) },
  });
  assert.equal(slots.get('main').key, `${pkg.name}:contracts`);
  assert.equal(slots.get('sidebar.panellist').id, slots.get('main').key);
});

test('no seeded symbols or preferences; storage is scoped and validated', () => {
  const { plugin, storage } = load(undefined, true);
  assert.equal(plugin.readWatchlist().length, 0);
  assert.equal(plugin.readUiPrefs().tab, 'mainstream');
  plugin.saveWatchlist(['TESTUSDT', 'TESTUSDT', '../invalid']);
  assert.deepEqual([...plugin.readWatchlist()], ['TESTUSDT']);
  assert.deepEqual([...storage.keys()], [`${pkg.name}.watchlist.v1`]);
});

test('public GET only, turnover ranking, deduplication and partial failure', async () => {
  const symbols = Array.from({ length: 17 }, (_, i) => ({ symbol: `C${i}USDT`, underlyingType: 'COIN', contractType: 'PERPETUAL', quoteAsset: 'USDT', status: 'TRADING' }));
  symbols.push({ ...symbols[0], symbol: 'STOCKUSDT', underlyingType: 'EQUITY', contractType: 'TRADIFI_PERPETUAL' },
    { ...symbols[0], symbol: 'HALTUSDT', status: 'HALT' });
  const fixtures = new Map([
    ['exchangeInfo', { symbols }], ['premiumIndex', []],
    ['ticker/24hr', symbols.map(({ symbol }, i) => ({ symbol, lastPrice: '1', quoteVolume: String(i) }))],
  ]);
  const requests = [];
  const { plugin } = load(async (url, options) => {
    requests.push({ url, options });
    const path = url.split('/fapi/v1/')[1];
    return { ok: !path.endsWith('=C0USDT'), json: () => fixtures.get(path) ?? { openInterest: '42' } };
  }, true);
  const snapshot = await plugin.loadMarket(['C0USDT', 'C16USDT', 'HALTUSDT', 'INVALID']);
  assert.equal(snapshot.mainstream.length, 15);
  assert.equal(snapshot.mainstream[0], 'C16USDT');
  assert.deepEqual([...snapshot.stocks], ['STOCKUSDT']);
  assert.equal(snapshot.openInterest.C0USDT, null);
  assert.equal(snapshot.openInterest.C16USDT, 42);
  const expected = [...fixtures.keys(), ...[...snapshot.mainstream, ...snapshot.stocks, 'C0USDT'].map(s => `openInterest?symbol=${s}`)];
  assert.deepEqual(requests.map(r => r.url).sort(), expected.map(p => `https://fapi.binance.com/fapi/v1/${p}`).sort());
  for (const { options } of requests) {
    assert.equal(options.method, 'GET');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.deepEqual(Object.keys(options.headers), ['accept']);
  }
});
