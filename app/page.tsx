'use client';
import { useState } from 'react';
import { checkBatch } from '../lib/validate.mjs';
const sample = 'L17110MH1973PLC019786\nAAA-1234\n u62013mh2023ptc411571 \nAAA-123\nAAA-1234';
export default function Page() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<ReturnType<typeof checkBatch>>([]);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState('All');
  function edit(v: string) {
    setInput(v);
    setChecked(false);
    setResults([]);
    setError('');
    setPage(0);
  }
  function run() {
    try {
      const r = checkBatch(input);
      setResults(r);
      setChecked(true);
      setPage(0);
      setFilter('All');
      setError(r.length ? '' : 'Paste at least one CIN or LLPIN to check.');
    } catch (e) {
      setError((e as Error).message);
      setResults([]);
      setChecked(false);
    }
  }
  const filtered = results.filter((r) => filter === 'All' || r.status === filter);
  const count = input.split(/\r\n|\n|\r/).filter((l) => l.trim()).length;
  return (
    <>
      <header>
        <a className="brand" href="https://www.filesure.in">
          ▦ FILESURE
        </a>
        <span className="nav-label">
          Free tools <span>/</span> CIN checker
        </span>
        <a className="external" href="https://www.filesure.in">
          Explore FileSure ↗
        </a>
      </header>
      <main>
        <section className="intro">
          <div className="eyebrow">FREE TOOL · NO SIGN-IN NEEDED</div>
          <h1>
            Company identifiers,
            <br className="mobile" /> <em>made clear.</em>
          </h1>
          <p>Check CINs and LLPINs in one go. Understand what each number tells you.</p>
        </section>
        <div className="workspace">
          <section className="input-panel">
            <div className="section-top">
              <h2>Check your identifiers</h2>
              <span className="step">01</span>
            </div>
            <label htmlFor="identifiers">CINs or LLPINs</label>
            <p id="input-help" className="small">
              One per line. You can mix companies and LLPs.
            </p>
            <textarea
              id="identifiers"
              spellCheck={false}
              autoCapitalize="characters"
              aria-describedby="input-help limit"
              aria-invalid={!!error}
              value={input}
              onChange={(e) => edit(e.target.value)}
              placeholder={'L17110MH1973PLC019786\nAAA-1234\nU62013MH2023PTC411571'}
            />
            <div className="input-meta">
              <span>{count.toLocaleString()} / 1,000 identifiers</span>
              <button className="text-button" onClick={() => edit(sample)}>
                Try an example
              </button>
            </div>
            <p id="limit" className="small">
              Up to 100,000 characters. Blank lines are skipped; lowercase and outer spaces are
              normalized. Duplicates stay in your list.
            </p>
            {error && (
              <p role="alert" className="error-box">
                {error}
              </p>
            )}
            <div className="actions">
              <button className="primary" onClick={run}>
                Check identifiers <span>→</span>
              </button>
              <button className="secondary" onClick={() => edit('')} disabled={!input}>
                Clear
              </button>
            </div>
            <div className="privacy">
              <b>Private by design</b>
              <p>Your identifiers stay in this browser. No uploads, tracking or saved history.</p>
            </div>
          </section>
          <section className="result-panel" aria-label="Validation results">
            <div className="section-top">
              <h2>Your results</h2>
              <span className="step">02</span>
            </div>
            <div className="notice">
              <b>Format check, not a registry lookup.</b>
              <p>A matching format does not confirm that an entity exists or is active.</p>
            </div>
            <p className="sr-only" aria-live="polite">
              {checked
                ? `${results.length} identifiers checked. ${results.filter((r) => r.errors.length).length} invalid.`
                : ''}
            </p>
            {!checked ? (
              <div className="empty">
                <div className="empty-symbol" aria-hidden="true">
                  ≡
                </div>
                <h3>A little clarity for every number.</h3>
                <p>
                  Paste your list and select <b>Check identifiers</b>.<br />
                  You’ll see the format status and available details here.
                </p>
                <div className="empty-fields">
                  <span>Entity type</span>
                  <span>Listing status</span>
                  <span>State</span>
                  <span>Year</span>
                  <span>Company type</span>
                </div>
              </div>
            ) : (
              <>
                <div className="summary">
                  <strong>{results.length} checked</strong>
                  <span>
                    {results.filter((r) => r.status === 'Format valid').length} format valid
                  </span>
                  <span>{results.filter((r) => r.errors.length).length} invalid</span>
                  <span>{results.filter((r) => r.duplicate).length} duplicates</span>
                </div>
                <label className="filter">
                  Show{' '}
                  <select
                    value={filter}
                    onChange={(e) => {
                      setFilter(e.target.value);
                      setPage(0);
                    }}
                  >
                    {['All', 'Format valid', 'Invalid format', 'Review needed'].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                  <span>{filtered.length} results</span>
                </label>
                {!filtered.length && <p className="empty-filter">No results in this category.</p>}
                {filtered.slice(page * 50, page * 50 + 50).map((r) => (
                  <article key={r.line} className="result">
                    <div className="result-top">
                      <span className="small">
                        Line {r.line} · {r.kind}
                      </span>
                      <span
                        className={`badge ${r.errors.length ? 'bad' : r.warnings.length ? 'warn' : 'good'}`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <code>{r.value}</code>
                    <div className="notes">
                      {r.normalized && <span>Normalized case / outer spaces</span>}
                      {r.duplicate && <span>Duplicate of line {r.duplicate}</span>}
                    </div>
                    {r.errors.length > 0 && (
                      <ul className="errors">
                        {r.errors.map((x: string) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    )}
                    {r.warnings.map((x: string) => (
                      <p className="warning" key={x}>
                        {x}
                      </p>
                    ))}
                    {r.fields && (
                      <dl>
                        {Object.entries(r.fields).map(([k, v]) => (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd>{String(v)}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {r.kind === 'LLP' && !r.errors.length && (
                      <p className="small">
                        State and incorporation year require a registry lookup.
                      </p>
                    )}
                    <p className="verification">Registry verification: not checked</p>
                  </article>
                ))}
                {filtered.length > 50 && (
                  <nav className="pagination" aria-label="Results pages">
                    <button disabled={!page} onClick={() => setPage(page - 1)}>
                      Previous
                    </button>
                    <span>
                      Page {page + 1} of {Math.ceil(filtered.length / 50)}
                    </span>
                    <button
                      disabled={(page + 1) * 50 >= filtered.length}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
        <section className="guide">
          <div>
            <div className="eyebrow">READ THE NUMBER</div>
            <h2>What’s inside a CIN?</h2>
            <p>Six parts. A useful starting point for understanding a company.</p>
          </div>
          <div className="segments">
            {[
              ['L', 'Listing'],
              ['17110', 'Industry'],
              ['MH', 'State'],
              ['1973', 'Year'],
              ['PLC', 'Type'],
              ['019786', 'Registration'],
            ].map(([v, k]) => (
              <div key={k}>
                <code>{v}</code>
                <span>{k}</span>
              </div>
            ))}
          </div>
        </section>
        <details className="sources">
          <summary>Validation rules, sources & limitations</summary>
          <p>
            CIN: 21 characters (L/U + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits).
            LLPIN: AAA-1234. Unknown state or company-type codes need review, not automatic
            rejection. Code lists may be incomplete or historical. Year zero and future years fail a
            plausibility check; no arbitrary minimum year is imposed. Industry codes are shown
            without inferred descriptions.
          </p>
          <p>
            <a href="https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf#page=23">
              Government ASI manual: CIN structure and ownership codes ↗
            </a>
          </p>
          <p>
            <a href="https://www.mca.gov.in/content/mca/global/en/help-faq/faqs/e-filing2/revised-filing-steps-faqs-of-form-3-llp.html">
              MCA: LLP identifiers and examples ↗
            </a>
          </p>
          <p>
            OPC means one-person company; it is absent from the older ASI table. NPL uses historical
            Section 25 terminology. No checksum or registry lookup is performed. Details describe
            the supplied identifier, not necessarily the current registry record.
          </p>
        </details>
      </main>
      <footer>
        <span>FileSure · CIN & LLPIN checker</span>
        <span>Take-home project · Not an official MCA service</span>
      </footer>
    </>
  );
}
