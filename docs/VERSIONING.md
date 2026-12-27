# Versioning & Releases

nope-id uses [semantic versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`) and publishes to npm as [`nope-id`](https://www.npmjs.com/package/nope-id).

Releases are **developer-driven**: you bump the version in your PR, and CI publishes when it is merged to `main`. You never run `npm publish` by hand, and nothing is published from `dev`.

## Bump the version

Pick one and run it on your PR branch:

```bash
npm version patch --no-git-tag-version   # bug fix          1.4.2 -> 1.4.3
npm version minor --no-git-tag-version   # new feature      1.4.2 -> 1.5.0
npm version major --no-git-tag-version   # breaking change  1.4.2 -> 2.0.0
```

Then commit and push:

```bash
git commit -am "chore: bump version" && git push
```

> While a PR does not change the version, the version-reminder bot comments the commands and the resulting versions.
> Docs / tests / CI / internal refactors need no bump: merging them to `main` publishes nothing.

## Release notes

The body of the GitHub Release is the first of these that exists:

1. the `## Release Notes` section of the PR description (up to the next `##` heading),
2. the section of `CHANGELOG.txt` for exactly that version (heading `vX.Y.Z - summary`),
3. notes generated from PR titles.

## Release checklist (`dev` → `main`)

1. On `dev`, bump the version and add its `vX.Y.Z - summary` section to `CHANGELOG.txt`. Commit and push.
2. Open the PR `dev` → `main`. The **Update README benchmarks** run tests the branch, then commits
   refreshed numbers back to it. Wait for it to finish before merging. Runs for the bot's commit
   stay "waiting for approval": leave them, approving only repeats the benchmark.
3. Merge the PR. No commit message may contain a CI-skip directive: a squash merge copies every
   commit message of the PR into the commit on `main`, where the directive keeps `publish.yml`
   from running.
4. `publish.yml` runs all test gates again, publishes to npm with provenance, tags `vX.Y.Z` and
   creates the GitHub Release. Check with `npm view nope-id version`.
5. Merge `main` back into `dev`.

If the publish run fails, fix the cause and re-run it from the Actions tab: a step that already
succeeded (npm publish, GitHub Release) is skipped. If the merge started no run at all, start
**nope-id npm publish** by hand from the Actions tab on `main`.

Prerelease versions (`1.5.0-beta.1`) are not supported by this workflow: npm refuses to publish them
without a `--tag`.

Don't publish a version by hand: a version without provenance after one that has it looks like a
package takeover to package managers that check publish trust (pnpm's `no-downgrade` policy refuses
to install it).

## npm authentication

Publishing uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC), so the
repository stores no npm token. The configuration on npm is bound to the repository
`orhanayd/nope-id` and the file name `publish.yml`: don't rename the workflow. A package maintainer
can recreate it with npm 11:

```bash
npm login
npm trust github nope-id --file publish.yml --repo orhanayd/nope-id --allow-publish
```
