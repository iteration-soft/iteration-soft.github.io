import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidGmail,
  validateRegistration,
  validateLogin,
  validatePaymentProof,
  calculatePlanPrice,
  getRemainingVerificationMs,
  formatCountdown,
} from './validation';

test('isValidGmail accepts valid gmail and googlemail addresses and rejects others', () => {
  assert.equal(isValidGmail('alex.researcher@gmail.com'), true);
  assert.equal(isValidGmail('  Operator99@GMAIL.COM '), true);
  assert.equal(isValidGmail('team.lead@googlemail.com'), true);
  assert.equal(isValidGmail('user@yahoo.com'), false);
  assert.equal(isValidGmail('user@outlook.com'), false);
  assert.equal(isValidGmail('bad..dots@gmail.com'), false);
  assert.equal(isValidGmail('not-an-email'), false);
});

test('validateRegistration enforces Gmail, password complexity, and matching confirmation', () => {
  const invalid = validateRegistration({
    fullName: 'A',
    email: 'user@proton.me',
    password: 'short',
    confirmPassword: 'other',
    telegramHandle: 'ab',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.confirmPassword);
  assert.ok(invalid.errors.telegramHandle);

  const valid = validateRegistration({
    fullName: 'Alex Mercer',
    email: 'alex.mercer@gmail.com',
    password: 'SecurePass99',
    confirmPassword: 'SecurePass99',
    telegramHandle: '@alex_sec',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateLogin requires valid Gmail and non-empty password', () => {
  assert.equal(validateLogin({ email: 'user@gmail.com', password: 'password1' }).valid, true);
  assert.equal(validateLogin({ email: 'user@company.com', password: 'password1' }).valid, false);
  assert.equal(validateLogin({ email: 'user@gmail.com', password: '' }).valid, false);
});

test('validatePaymentProof allows any single proof (screenshot, txId, or senderAddress) and rejects empty', () => {
  const empty = validatePaymentProof({ hasScreenshot: false, txId: '', senderAddress: '' });
  assert.equal(empty.valid, false);
  assert.equal(empty.providedCount, 0);

  const onlyScreenshot = validatePaymentProof({ hasScreenshot: true, txId: '', senderAddress: '' });
  assert.equal(onlyScreenshot.valid, true);
  assert.equal(onlyScreenshot.providedCount, 1);

  const onlyTxId = validatePaymentProof({
    hasScreenshot: false,
    txId: '9f8e7d6c5b4a3210fedcba9876543210',
    senderAddress: '',
  });
  assert.equal(onlyTxId.valid, true);
  assert.equal(onlyTxId.providedCount, 1);

  const onlySender = validatePaymentProof({
    hasScreenshot: false,
    txId: '',
    senderAddress: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
  });
  assert.equal(onlySender.valid, true);
  assert.equal(onlySender.providedCount, 1);

  const malformedTx = validatePaymentProof({ hasScreenshot: false, txId: '123', senderAddress: '' });
  assert.equal(malformedTx.valid, false);
  assert.ok(malformedTx.fieldErrors.txId);
});

test('calculatePlanPrice computes monthly and 20% discounted annual USDT prices', () => {
  const monthly = calculatePlanPrice(59, 'monthly');
  assert.deepEqual(monthly, { totalUsdt: 59, monthlyEquivalentUsdt: 59, savingsUsdt: 0 });

  const annual = calculatePlanPrice(59, 'annual');
  assert.equal(annual.totalUsdt, Math.round(59 * 12 * 0.8));
  assert.equal(annual.savingsUsdt, 59 * 12 - annual.totalUsdt);
});

test('countdown helpers compute and format 30-minute waiting timer accurately', () => {
  const baseMs = Date.parse('2026-12-05T10:00:00.000Z');
  const deadline = '2026-12-05T10:30:00.000Z';
  assert.equal(getRemainingVerificationMs(deadline, baseMs), 30 * 60 * 1000);
  assert.equal(formatCountdown(30 * 60 * 1000), '30:00');
  assert.equal(formatCountdown(95 * 1000), '01:35');
  assert.equal(formatCountdown(-5000), '00:00');
});
