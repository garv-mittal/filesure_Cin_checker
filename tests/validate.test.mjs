import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, checkBatch } from '../lib/validate.mjs';
test('decodes CIN and preserves serial', () => {
  const r = validate('L17110MH1973PLC019786', 1, 2026);
  assert.equal(r.status, 'Format valid');
  assert.equal(r.fields.State, 'Maharashtra');
  assert.equal(r.fields['Registration number'], '019786');
});
test('LLP has no state or year', () =>
  assert.equal(validate('AAA-1234', 1).fields.Year, 'Not encoded'));
test('normalization, blanks, duplicate line references', () => {
  const r = checkBatch(' aaa-1234 \r\n\r\nAAA-1234');
  assert.equal(r.length, 2);
  assert.equal(r[1].duplicate, 1);
  assert.equal(r[1].line, 3);
});
test('invalid segments and future year', () => {
  assert.equal(validate('X17110MH1973PLC019786', 1).status, 'Invalid format');
  assert.equal(validate('L17110MH9999PLC019786', 1, 2026).status, 'Invalid format');
  assert.equal(validate('AAA1234', 1).status, 'Invalid format');
  assert.equal(validate('AAA-12 4', 1).status, 'Invalid format');
});
test('unknown codes are warnings', () =>
  assert.equal(validate('U17110ZZ1973XYZ019786', 1).status, 'Review needed'));
test('batch limits do not truncate', () => {
  assert.throws(() => checkBatch('A'.repeat(100001)));
  assert.throws(() => checkBatch('AAA-1234\n'.repeat(1001)));
  assert.equal(checkBatch('AAA-1234\n'.repeat(1000)).length, 1000);
});

// Examples establish decoding expectations, not proof of registry issuance.
test('public, private, government and OPC types decode independently of listing', () => {
  for (const [code, expected] of [
    ['PLC', 'Public limited company'],
    ['PTC', 'Private limited company'],
    ['GOI', 'Union government company'],
    ['SGC', 'State government company'],
    ['OPC', 'One-person company'],
  ]) {
    const r = validate(`U62013MH2023${code}411571`, 1, 2026);
    assert.equal(r.status, 'Format valid');
    assert.equal(r.fields.Type, expected);
    assert.equal(r.fields.Listing, 'Unlisted');
  }
});
test('short and long identifiers give length-specific errors, without decoding shifted fields', () => {
  for (const value of ['L17110MH1973PLC01978', 'L17110MH1973PLC0197860']) {
    const r = validate(value, 1, 2026);
    assert.match(r.errors.join(' '), /21 characters/);
    assert.equal(r.fields, null);
  }
  for (const value of ['AAA-123', 'AAA-12345', 'AAA-123456789012345678']) {
    const r = validate(value, 1, 2026);
    assert.match(r.errors.join(' '), /8 characters/);
    assert.equal(r.fields, null);
  }
});
test('each CIN segment reports its own malformed characters', () => {
  const base = 'L17110MH1973PLC019786';
  for (const [index, char, message] of [
    [0, 'X', 'Character 1'],
    [1, 'A', 'Characters 2–6'],
    [6, '1', 'Characters 7–8'],
    [8, 'A', 'Characters 9–12'],
    [12, '1', 'Characters 13–15'],
    [15, 'A', 'Characters 16–21'],
  ]) {
    const r = validate(base.slice(0, index) + char + base.slice(index + 1), 1, 2026);
    assert.ok(
      r.errors.some((e) => e.includes(message)),
      message,
    );
    assert.equal(r.fields, null);
  }
});
test('internal whitespace, punctuation, Unicode letters and digits are never silently repaired', () => {
  for (const value of [
    'AAA-12 4',
    'AAA–1234',
    'ＡAA-1234',
    'AAA-１２３４',
    'AAA-12\t4',
    'L17110MH1973PLC01978!',
    'L17110MH1973PLC01978\u200b',
  ]) {
    const r = validate(value, 1, 2026);
    assert.equal(r.status, 'Invalid format', value);
    assert.equal(r.fields, null);
  }
});
test('unknown state and type codes warn independently and preserve known fields', () => {
  for (const [value, n] of [
    ['U17110ZZ1973PLC019786', 1],
    ['U17110MH1973XYZ019786', 1],
    ['U17110ZZ1973XYZ019786', 2],
  ]) {
    const r = validate(value, 1, 2026);
    assert.equal(r.status, 'Review needed');
    assert.equal(r.errors.length, 0);
    assert.equal(r.warnings.length, n);
    assert.equal(r.fields.Year, '1973');
  }
  assert.equal(validate('U17110TG1973PLC019786', 1, 2026).fields.State, 'Telangana');
});
test('year checks use an injected reference year, without inventing a historical lower bound', () => {
  for (const [year, status] of [
    ['0000', 'Invalid format'],
    ['0001', 'Format valid'],
    ['1850', 'Format valid'],
    ['2026', 'Format valid'],
    ['2027', 'Invalid format'],
  ]) {
    assert.equal(validate(`U17110MH${year}PLC019786`, 1, 2026).status, status, year);
  }
});
test('foreign registration identifiers are unsupported, not domestic LLPs', () => {
  for (const value of ['F12345', 'FAAA-1234']) {
    const r = validate(value, 1, 2026);
    assert.equal(r.kind, 'Unknown');
    assert.match(r.errors.join(' '), /Foreign identifiers are not supported/);
    assert.equal(r.fields, null);
  }
});
test('mixed batch retains input order, original line numbers and normalized duplicates', () => {
  const r = checkBatch(
    ' l17110mh1973plc019786 \r\n\r\nAAA-1234\nAAA-123\rU17110ZZ1973PLC019786\naaa-1234',
    2026,
  );
  assert.deepEqual(
    r.map((x) => x.line),
    [1, 3, 4, 5, 6],
  );
  assert.deepEqual(
    r.map((x) => x.status),
    ['Format valid', 'Format valid', 'Invalid format', 'Review needed', 'Format valid'],
  );
  assert.equal(r[0].normalized, true);
  assert.equal(r[0].raw, ' l17110mh1973plc019786 ');
  assert.equal(r[4].duplicate, 3);
  assert.deepEqual(checkBatch(' \r\n\t\n'), []);
});
test('no unverified reserved-serial or industry-code restrictions are invented', () => {
  assert.equal(validate('AAA-0000', 1, 2026).status, 'Format valid');
  const r = validate('U00000MH2026PTC000000', 1, 2026);
  assert.equal(r.status, 'Format valid');
  assert.equal(r.fields['Registration number'], '000000');
});
