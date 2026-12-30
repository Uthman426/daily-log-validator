# Daily-Log Validator

A small local command-line program that checks a daily-log entry. All sample data is fictional.

## Requirements
Node.js 18 or newer. No packages to install, no accounts, no network.

## Run
```bash
node src/cli.js examples/valid.json       # passes
node src/cli.js examples/invalid.json     # lists three problems
node src/cli.js examples/malformed.json   # reports invalid JSON
```

## Test
```bash
npm test
```

## Entry format
```json
{ "date": "YYYY-MM-DD", "activity": "text", "nextStep": "text" }
```

| Field | Rule |
|---|---|
| `date` | A real calendar date in `YYYY-MM-DD` form |
| `activity` | Text that is not blank |
| `nextStep` | Text that is not blank |

Exit codes: `0` valid, `1` invalid entry, `2` wrong usage or unreadable file.

## Design notes
- Validation logic (`src/validator.js`) is separate from file and console handling (`src/cli.js`), so it can be tested directly.
- All field errors are reported together.
- Extra fields are ignored. Future dates are accepted. Each file holds one entry.
