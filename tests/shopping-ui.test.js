import test from 'node:test';
import assert from 'node:assert/strict';
import { renderShoppingPage, shoppingEntryForm } from '../src/shopping-ui.js';
import { walletRecordForm } from '../src/wallet-ui.js';

test('购物计划显示现金、食材统计和逐笔结余', () => {
  const html = renderShoppingPage({ date: '2026-11-30', walletRecords: [{ date: '2026-11-01', type: '转移现金', mmk: 500000 }], entries: [{ id: 's1', date: '2026-11-02', itemName: '白菜', category: '蔬菜', quantity: 2, weight: 1.5, totalPrice: 80000 }] });
  assert.match(html, /购物现金余额/);
  assert.match(html, /食材采购统计/);
  assert.match(html, /白菜/);
  assert.match(html, /420,000 K/);
  assert.match(html, /data-edit-shopping="s1"/);
});

test('购物和钱包表单包含正确的资金入口', () => {
  assert.match(shoppingEntryForm({}, '2026-11-30'), /name="totalPrice"/);
  assert.match(shoppingEntryForm({}, '2026-11-30'), /name="collection" value="shoppingEntries"/);
  assert.match(walletRecordForm({ type: '转移现金' }, [], '2026-11-30'), /转移现金/);
  assert.match(walletRecordForm({ type: '转出现金' }, [], '2026-11-30'), /转出现金/);
});

test('购物页面按月份显示统计、明细和现金转出入口', () => {
  const html = renderShoppingPage({ month: '2026-11', date: '2026-11-30', walletRecords: [{ type: '转移现金', mmk: 500000, date: '2026-11-01' }], entries: [{ id: 'nov', date: '2026-11-02', itemName: '米', category: '食材', quantity: 1, totalPrice: 100000 }, { id: 'dec', date: '2026-12-01', itemName: '菜', category: '蔬菜', quantity: 1, totalPrice: 20000 }] });
  assert.match(html, /2026年11月/);
  assert.match(html, /1 条记录/);
  assert.doesNotMatch(html, /西红柿/);
  assert.match(html, /转出现金到钱包/);
  assert.match(html, /data-shopping-month="next"/);
});
