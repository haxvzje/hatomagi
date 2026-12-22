# Contributing to Hatomagi

Keep each change focused on one problem. Discuss changes to navigation, hosting, or the visual design in an [issue](https://github.com/haxvzje/hatomagi/issues) before starting a larger redesign.

## Writing and attribution

Write short, natural technical English. Name the affected behavior and explain why it matters. Leave out generic summaries, promotional language, and unrelated cleanup.

Use the actual author's Git identity. Never add co-author trailers, shared authorship bylines, tool signatures, generation notices, or promotional footers. This applies to commits, merge and squash messages, branches, pull requests, comments, tags, release notes, and project files. Review text supplied by integrations before publishing. Preserve existing license notices and upstream credits.

## Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Use `type(scope): summary`. Omit the scope when the change spans the project.

- Use `feat` for new behavior, `fix` for defects, `docs` for documentation, `refactor` for internal changes, `test` for checks, `ci` for workflows, and `chore` for maintenance.
- Choose a specific scope such as `gui`, `cli`, or `player`. Start the summary with a lowercase imperative verb. Aim for 72 characters or fewer and omit the final period.
- For a non-obvious change, leave a blank line and explain the cause and trade-off. Mark incompatible changes with `!` before the colon and describe the migration in a `BREAKING CHANGE:` footer.

```text
fix(gui): keep the profile reachable on short screens
feat(cli): add a command to list recent projects
docs: explain how to serve both portfolio views
```

## Pull requests

Use an imperative title in sentence case. State the outcome and where it applies. If the PR becomes a squash commit, rewrite its subject using the commit format above.

Use the [PR template](.github/pull_request_template.md). Describe the failure or need, the change, and how you verified it. Link relevant issues. Include before-and-after screenshots for visible changes and flag any untested cases.

### Example

**Keep the music player clear of the profile on small screens**

> At 390 × 844, opening Music covered the avatar. The player now sits below the controls and moves the profile down when space is limited.
>
> **Verification**
>
> Opened and minimized Music at 390 × 844 and 844 × 390. The avatar stayed visible and the footer remained reachable by scrolling.

## Before review

1. [Run the site locally](README.md#run-locally). Test the affected view. For routing changes, open the profile, select **CLI**, and run `gui`.
2. For layout changes, check portrait, landscape, and desktop widths. For commands, check valid and missing arguments and update `help`.
3. Update affected documentation in the same PR. If the application file list changes, run `bash scripts/repo-map.sh` after staging those paths and include the updated map.
4. Review the staged diff and run the following checks from the repository root with Bash, Python 3.9+, and full Git history.

```sh
git diff --cached
git diff --cached --check
bash scripts/repo-map.sh --check
python3 scripts/check_doc_drift.py
```

## Releases

Use the published tag in the title, followed by a short description of the main change. Compare with the previous release, or review the full history for the first release. Verify both routes at the revision being released.

Lead with the impact on visitors or site maintainers. Put breaking changes and required actions first. Group related changes under **Added**, **Changed**, **Fixed**, or **Removed** and omit empty sections. Describe observable results in the present tense. Include known limitations when relevant.

Review any generated draft. Remove raw commit lists, contributor sections, author handles, and boilerplate. Check issue links and the final tag before publishing.

### Example

**v1.2.0 — Mobile profile navigation**

> **Changed**
> - The profile opens by default on phones. Select **CLI** to switch to the terminal.
>
> **Fixed**
> - The music player stays clear of the profile when you rotate your phone.
