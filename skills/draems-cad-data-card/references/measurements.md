# CAD and engineering measurements

Describe the native design formats, drawings and exchange files in a project archive. Identify the CAD systems and versions separately when they are known.

Review native parts, assemblies, drawings, neutral exports and BIM separately. File extensions and signatures are evidence of formats. To establish that an assembly opens with valid links, record a separate check in the native design system. The optional Python scanner reports DWG and DXF together in its CAD indicator. Review the full format list for other design formats.

## Local inventory

Open the offline reader in [assets/index.html](../assets/index.html) to answer questions without providing files. For directory analysis from the command line, run the following from the skill folder with Node.js 24. Dependency installation may need network access. The inventory runs locally.

```sh
npm ci --ignore-scripts
node scripts/inventory.mjs cad /path/to/approved-copy /path/to/separate/inventory.json
```

Choose an existing output directory and a new filename. The default counts files and sizes. Add `--hash` to read file bytes for exact duplicate counts or `--full` for supported archive and document analysis. Use either option only when content access is approved.

Open the inventory under **Inspect files** in the offline reader. Check the selection scope, skipped and unreadable files, partial reads, and the difference between archive members and files on disk. A missing measurement stays unknown. Review the card and save `spec.json` separately from the input folder.

## Synthetic test

The synthetic DWG fixture contains a header marker. It exercises format detection without claiming that the file is a usable drawing. The [fixture](../assets/examples/files.synthetic.json) maps names to synthetic contents. Byte arrays represent binary markers.

## Optional Python report

For a Draems PDF and a compatible engineering specification, run from the skill directory. This option inspects file contents. Use an approved copy and a separate output directory.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r scripts/requirements.txt
.venv/bin/python scripts/datacard.py run --source /path/to/approved-copy --output /path/to/report --workers 2
```

Review `Draems-CAD-Data-Card.pdf`, `spec.json` and `profile.json`. Keep `manifest.private.json` and `spec-cache.private.sqlite` local. The Draems CAD reader can import the compatible specification. See the [field guide](field-guide.md), [format specification](format-spec.md), [privacy notes](privacy.md) and [adaptation notice](../NOTICE.txt).
