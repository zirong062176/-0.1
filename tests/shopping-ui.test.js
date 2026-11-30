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
  assert.match(walletRecordForm({ type: '转移现金' }, [], '2026-11-30'), /转移现金/);
});
