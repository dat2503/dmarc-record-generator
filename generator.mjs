const POLICIES = new Set(['none', 'quarantine', 'reject']);
const ALIGNMENT = new Set(['r', 's']);

export function normalizeDomain(value) {
  const domain = String(value ?? '').trim().toLowerCase().replace(/\.$/, '');
  if (!domain || domain.length > 253 || !domain.includes('.')) throw new Error('Enter a valid domain such as example.com.');
  const labels = domain.split('.');
  if (labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new Error('Use an ASCII domain with valid DNS labels (no spaces, underscores, or leading/trailing hyphens). Convert internationalized names to Punycode first.');
  }
  if (!/[a-z]/.test(labels.at(-1))) throw new Error('The domain needs a valid alphabetic top-level label.');
  return domain;
}

export function normalizeReportAddress(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const email = raw.replace(/^mailto:/i, '');
  const parts = email.split('@');
  if (parts.length !== 2 || !/^[a-zA-Z0-9.!#$%&'*+\-/=?^_`{|}~]+$/.test(parts[0]) ||
      parts[0].length > 64 || email.length > 254 || parts[0].startsWith('.') ||
      parts[0].endsWith('.') || parts[0].includes('..')) {
    throw new Error('Enter one plain report email address, such as dmarc@example.com.');
  }
  const host = normalizeDomain(parts[1]);
  return { address: `${parts[0]}@${host}`, host };
}

export function generateRecord(input) {
  const domain = normalizeDomain(input.domain);
  const policy = input.policy ?? 'none';
  const subdomainPolicy = input.subdomainPolicy ?? 'inherit';
  const adkim = input.adkim ?? 'r';
  const aspf = input.aspf ?? 'r';
  const pct = Number(input.pct ?? 100);
  if (!POLICIES.has(policy)) throw new Error('Choose a valid DMARC policy.');
  if (subdomainPolicy !== 'inherit' && !POLICIES.has(subdomainPolicy)) throw new Error('Choose a valid subdomain policy.');
  if (!ALIGNMENT.has(adkim) || !ALIGNMENT.has(aspf)) throw new Error('Choose relaxed or strict alignment.');
  if (!Number.isInteger(pct) || pct < 0 || pct > 100 || String(input.pct ?? 100).trim() === '') {
    throw new Error('The rollout percentage must be a whole number from 0 to 100.');
  }
  const report = normalizeReportAddress(input.rua);
  const tags = ['v=DMARC1', `p=${policy}`];
  if (subdomainPolicy !== 'inherit') tags.push(`sp=${subdomainPolicy}`);
  if (adkim !== 'r') tags.push(`adkim=${adkim}`);
  if (aspf !== 'r') tags.push(`aspf=${aspf}`);
  if (pct !== 100) tags.push(`pct=${pct}`);
  if (report) tags.push(`rua=mailto:${report.address}`);
  const externalReport = !!report && report.host !== domain && !report.host.endsWith(`.${domain}`);
  return {
    domain,
    host: `_dmarc.${domain}`,
    relativeHost: '_dmarc',
    type: 'TXT',
    value: tags.join('; '),
    externalReport,
    authorizationHost: externalReport ? `${domain}._report._dmarc.${report.host}` : null,
    authorizationValue: externalReport ? 'v=DMARC1' : null,
    reportAddress: report?.address ?? null,
    policy,
    pct
  };
}
