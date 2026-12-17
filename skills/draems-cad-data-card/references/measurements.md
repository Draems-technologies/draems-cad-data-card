# CAD and engineering measurements

Describe the native design formats, drawings and exchange files in a project archive. Identify the CAD systems and versions separately when they are known.

Review native parts, assemblies, drawings, neutral exports and BIM separately. File extensions and signatures are evidence of formats. To establish that an assembly opens with valid links, record a separate check in the native design system. The optional Python scanner reports DWG and DXF together in its CAD indicator. Review the full format list for other design formats.

## Run the local Python scanner

Use an approved copy of the selection. This scanner reads file contents for hashing, samples supported documents and can expand archives. Keep private material outside the selection. For metadata only, use the browser's file count instead. Install the pinned packages first. Package installation may contact package providers. The scan itself works locally.

Run from the extracted kit or skill directory with Python 3.11 or newer. Choose a separate report directory outside the selected folder. On Windows use `py -3.12` for setup and `.venv\Scripts\python.exe` for the next two commands.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r scripts/requirements.txt
.venv/bin/python -I scripts/datacard.py run --source /path/to/approved-copy --output /path/to/new-report --workers 2
```

Review `Draems-CAD-Data-Card.pdf`, `profile.json` and `spec.json`. Repeat the command with the same folders to resume. Keep caches, manifests and raw answers private. Check the [privacy notes](privacy.md), failed reads, sampling and archive limits before sharing.

Choose **Open card** in the matching offline reader or import `spec.json` in the corresponding Draems intake. The import keeps selected numerical totals, format groups and modification years. Containers count once on disk. Archive contents and hash totals appear separately. Business dates, access rights and written answers need your review.

Use **Full analysis** on the approved selection for the additional industry checks described below. This browser step reads the files again and replaces the current inventory, so save your scanner report first.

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
