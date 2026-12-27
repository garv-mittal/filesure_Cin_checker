# FileSure — Codex conversation

## User

Read the assignment below and research the CIN and LLPIN formats using official sources where possible. Explain the validation rules and which details can be decoded without a database lookup. Include sources and flag any uncertainty before coding.

CIN CHECKER

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Sunday, 27 December at 11:59 pm India time**.

## The task: build a CIN checker

Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

- Valid or not (and if not, exactly what is wrong)
- Company or LLP
- Listed or unlisted
- State
- Year of incorporation
- Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

**Design counts as much as the code.** Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

## Codex — progress update

I’ll check official MCA sources for the formats, validation rules, and which fields can be decoded from the identifiers alone. I’ll flag uncertainties before any coding.

## Codex — progress update

The official sources confirm CIN’s six-part structure. LLPIN has no comparable state or year fields, so those details need a record lookup. The checker should also distinguish “format valid” from “verified by MCA”; a plausible identifier alone cannot prove that an entity exists.

## Codex

**The checker can decode a CIN locally, but it cannot verify registration without a database lookup. An LLPIN does not encode the state or incorporation year.** The UI should therefore say **“Format valid — registration not verified”**, rather than simply “Valid company.”

No coding has been started.

**CIN structure**

A CIN contains **21 characters**, divided into six fields. The government’s Annual Survey of Industries manual explicitly documents this structure. [Official MoSPI manual, printed pages 21–22](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf#page=23)

For the assignment’s example, `L17110MH1973PLC019786`:

| Positions | Value    | Meaning                                      |
| --------- | -------- | -------------------------------------------- |
| 1         | `L`      | Listed; `U` means unlisted                   |
| 2–6       | `17110`  | Industry/activity code                       |
| 7–8       | `MH`     | Maharashtra                                  |
| 9–12      | `1973`   | Incorporation year                           |
| 13–15     | `PLC`    | Public limited Indian non-government company |
| 16–21     | `019786` | Registrar-assigned registration number       |

The baseline structural pattern is:

`[LU]` + five digits + two uppercase letters + four digits + three uppercase letters + six digits.

These are **characters**, not “21 digits.” Preserve leading zeroes.

**Company-type codes**

The official manual documents the following ownership/type codes. These categories mix ownership, liability and company class; they do not provide a complete legal classification. [Official code table](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf#page=24)

| Code          | Documented meaning                                            |
| ------------- | ------------------------------------------------------------- |
| `PLC`         | Public limited Indian non-government company                  |
| `PTC`         | Private limited Indian non-government company                 |
| `GOI`         | Union government company                                      |
| `SGC`         | State government company                                      |
| `FLC`         | Public limited foreign company incorporated in India          |
| `FTC`         | Private limited foreign company incorporated in India         |
| `ULL` / `ULT` | Unlimited liability public / private company                  |
| `GAP` / `GAT` | Guarantee and association public / private company            |
| `NPL`         | Section 25 company, using the manual’s historical terminology |

`OPC` is used for **one-person company**, but the official code table above omits it. Secondary documentation supports that mapping; MCA’s INC-6 instructions independently confirm OPC as a company category. This is a source-coverage limitation to record, rather than a reason to reject OPC. [Secondary OPC reference](https://vakilsearch.com/learn/one-person-company-examples/) · [MCA INC-6 instructions](https://www.mca.gov.in/content/dam/mca-aem-forms/instructionkits/Instruction%20Kit_INC-6.pdf)

**LLPIN structure and limits**

The standard domestic LLPIN format is **three uppercase letters, a hyphen, then four digits**: `AAA-1234`. That is **eight displayed characters**, containing seven letters/digits. MCA’s Form 3 FAQ includes an example in this format; IndiaFilings explicitly describes the structure. [MCA Form 3 FAQ](https://www.mca.gov.in/content/mca/global/en/help-faq/faqs/e-filing2/revised-filing-steps-faqs-of-form-3-llp.html) · [LLPIN format reference](https://www.indiafilings.com/llp-registration/registration-number)

For a locally parsed LLPIN, show:

| Requested field    | Appropriate result                                |
| ------------------ | ------------------------------------------------- |
| Company or LLP     | LLP                                               |
| Listed/unlisted    | Not applicable to this CIN listing classification |
| State              | Not encoded — lookup required                     |
| Incorporation year | Not encoded — lookup required                     |
| Company type       | Limited liability partnership                     |

Do not estimate the year from the letter sequence. MCA retrieves LLP name and registered-office details from the supplied identifier; those are database fields, not decoded components. [MCA LLP Form 4 instructions](https://www.mca.gov.in/bin/dms/getdocument?mds=KaZcHlzhcrAIgaB91TCv3w%253D%253D&type=download#page=7)

**Recommended validation rules**

Separate definite formatting errors from uncertain code meanings:

1.  **Normalize transparently:** trim surrounding whitespace and uppercase letters. Preserve the original input and line number. Do not silently replace `O` with `0`, remove internal spaces, or invent a missing hyphen.
2.  **Check length and each field:** explain errors such as “Expected 21 characters; received 20,” “Character 1 must be L or U,” or “LLPIN requires a hyphen after the third letter.”
3.  **Check year plausibility:** reject `0000` and future years as semantic errors. Treat these as application sanity checks; I did not find an official published minimum-year validation rule.
4.  **Decode recognized codes:** show the state and type when supported by the mapping. For an unfamiliar alphabetic code, report **“Format matches; code not recognized”**, rather than claiming the identifier cannot exist.
5.  **Keep registration verification separate:** passing these checks does not establish issuance, current status, company name or ownership.
6.  **Handle batch input deliberately:** ignore blank lines, flag duplicates without calling them invalid, retain order, and clearly disclose any size limit rather than silently truncating.

MCA also distinguishes CIN/LLPIN from **FCRN/FLLPIN** for foreign entities. Those should be labelled unsupported identifier types if recognized, rather than misclassified as domestic LLPs. [MCA identifier mapping](https://mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf#page=3)

**Uncertainties to carry into implementation**

- **State-code completeness:** I did not locate a comprehensive, current MCA code dictionary. Do not substitute vehicle-registration or ISO codes. MCA explicitly documents changing Telangana company CINs from `AP` to `TG`, demonstrating that the encoded state can change. [MCA June 2014 newsletter](https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf#page=2)
- **Recent jurisdiction codes:** secondary sources report `DC`, `MR`, `ME`, `UW` and `WR` for new ROC jurisdictions in 2026. I could not corroborate their CIN mappings with an official source in this research. An old state whitelist should therefore not be treated as exhaustive. [Secondary report](https://legaljini.com/tools/cin-search/)
- **Industry classification:** the official manual specifies NIC-2004, while some contemporary guides reference NIC-2008. Display the raw five-digit code initially; do not attach industry descriptions or reject codes using an unverified edition.
- **Type-code terminology:** the official table uses historical Section 25 terminology for `NPL`; secondary sources use Section 8. Descriptions of `FLC` and `FTC` also vary online. Preserve the official wording and avoid inferring more detailed current legal status.
- **Checksums and reserved numbers:** I found no official checksum algorithm or complete reserved-prefix/serial rules for either identifier. Do not invent these checks or assume all-zero serials are prohibited.
- **LLPIN specification strength:** official examples support the standard shape, but I did not find a complete issuer specification covering every allocation exception.

For the take-home, a defensible result model is **“Invalid format,” “Format valid,” and “Format matches — review needed,”** with a separate **“Not verified against MCA”** notice. CIN fields should be described as information **encoded in the supplied identifier**, which may differ from the current registry record.

## User

Suggest a simple stack and implementation plan that fits the the required necessities of this application and can run on a free host. Keep dependencies minimal and cover the main edge cases as well as standard coding and development practices including covering the privacy, cors, env, rate limiting, etc. hosting will be done on vercel and my personal preference is nextjs

## Codex — progress update

I’ll check the current Next.js and Vercel guidance, then outline a minimal setup with validation kept in the browser.

## Codex

**Use Next.js App Router, TypeScript and CSS Modules, with all checking performed in the browser.** Deploy it as a static export on Vercel. This meets the assignment without a database, API, authentication or paid services.

Next.js supports static exports through `output: 'export'`; the result needs no runtime server. Vercel Hobby provides free hosting subject to its usage and eligibility terms. [Next.js documentation](https://nextjs.org/docs/app/glossary) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

**Minimal stack**

| Area         | Choice                                   |
| ------------ | ---------------------------------------- |
| Framework    | Current stable Next.js and React         |
| Language     | TypeScript with strict mode              |
| Styling      | CSS Modules, CSS variables, system fonts |
| State        | React `useState` and derived values      |
| Validation   | Pure TypeScript functions                |
| Code quality | ESLint, TypeScript checking              |
| Tests        | Vitest as a development dependency       |
| Deployment   | Git repository connected to Vercel       |

Skip component libraries, form libraries, schema libraries and global state management. A textarea and deterministic parser do not need them.

**Suggested structure**

    src/
      app/
        layout.tsx
        page.tsx
        globals.css
      components/
        checker.tsx
        checker.module.css
        results.tsx
      lib/
        identifiers/
          validate.ts
          codes.ts
          types.ts
          validate.test.ts
    docs/
      research.md
    README.md
    vercel.json

Keep the page shell static and put `"use client"` on the interactive checker. Separate the parsing logic from React so it is easy to test and reuse.

Each result should contain the original input, normalized value, line number, identifier kind, decoded fields, errors and warnings. Keep **format status** separate from **registry verification**, which remains “not checked.”

**User flow and edge cases**

Use one labelled textarea, a “Check identifiers” button, “Try example” and “Clear.” Show result counts and a readable result per input. On desktop, a table works well; on mobile, use stacked cards with explicit field labels.

| Case                                     | Expected handling                                        |
| ---------------------------------------- | -------------------------------------------------------- |
| Empty input                              | Helpful empty state; no error wall                       |
| Blank lines / Windows line endings       | Ignore blank lines; preserve original line numbers       |
| Lowercase / outer whitespace             | Normalize and show the normalized identifier             |
| Internal whitespace / Unicode lookalikes | Explain the unexpected character; do not silently repair |
| Missing LLPIN hyphen                     | Specific error with expected format                      |
| Wrong length or field characters         | Field-specific messages                                  |
| Multiple errors                          | Return all independently identifiable errors             |
| Wrong total length                       | Avoid misleading positional decoding                     |
| Unknown state/type code                  | “Format matches — code needs review”                     |
| Future year / `0000`                     | Explicit year error                                      |
| Leading zeroes                           | Preserve as strings                                      |
| Duplicate identifiers                    | Retain rows and flag duplicates after normalization      |
| Mixed CINs and LLPINs                    | Validate independently                                   |
| LLP state/year                           | “Not encoded — lookup required”                          |
| Edited input after checking              | Clear results or visibly mark them stale                 |
| Large input                              | Enforce a documented limit; never silently truncate      |

For this scope, start with **1,000 non-empty lines and 100,000 characters**, with **50 results per page**. These are product limits, not identifier rules. Validate on button press rather than on every keystroke. Check the full pasted value before accepting it so an oversized paste gets an explanation.

**Privacy, security and infrastructure**

| Concern               | Implementation                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Privacy               | Keep pasted values only in browser memory. No analytics, session replay, local storage or input logging.                                                                       |
| Accurate privacy copy | “Identifiers are processed in your browser and are not sent to our server.” Hosting still receives normal page-request metadata.                                               |
| URLs                  | Never place identifiers in query strings or share links.                                                                                                                       |
| External assets       | Use system fonts and local assets to avoid unnecessary third-party requests.                                                                                                   |
| XSS                   | Render input through React text nodes; never use `dangerouslySetInnerHTML`.                                                                                                    |
| CORS                  | No cross-origin API calls, so no CORS configuration is needed. Do not add wildcard headers.                                                                                    |
| Environment variables | None required for this version. Keep `.env*` ignored except an optional `.env.example`.                                                                                        |
| Secrets               | Never put secrets in `NEXT_PUBLIC_*`; Next.js includes those values in browser bundles.                                                                                        |
| Rate limiting         | No validation endpoint exists to rate-limit. Browser input limits protect responsiveness; hosting traffic is a separate concern.                                               |
| Headers               | Configure `X-Content-Type-Options`, `Referrer-Policy`, framing restrictions and a restrictive `Permissions-Policy` in Vercel configuration.                                    |
| CSP                   | Test a policy against the production build. Next.js inline bootstrap scripts need compatible hashes or another deliberate strategy; a blindly strict policy can break the app. |
| Caching               | Static assets can be cached normally; user results never enter HTTP caches.                                                                                                    |

For static exports, hosting-level headers belong in Vercel configuration, rather than relying on a Next.js runtime. Public environment variables are embedded at build time. [Next.js environment-variable documentation](https://nextjs.org/docs/14/app/building-your-application/configuring/environment-variables)

If registry lookup is added later, introduce a same-origin server endpoint with server-only credentials, request-size limits, timeouts, upstream error handling and a shared rate-limit store. In-memory counters are unreliable across serverless instances. That is a separate feature, not necessary for this assignment.

**Implementation plan — approximately three hours**

| Time        | Deliverable                                                                      |
| ----------- | -------------------------------------------------------------------------------- |
| 0–20 min    | Scaffold Next.js, define result types, record researched rules and uncertainties |
| 20–65 min   | Build parser, code mappings and focused validation tests                         |
| 65–125 min  | Build responsive input/results UI, empty states, errors and pagination           |
| 125–155 min | Test accessibility, large input, mobile layout and privacy behaviour             |
| 155–180 min | Run checks, deploy to Vercel, smoke-test deployed site and finish README         |

Accessibility should include keyboard operation, visible focus, text labels alongside colours, sensible headings and a polite live announcement of result counts. Do not announce hundreds of individual rows.

**Development and completion checks**

- Commit the lockfile, pin the Node major version and use `npm ci` in CI.
- Run lint, `tsc --noEmit`, unit tests and a production build before deployment.
- Test valid CIN/LLPIN examples, each malformed segment, unknown codes, normalization, duplicates and size boundaries.
- Inject the current year into validation tests so future-year checks remain deterministic.
- Check the deployed site on a narrow mobile viewport and desktop, including keyboard-only use.
- Inspect browser network activity while checking identifiers to confirm no input is transmitted.
- Document setup, limits, sources, uncertainty, AI assistance and the live URL in the README.

The important acceptance criterion is that users can understand every result **without mistaking a format check for confirmation that a company or LLP exists**.

## User

Review \[[https://www.filesure.in\](https://www.filesure.in/)](<https://www.filesure.in](https://www.filesure.in/)>) and propose a design that fits its style. Make the page clear and professional for CAs, lawyers, and business owners, with good layouts for phones and laptops. Include empty, error, and long-input states.  
Build the page using the design you find fit for the style of filesure.in . Support one identifier per line, clear validation errors, and decoded results. Handle spaces, lowercase input, blank lines, and duplicates consistently. Distinguish format validation from checking whether a company actually exists.  
make a separate folder named assigment_filesure

## Codex — progress update

I’ll review FileSure’s visual style, then build the checker in `assigment_filesure` with responsive layouts and clear separation between format checks and registry verification. I’ll use the frontend design skill to guide the implementation.

## Codex — progress update

Reading this as a professional utility for CAs, lawyers and business owners: FileSure’s white surfaces, charcoal typography and purple accents, with a restrained version of its soft background. I’ll use a two-column input/results workspace on laptops and stack it on phones, with errors and “not verified” labels kept visible.

## Codex — progress update

The page and validation logic are in place. The first six tests pass, covering decoding, normalization, duplicate line references, malformed identifiers, unknown codes and batch limits. I’m checking the production build next, then I’ll verify the rendered page.

## Codex — progress update

The dependency check flagged vulnerabilities in the workspace’s older Next.js version. I’m updating this isolated project before finishing. The first build also hit a Windows process-permission error; I’ll retry after the update.

## User

continue where u left

## Codex — progress update

The dependency update completed with zero reported vulnerabilities, and TypeScript checking passed before the update. I’m now verifying the updated production build and the page in the browser.

## Codex — progress update

The production build and all six tests pass. Browser verification is blocked by local socket permissions, so I can’t yet claim the rendered desktop and mobile layouts have been visually tested. I’m checking whether an unrestricted local preview resolves that.

## Codex

Built in assigment_filesure.

Open local preview

- FileSure-inspired purple, white and charcoal styling.
- Responsive laptop and phone layouts.
- Detailed validation, decoded fields, normalization and duplicate detection.
- Empty/error states, filters and pagination.
- Browser-only processing with explicit “registration not verified” labels.

Verified: production build, TypeScript, six tests, browser sample flow and mobile width. Dependency audit reports zero vulnerabilities.

Vercel setup and research notes are in the README. Not yet deployed.

## User

Review the validation against the sources we used and add meaningful automated tests. Cover valid examples, incorrect lengths, invalid characters, unsupported codes, year boundaries, and mixed CIN/LLPIN batches. Explain any assumptions and fix issues you find.  
do not do anything meaningless and do not choose unnecessary token heavy tasks  
do it in a token efficient manner

## Codex — progress update

I’ll review the parser against the documented rules, fix concrete issues, and add focused tests for the requested cases. I’ll keep this limited to validation and its documentation.

## Codex

Reviewed against the previously researched ASI/MCA rules.

Fixed:

- Foreign identifiers incorrectly classified as domestic LLPs.
- Long LLP inputs losing useful format diagnostics.
- Missing explicit eight-character LLPIN length errors.

Expanded to **15 passing test groups**, covering valid examples, lengths, every CIN segment, invalid/Unicode characters, unsupported codes, year boundaries, normalization, duplicates, mixed batches and limits. TypeScript also passes.

Assumptions remain explicit: unknown codes trigger review; no unsupported minimum-year, checksum or reserved-serial rules are invented. Format validity never confirms registration.

Tests · Documented assumptions

## User

Prepare this project for Vercel deployment from GitHub. Check the build configuration and check if the project is all ready for github push

## Codex — progress update

I’ll check the repository state, Vercel settings, ignored files and production build, then fix anything needed before a GitHub push.

## Codex — progress update

The app wasn’t a Git repository yet. I also found that Next.js was selecting the parent workspace as its build root. I’ll make this folder self-contained, add repeatable GitHub checks, and clarify Vercel’s settings for a standalone repository.
