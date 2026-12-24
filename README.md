# The Record

**What was said · vs · what the documents showed**

A searchable, self-contained archive of **274 cases** (259 verified across Tiers I–III, plus 15 Tier IV cases where the records themselves were destroyed or sealed) where an official account — from a government, agency, or corporation — was later contradicted by evidence: declassified files, court verdicts, inspector-general reports, leaked documents, whistleblower testimony, or the institution's own admission.

**Live site:** (https://silentcreator33.github.io/The-Record/)

No server. No dependencies. One HTML file for the archive, plus one page per Voices file.

Alongside the verified cases sits a separate shelf, **Tier V**: 25 widely held theories, set down the way the people who hold them tell them. Tier V is never counted in the verified total.

---

## Why this exists

Real cover-ups and invented ones get talked about in the same breath, and that helps no one. The difference between them is **the trail**: genuinely suppressed truths crack along verifiable seams — a declassification, a court discovery file, a congressional hearing, a surviving record. Fabricated stories get vaguer the closer you look.

This archive holds only cases with a trail you can pull. Every entry names *what was said at the time*, *what the record later showed*, *how it surfaced*, and *the source*. If a case couldn't be verified against a primary source or major investigation, it didn't go in — no matter how popular the story.

## The tier system

Every case is graded by how far its evidence actually goes:

| Tier | Meaning |
|---|---|
| **I — On the record** | Admitted, declassified, or decided in court. Settled. |
| **II — Documented but contested** | Strong documentary evidence; the official side disputes scope or framing (e.g. settlements without admission, split science). |
| **III — Partial / unresolved** | The cover story shifted or a program was later admitted, but the full popular claim remains unproven. |
| **IV — Trail destroyed / sealed** | The destruction, erasure, or withholding of records is itself documented (a shredding order, an erased tape, files withheld from an inquiry), but what those records held cannot be verified. |
| **V — Claimed / trail not found** | A theory that has not met the rule above. Told as its proponents tell it, split into the versions they actually argue, with who argues each. Not verified, not counted, never marked proven. |

The tiers are the honesty mechanism. A $21B settlement without an admission of wrongdoing is not the same as a guilty plea, and the archive refuses to flatten that difference. Heavily redacted releases count as evidence — a document the government releases but blacks out is itself confirmation the program existed — but rumors without paper do not. Tier IV follows the same rule: the *gap* has to be on the record. "They hid it so well there's no trace" is not evidence; "they ordered the files shredded in 1973, and here is the order" is.

### Tier V and the Voices pages

Tier V exists because the theories are part of the story whether or not they are proven, and a reader is better served by seeing them stated plainly next to the official account than by not seeing them at all. Each Tier V file gives the official account, the claim, what proponents point to, the different versions, and the named people who argue each one, linked to where they said it. Where a piece of a theory *is* documented, the file links to the verified case that covers it. The Record does not vouch for a Tier V claim and does not argue against it.

A **Voices** page collects one commentator's claims in one place, in summary, with links to hear them from the source. The first is [Candace Owens](candace-owens.html).

A **file set** gathers the documented record behind one theory. The first is [The Families](families.html): the companies the Rockefeller, Morgan, du Pont, Rothschild and Mellon families founded, bought, financed and controlled, what became of each, and what they hold today.

Two things are not carried in Tier V or on a Voices page: accusations against a named private person, and claims that blame a religion or an ethnic group.

## What's inside

274 verified cases and 25 Tier V claims across seven categories: **War & Intelligence · Corporate · Surveillance · Medical & Human Experiments · Civil Liberties · Nuclear · Space, Science & History** — from Tulsa (hidden 80 years) and Project Iceworm to Operation Popeye, the Church Rock uranium spill, HTLINGUAL, and DBCP. Famous cases sit beside ones almost nobody has heard of; the obscure ones are the point.

Features: full-text search, filter by tier / category / decade, sort by evidence tier, longest cover-up, most recently revealed, or year.

## Verify it yourself

Start with the source line on any entry, then pull the trail at the archives most entries trace to:

- National Security Archive — nsarchive.gwu.edu
- CIA FOIA Reading Room (incl. the "Family Jewels") — cia.gov/readingroom
- FBI Vault — vault.fbi.gov
- GovInfo (congressional reports) — govinfo.gov
- DOE OpenNet — osti.gov/opennet
- Government Attic — governmentattic.org

## Contributing / corrections

Found an error, or a case that clears the bar? Open an issue with the claim, what the record shows, **and the named trail** (document, ruling, or investigation). The house rule for Tiers I–IV is absolute: *name the trail, or it doesn't go in.* A claim without a trail can be proposed for Tier V, labelled as a claim. Corrections that make an entry more precise — or that honestly demote a case to a lower tier — are as welcome as new cases.

## License

The compilation, entry text, and site are released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — use it, share it, fork it, teach with it, with attribution. The underlying historical documents belong to everyone already.

## Plain pages for search engines

The archive draws its cases with a script, and every dossier link ends in `#file/…`, which search engines treat as one page. So each case in Tiers I to IV also gets a plain page of its own:

- `file/<name>.html`: one page per case, with the same text and document links the dossier shows
- `file/index.html`: a plain list of all of them
- `sitemap.xml`: the front page, the list and every case page

These are **generated**: do not edit them by hand. `tools/build-pages.mjs` writes them from the `DATA` list in `index.html`, and a GitHub Action (`.github/workflows/pages.yml`) runs it after every change to `index.html`. To run it yourself: `node tools/build-pages.mjs`.

Tier V (claims) and the Voice files are left out of the pages and the sitemap on purpose.
