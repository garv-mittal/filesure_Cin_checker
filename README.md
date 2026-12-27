# FileSure CIN & LLPIN checker

A static Next.js take-home project. Run `npm ci`, `npm run dev`. Run `npm test`, `npm run typecheck`, and `npm run build` before release. Node 22 recommended.

## Deploy to Vercel

For a standalone repository containing this folder’s contents, leave Root Directory as `.`. If this folder is nested in a larger repository, select `assigment_filesure` instead. The committed `vercel.json` selects Next.js, installs with `npm ci`, runs tests before building, and publishes `out`. Select Node 22.x. No environment variables required. Check Vercel Hobby eligibility before production commercial use.

## Design

Reviewed filesure.in on 26 December 2026: white navigation, charcoal sans-serif headlines, orchid-purple actions, pale lavender backgrounds and bordered data surfaces. This implementation applies those cues to a restrained workspace. Input and results sit side by side on laptops and stack below 700px. Empty state explains the output; errors appear per original line; long lists have filters and 50-row pagination.

## Behaviour and privacy

One identifier per line; ASCII lowercase becomes uppercase, outer whitespace is trimmed, blank lines are ignored. Internal spaces and Unicode lookalikes fail. Duplicates remain and refer to the first original line. Editing clears stale results. Maximum 1,000 non-empty lines / 100,000 characters; overflow is rejected without truncation.

All parsing is local. No API, database, analytics, storage or secrets. Hosting receives ordinary page requests, but identifiers are never sent. No CORS configuration or API rate limiter is needed. Input limits bound local work. React escapes text. Vercel configuration sets framing, MIME, referrer and permissions headers. CSP is intentionally not claimed as implemented: inline Next bootstrap scripts need a production-compatible hash policy.

## Research and limitations

- Official CIN structure and historical type table: https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf#page=23
- MCA LLP examples: https://www.mca.gov.in/content/mca/global/en/help-faq/faqs/e-filing2/revised-filing-steps-faqs-of-form-3-llp.html
- MCA Telangana transition: https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf
- Supplemental LLP format: https://www.indiafilings.com/llp-registration/registration-number
- Supplemental OPC mapping: https://vakilsearch.com/learn/one-person-company-examples/

Format validity does not prove issuance, current status or existence. LLP state/year cannot be decoded. State/type mappings are not exhaustive; unknown codes trigger review. Historical state codes are preserved. Recent ROC aliases are not guessed. NPL wording is historical; OPC is absent from the older official table. Industry is displayed raw because classification editions differ. Zero/future years fail a sanity rule; there is no arbitrary lower bound. No checksum or reserved-serial assumptions. Foreign identifiers are outside scope.

## Dependencies and AI assistance

Dependencies were updated from the workspace baseline after an audit flagged vulnerabilities. Exact resolved versions are recorded in package-lock.json. AI assisted research, implementation and tests; sources and uncertainties are documented above. No third-party UI, validation or test runtime packages are required (Node's built-in test runner is used).

## Validation review

Reviewed against the previously captured ASI structure/type table and MCA LLP examples. Fifteen Node test groups cover decoded examples, all CIN character segments, CIN/LLPIN lengths, ASCII versus Unicode, unknown codes, year boundaries, foreign identifiers, mixed line endings and batches, duplicates, and input limits.

Fixed candidate detection so long hyphenated LLP inputs retain LLP-specific diagnostics, and recognized foreign formats are reported as unsupported instead of domestic LLPs. LLP length errors now state the expected eight characters explicitly.

Assumptions: candidate classification is only a diagnostic aid. Unknown codes warn because the dictionaries are incomplete. A non-zero year no later than the reference year passes the plausibility check; even 0001 is not rejected under an invented minimum-year rule. Zero serials and unknown industry numbers pass syntax checks because no authoritative reserved-value rule was established. Passing these tests establishes format/decoding behaviour, never actual registration. The tests inject 2026 so they do not change at New Year.
