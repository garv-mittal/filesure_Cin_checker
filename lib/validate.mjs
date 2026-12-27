export const states = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DN: 'Dadra and Nagar Haveli (legacy)',
  DD: 'Daman and Diu (legacy)',
  DL: 'Delhi',
  GA: 'Goa',
  GJ: 'Gujarat',
  HR: 'Haryana',
  HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir',
  JH: 'Jharkhand',
  KA: 'Karnataka',
  KL: 'Kerala',
  LD: 'Lakshadweep',
  MP: 'Madhya Pradesh',
  MH: 'Maharashtra',
  MN: 'Manipur',
  ML: 'Meghalaya',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TG: 'Telangana',
  TR: 'Tripura',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  WB: 'West Bengal',
};

export const types = {
  PLC: 'Public limited company',
  PTC: 'Private limited company',
  OPC: 'One-person company',
  GOI: 'Union government company',
  SGC: 'State government company',
  NPL: 'Not-for-profit (legacy Section 25 code)',
  FLC: 'Public limited foreign company incorporated in India',
  FTC: 'Private limited foreign company incorporated in India',
  ULL: 'Unlimited liability public company',
  ULT: 'Unlimited liability private company',
  GAP: 'Guarantee and association public company',
  GAT: 'Guarantee and association private company',
};


export function validate(raw, line, year = new Date().getFullYear()) {
  const value = raw.trim().replace(/[a-z]/g, (c) => c.toUpperCase());
  const errors = [],
    warnings = [];
  let fields = null;
  // Candidate detection selects useful diagnostics; it never establishes validity.
  const foreign = /^(?:F[0-9]{5}|F[A-Z]{3}-[0-9]{4})$/.test(value);
  const kind = foreign
    ? 'Unknown'
    : /^[A-Z]{2,3}-/.test(value)
      ? 'LLP'
      : value.length === 21 || /^[LU][0-9]/.test(value)
        ? 'Company'
        : /^[A-Z]{3}[0-9]/.test(value)
          ? 'LLP'
          : 'Unknown';
  if (/[^A-Z0-9-]/.test(value))
    errors.push(
      'Use ASCII letters and digits (plus the LLPIN hyphen); internal spaces and other characters are not allowed.',
    );
  if (kind === 'Company') {
    if (value.length !== 21) errors.push(`CIN must have 21 characters; received ${value.length}.`);
    else {
      const rules = [
        [/^[LU]$/, value.slice(0, 1), 'Character 1 must be L (listed) or U (unlisted).'],
        [/^[0-9]{5}$/, value.slice(1, 6), 'Characters 2–6 must be five industry-code digits.'],
        [/^[A-Z]{2}$/, value.slice(6, 8), 'Characters 7–8 must be two state-code letters.'],
        [/^[0-9]{4}$/, value.slice(8, 12), 'Characters 9–12 must be a four-digit year.'],
        [/^[A-Z]{3}$/, value.slice(12, 15), 'Characters 13–15 must be three company-type letters.'],
        [/^[0-9]{6}$/, value.slice(15), 'Characters 16–21 must be six registration digits.'],
      ];
      for (const [pattern, part, message] of rules) if (!pattern.test(part)) errors.push(message);
      const y = value.slice(8, 12);
      if (/^[0-9]{4}$/.test(y) && (+y === 0 || +y > year))
        errors.push(`Incorporation year must be non-zero and no later than ${year}.`);
      if (!errors.length) {
        const state = value.slice(6, 8),
          type = value.slice(12, 15);
        if (!states[state])
          warnings.push(`State code ${state} is not in our reference list; verify against MCA.`);
        if (!types[type])
          warnings.push(`Company type ${type} is not in our reference list; verify against MCA.`);
        fields = {
          Entity: 'Company',
          Listing: value[0] === 'L' ? 'Listed' : 'Unlisted',
          State: states[state] || `Unknown (${state})`,
          Year: y,
          Type: types[type] || `Unknown (${type})`,
          'Industry code': value.slice(1, 6),
          'Registration number': value.slice(15),
        };
      }
    }
  } else if (kind === 'LLP') {
    if (value.length !== 8)
      errors.push(`LLPIN must have 8 characters including its hyphen; received ${value.length}.`);
    if (!/^[A-Z]{3}-[0-9]{4}$/.test(value))
      errors.push('LLPIN must contain three letters, a hyphen, and four digits (AAA-1234).');
    else
      fields = {
        Entity: 'LLP',
        Listing: 'Not applicable',
        State: 'Not encoded',
        Year: 'Not encoded',
        Type: 'Limited liability partnership',
      };
  } else
    errors.push(
      'Identifier not recognized. Enter a 21-character CIN or an LLPIN such as AAA-1234. Foreign identifiers are not supported.',
    );
  return {
    raw,
    value,
    line,
    kind,
    errors,
    warnings,
    fields,
    status: errors.length ? 'Invalid format' : warnings.length ? 'Review needed' : 'Format valid',
    normalized: raw !== value,
    duplicate: null,
  };
}


export function checkBatch(input, year) {
  if (input.length > 100000)
    throw new Error('Input exceeds 100,000 characters. Split your list into smaller batches.');
  const lines = input
    .split(/\r\n|\n|\r/)
    .map((raw, i) => ({ raw, line: i + 1 }))
    .filter((x) => x.raw.trim());
  if (lines.length > 1000)
    throw new Error(
      'Maximum 1,000 identifiers per batch. Split your list; nothing has been truncated.',
    );
  const seen = new Map();
  return lines.map(({ raw, line }) => {
    const r = validate(raw, line, year);
    r.duplicate = seen.get(r.value) ?? null;
    if (!seen.has(r.value)) seen.set(r.value, line);
    return r;
  });
}
