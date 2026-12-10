import { generateRecord } from './generator.mjs';

const form = document.querySelector('#generator-form');
let current = null;
form.addEventListener('submit', event => {
  event.preventDefault();
  const error = document.querySelector('#form-error');
  error.hidden = true;
  try {
    current = generateRecord(Object.fromEntries(new FormData(form)));
    document.querySelector('#empty-state').hidden = true;
    document.querySelector('#result').hidden = false;
    document.querySelector('#output-host').textContent = current.host;
    document.querySelector('#output-value').textContent = current.value;
    document.querySelector('#status-text').textContent = current.policy === 'none' ? 'Monitoring policy' : `${current.policy[0].toUpperCase()}${current.policy.slice(1)} policy`;
    document.querySelector('#external-note').hidden = !current.externalReport;
    document.querySelector('#authorization-host').textContent = current.authorizationHost ?? '';
    const pctNote = document.querySelector('#pct-note');
    pctNote.hidden = current.pct === 100;
    pctNote.textContent = current.policy === 'none'
      ? `pct=${current.pct} does not limit aggregate reporting and has no enforcement to sample under p=none.`
      : `pct=${current.pct} requests ${current.pct}% enforcement. It does not guarantee an exact delivery percentage or limit aggregate reports.`;
  } catch (problem) {
    current = null;
    document.querySelector('#result').hidden = true;
    document.querySelector('#empty-state').hidden = false;
    error.textContent = problem.message;
    error.hidden = false;
  }
});

document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  if (!current) return;
  try {
    await navigator.clipboard.writeText(current[button.dataset.copy]);
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  } catch {
    button.textContent = 'Select text';
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  }
}));
