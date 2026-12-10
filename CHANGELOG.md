# Printer Parts - Part Code — Release Notes

Created by Justin Dave & ChatGPT

## December 9, 2026 — Mobile interface refresh

- Reworked the search controls, part cards, source labels and copy buttons for narrow screens.
- Kept all 15 models and 159 records unchanged, including their verification status.

## Version 1.9 — December 4, 2026

### Added
- Canon imageCLASS LBP214dw (A4, print-only).
- `RM2-5452-000CN` — Tray 2 Paper Pickup Roller Assembly.
- `RM2-5397-000CN` — Tray 2 Cassette Separation Roller Assembly.
- `RL2-0656-000CN` — Tray 1 / MP Pickup Roller.
- `RL2-0657-000CN` — Tray 1 / MP Separation Pad.
- `RM2-5425-000CN- RF` — supplied fuser reference, Not Yet Verified for exact RF item.
- `FM1-V141-000` — catalog-listed Canon 230 V fixing assembly, Source-checked.

### Verification
- [Canon LBP214dw parts catalog, internal components 3](https://printcopy.info/?brand=Canon&mod=pc&model=LBP214dw&page=8) and [230 V internal components 2](https://printcopy.info/?brand=Canon&mod=pc&model=LBP214dw&page=7) support the four feed component base references without the CN suffix. Exact supplied strings retained; suffix not independently confirmed. OEM labels refer to catalog references, not seller stock authenticity.
- [Supplier replacement listing](https://www.magusz.com.pl/fuser-unit-hp-m304-m402-m403-m404-m426-m427-m428.html) cross-references RM2-5425-000CN for LBP214dw. Exact RF item's voltage, condition and authenticity remain unconfirmed. Canon's 230 V catalog lists FM1-V141-000. Do not assume interchangeability. No new independently identified third-party part codes added.
- ADF marked Not Applicable; printer is print-only.

### Database and deployment
- 3 brands, 15 models, 159 part records (including pending verification); all 153 prior records retained unchanged. No re-audit of inherited records in this release.
- Replace root `index.html` and `CHANGELOG.md` in GitHub Pages. CSV is an editable export. JavaScript syntax and database mapping checked; live deployment not tested.

## Version 1.8 — December 4, 2026

### Added
- HP LaserJet Managed MFP E42540F (A4, product 3PZ75A).
- `RM2-5452-000CN` — Tray 2 Paper Pickup Roller Assembly.
- `RM2-5397-000CN` — Tray 2 Separation Roller Assembly.
- `RL2-0656-000CN` — MP Tray Pickup Roller.
- `RL2-0657-000CN` — MP Tray Separation Pad.
- `RM2-5425-000CN- RF` — user-supplied fuser reference, Not Yet Verified.
- `RM2-2555-000CN` — documented 220–240 V fuser reference, Source-checked.

### Verification
- Four feed parts are Source-checked against the [E42540f supplier catalog](https://www.partshere.com/hppartslist/hpparts.asp?part=3PZ75A). The [E42540 internal assemblies catalog](https://printcopy.info/?brand=HP&mod=pc&model=LaserJet+Managed+E42540&page=6) identifies RL2-0657 as a separation pad.
- The [E42540 fuser catalog](https://printcopy.info/?brand=HP&mod=pc&model=LaserJet+Managed+E42540&page=5) lists RM2-2555-000CN, not the supplied RF code. Compatibility, condition and authenticity of the latter remain unconfirmed. Do not treat the codes as interchangeable. No new third-party Compatible entries added.

### Database and deployment
- 3 brands, 14 models, 153 part records (including pending verification). All 147 prior records retained. Existing UI and creator credits unchanged.
- Replace root `index.html` and `CHANGELOG.md` in GitHub Pages. CSV is an editable export. JavaScript syntax and data checks passed; live deployment not tested.

## Version 1.7 — December 4, 2026

### Added
- HP M604N: `RM2-6342 - RF` — Fuser Assembly, 220V base reference.
- HP M604N: `RL1-1663` — Tray 1 Feed Roller (not the pickup roller).
- HP M604N: `RL1-1654` — Tray 1 Separation Roller.

### Verification
- [Specialist supplier catalog](https://www.sundatasupply.com/product-detail/hp-rm2-6925-e6b67-67906-cb506-67905-ce988-67905-b3g84-67906_11853/laserjet-enterprise-m604) lists both individual Tray 1 rollers for M604N.
- [Supplier catalog](https://www.printerhub.com.my/printer-spare-parts/) lists RM2-6342-000CN and [HP documentation](https://support.hp.com/ph-en/document/ish_1631690-67084-16) identifies E6B67-67902 as the 220V fuser kit. The user-supplied RF suffix appears in [trade records](https://www.volza.com/p/fuser-assy/export-data/destination-philippines/); the exact item's condition and OEM authenticity remain unconfirmed. OEM classification refers to the underlying reference only.
- All three new records are Source-checked. The distinct Tray 1 feed category is visible in M604N priority results; the separate pickup roller remains Not Yet Verified in this release.

### Database and deployment
- 3 brands, 13 models, 147 part records (including pending verification). All 144 prior parts retained unchanged.
- Replace root `index.html` and `CHANGELOG.md` in GitHub Pages. CSV is an editable export.

## Version 1.6 — December 4, 2026

### Added
- HP LaserJet Enterprise M604N (A4) as a new searchable model under the existing HP brand.
- `RM1-0036` — Tray 2 Pickup Roller (1 pc per tray; supplied as Feed Roller).
- `RM1-0037` — Tray 2 Feed / Separation Roller (2 pcs per tray, one feed and one separation roller).

### Verification
- Exact short codes supplied by the user are retained as OEM references, marked Source-checked. A [specialist supplier](https://www.printersupplies.com/genuine-new-hp-brand-e6b67-67905-roller-kit-laserjet-m604-m605-m606.html) lists these as previous part numbers and specifies one pickup and two feed/separation rollers. [HP's official parts listing](https://support.hp.com/ph-en/document/c04610430) identifies complete roller kit E6B67-67905. Confirm current revisions before ordering.
- Other M604N parts were not researched or added in this release; missing applicable priority items remain Not Yet Verified. ADF is not applicable.

### Database and deployment
- 3 brands, 13 models, 144 part records (including pending verification). All 142 prior records retained unchanged.
- Replace root `index.html` and `CHANGELOG.md` in GitHub Pages. CSV is an editable export.

## Version 1.5 — December 3, 2026

### Fixed
- Samsung M4070FR: moved `JC73-00340A` (Roller Idle Rubber Pick Up) from Tray 1 to **Tray 2 Pickup Roller**.
- Samsung M4070FR: moved `JC90-01063B` (Cassette Sub Retard) from Tray 1 to **Tray 2 Separation Roller / Pad**.
- Tray labels now follow the user’s PMS convention; Samsung’s user guide uses different main-cassette numbering. This change is a user-requested display classification, not independent verification of optional-cassette compatibility.
- Tray 1 individual multipurpose components remain unverified. MP assembly remains in Other Available Parts.
- No part codes added or deleted: 3 brands, 12 models, 142 records. Existing credits, search and filters retained.

## Version 1.4 — December 3, 2026

### Added
- Samsung ProXpress M4070FR (A4) as a new searchable printer model and Samsung as a new brand.
- `JC91-01024A` — Fuser Assembly (220V).
- `JC90-01063B` — Cassette Sub Retard (main cassette).
- `JC73-00340A` — Roller Idle Rubber Pick Up (pickup tire only).
- `JC90-01043C` — MP Assembly (ML-4210ND SEC), under Other Available Parts.

### Verification and classification
- All four OEM references appear in the [Samsung SL-M4070FR parts catalog mirror](https://manuals.plus/m/abe75e5661b607346f4dfa0ca8da60ef4fb1ea699a961d792370d619fc9f8ef4).
- The [Samsung user guide](https://manuzoid.com/manuals/9Y1Ak-Samsung%20ProXpress%20M4070FR%20User%20manual) identifies the main cassette as Tray 1, optional cassette as Tray 2, and MP tray separately. The new records follow this naming, rather than relabeling MP as Tray 1.
- Optional Tray 2 parts are not verified in this release. No additional codes or compatible third-party options were added. Confirm fuser voltage before ordering.

### Database and deployment
- 3 brands, 12 models, 142 part records (including pending verification). All 138 previous records retained.
- Upload root `index.html` and `CHANGELOG.md` to GitHub Pages; `parts.csv` is the editable export.

## Version 1.3 — December 3, 2026

### Added
- Canon MF244dw: Platen Bulb (Contact Image Sensor), `FK4-2086-000`. Catalog identifies the complete CIS, not a separate bulb.
- Canon MF244dw: Platen Flex Cable, `FK4-2085-000` (flat SCNT-CIS cable).
- Both OEM references are verified against the [model-specific parts catalog mirror](https://printcopy.info/?brand=Canon&mod=pc&model=MF244dw&page=33), reader assembly references 4 and 5.
- New parts appear under Other Available Parts → Platen Scanner.

### Database and deployment
- 11 models, 138 part records (including pending verification). Two new records; all previous records retained.
- Replace root `index.html` and `CHANGELOG.md` in GitHub. CSV is an editable export.

## Version 1.2 — December 3, 2026

### Changed
- Canon MF237W and MF244dw: Tray 2 separation pad reference changed from `FM4-6893-000` to `RM1-4337`, as requested. The new reference is **Not Yet Verified** for these models. The previous code and its source remain in the notes; equivalence has not been established.

### Added
- Canon MF244dw: ADF Assembly `FM1-F373-010`, under Other Available Parts. Supplier compatibility listing supports this reference; manufacturer revision/configuration confirmation remains outstanding.
- Expandable What's New panel on the website, including previous release summaries.
- Version and update date in the footer.

### Database
- 11 printer models, 136 part records (including pending verification).
- Two records updated and one new part record. Existing unrelated parts retained.

### Deployment
- Replace the root `index.html` in the existing GitHub Pages repository and commit the change.
- The CSV is an editable export; the standalone HTML contains the data used by the website.

## Version 1.1 — Canon MF237W ADF update
- Added four separately copyable references: `FM0-4439-000000`, `FL3-1023-000`, `FM3-8687-000`, and `FC8-9251-000`.

## Version 1.0 — Initial release
- Brand/model autocomplete, A3/A4 parts categories, OEM/Compatible filters, copy buttons, source references and footer credits.

*Version numbers assigned retrospectively for clarity.*

## 2026-12-10: Catalog admin

- Added owner-only sign-in for brands, models, part codes and standard or custom slots.
- Public lookup keeps the same link and loads saved edits without a sign-in.
- Kept the original verified catalog records as a fallback if the live catalog is unavailable.
