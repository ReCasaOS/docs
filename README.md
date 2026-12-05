# ReCasaOS documentation

The source of [docs.recasaos.org](https://docs.recasaos.org), built by [Mintlify](https://mintlify.com) from this repository's `main` branch.

## Preview

Node.js 22:

```bash
npx -y mint@4.3.134 dev
```

## Rules for a page

- One page answers one task or one question, in its first lines, then gives the details.
- Interface labels are written exactly as the English dashboard shows them, for the release named on the page.
- Every page says how it was checked, in its header:

  ```yaml
  proof: "ci, stub"          # stub, docker, vm, ci, box, code
  proofVersion: v0.5.265     # the release the page was checked against
  proofDate: 2026-12-04
  proofRef: "a CI run, a pull request, or the machine it was tried on"
  ```

  `code` alone is enough for a reference or the cause of a problem, never for steps to follow.
- A page is added to `docs.json` in the same change that writes it.

`node scripts/check.mjs .` checks these rules; the CI runs it with `node --test scripts/check.test.mjs` and `mint validate`.

## Keeping the pages current

- **Every release.** Each release section of the [CasaOS-Install changelog](https://github.com/ReCasaOS/CasaOS-Install/blob/main/CHANGELOG.md) carries a `Docs:` line: the pull request here that follows the release, or `Docs: none, …` with the reason no reader sees a difference. A release pull request without one fails its check.
- **Every Monday.** `.github/workflows/drift.yml` runs `node scripts/drift.mjs .`: every bold text of the pages is looked up in the English strings of the CasaOS-UI that the latest release ships. A label the dashboard no longer shows, a page proven more than 30 releases ago, or a banner more than 10 releases behind opens (or updates) a **Docs drift** issue; walk those pages again on the stub. Bold text that was never a label goes in `scripts/drift-ignore.txt`.
- **Every month.** Read the questions the site's assistant could not answer, in the Mintlify dashboard, and write the missing answers.

## Licence

Apache-2.0, like ReCasaOS.
