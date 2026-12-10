import test from 'node:test';
import assert from 'node:assert/strict';
import { generateRecord, normalizeDomain, normalizeReportAddress } from './generator.mjs';

test('default monitoring record has exact DNS fields', () => {
  assert.deepEqual(generateRecord({ domain: ' Example.COM. ' }), {
    domain: 'example.com', host: '_dmarc.example.com', relativeHost: '_dmarc', type: 'TXT',
    value: 'v=DMARC1; p=none', externalReport: false, authorizationHost: null,
    authorizationValue: null, reportAddress: null, policy: 'none', pct: 100
  });
});

test('enforcement options serialize once in stable order', () => {
  const record = generateRecord({ domain: 'example.com', policy: 'quarantine', subdomainPolicy: 'reject', adkim: 's', aspf: 's', pct: '25', rua: 'dmarc@example.com' });
  assert.equal(record.value, 'v=DMARC1; p=quarantine; sp=reject; adkim=s; aspf=s; pct=25; rua=mailto:dmarc@example.com');
  assert.equal(record.externalReport, false);
});

test('external report destination shows the RFC authorization record', () => {
  const record = generateRecord({ domain: 'example.com', policy: 'reject', rua: 'mailto:reports@processor.net' });
  assert.equal(record.authorizationHost, 'example.com._report._dmarc.processor.net');
  assert.equal(record.authorizationValue, 'v=DMARC1');
  assert.equal(record.value, 'v=DMARC1; p=reject; rua=mailto:reports@processor.net');
});

test('invalid domains and report addresses are rejected', () => {
  for (const domain of ['bad', '_dmarc.example.com', 'a..com', '-bad.com', 'bad-.com', 'éxample.com', 'a'.repeat(64) + '.com']) {
    assert.throws(() => normalizeDomain(domain));
  }
  for (const address of ['x', 'two@@example.com', 'a b@example.com', 'a@example.com,other@example.com', 'a@bad_domain.com']) {
    assert.throws(() => normalizeReportAddress(address));
  }
});

test('invalid choices and percentages cannot enter the TXT value', () => {
  for (const change of [{policy:'invalid'}, {subdomainPolicy:'invalid'}, {adkim:'x'}, {aspf:'x'}, {pct:-1}, {pct:101}, {pct:2.5}, {pct:''}, {pct:'x'}]) {
    assert.throws(() => generateRecord({domain:'example.com', ...change}));
  }
});
