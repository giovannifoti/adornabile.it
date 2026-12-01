import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCharges, validateCartItems, validateCustomer } from '../netlify/lib/shared.mjs';

const customer = { fullName: 'Cliente', email: 'cliente@example.com', phone: '123', deliveryMethod: 'ritiro', dedicationType: 'nessuna' };
const items = (quantity) => validateCartItems([{ productId: 'essenza', optionId: 'unica', quantity }]);

test('tariffe di spedizione e limite concordato', () => {
  for (const [quantity, amount] of [[1, 900], [2, 900], [3, 1500]]) {
    assert.equal(calculateCharges(items(quantity), { ...customer, deliveryMethod: 'spedizione' }).shippingCents, amount);
  }
  assert.throws(() => calculateCharges(items(4), customer), /WhatsApp/);
});

test('ritiro e servizi aggiuntivi', () => {
  const validated = validateCustomer(customer);
  const customized = validateCartItems([{ productId: 'essenza', optionId: 'unica', quantity: 2, palette: 'rosa', premiumPackaging: true, dedicationType: 'cartoncino', dedication: 'Auguri' }]);
  assert.deepEqual(calculateCharges(customized, validated), { shippingCents: 0, extrasCents: 1600, shippingNote: 'Ritiro a Reggio Calabria' });
  const vinyl = validateCartItems([{ productId: 'essenza', optionId: 'unica', quantity: 1, dedicationType: 'vinile', dedication: 'Auguri' }]);
  assert.equal(calculateCharges(vinyl, validated).extrasCents, 500);
  assert.throws(() => validateCartItems([{ productId: 'essenza', optionId: 'unica', quantity: 1, dedicationType: 'vinile' }]));
});

test('Essenza Iniziale e prezzi sono verificati dal server', () => {
  const [item] = validateCartItems([{ productId: 'lettera-floreale', optionId: 'unica', quantity: 1, unitPriceCents: 1 }]);
  assert.equal(item.unitPriceCents, 3500);
  assert.throws(() => validateCartItems([{ productId: 'lettera-floreale', optionId: 'grande', quantity: 1 }]));
  assert.throws(() => validateCartItems([{ productId: 'essenza-evento', optionId: 'unica', quantity: 1 }]));
});
