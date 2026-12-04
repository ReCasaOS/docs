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

## Licence

Apache-2.0, like ReCasaOS.
