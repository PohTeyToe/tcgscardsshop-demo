# Which printing? · TCGSCARDSSHOP intake study

A static, independent demo by Abdallah Safi. Serve this folder with a local HTTP server. There is no build or runtime dependency.

```sh
python3 -m http.server 46231 --bind 127.0.0.1
```

Open http://127.0.0.1:46231/ and choose **Review** or **Reveal set symbol**. Drag the yellow guide up to crop the image again. Keyboard users can focus the guide and use the arrows, Page Up/Down, Home and End. Pause stops the moving scan. Reduced motion starts paused.

## What is real

- The [published raw card rule](https://tcgscardsshop.com/sell-your-cards) supplies the 50% arithmetic. The [intern posting](https://tcgscardsshop.com/careers/software-development-qa-intern) explains the recognition and inventory problem. See [PRODUCT.md](PRODUCT.md) for scope.
- Canvas compares actual pixels against the four local JPEGs. The visible crop cuts pixels from the input before comparison. The name and art must agree. A clear symbol must match one printing and be far enough from the other. The printed number is cross-checked before unlocking an addition. Review magnifies the scan and both reference marks.
- **Save sample** downloads the complete card. Edit it locally and use **Try an image**. Upload a full, upright, edge-to-edge 5:7 image, 300 × 420 or larger, up to 8,000,000 bytes. Supported formats are PNG, JPEG and WebP. Try a solid patch over the symbol, a swapped title, a resize or a misleading filename.
- A separate confirmation increments the selected SKU once. A session storage list of added IDs survives reload in that tab. With storage blocked, counts last for the current page. Reset clears only the sample list. CSV reflects before and after counts. The QA panel exports its own JSON results.

## Limits

All cards, art, sets, identifiers, values and counts are fictional. The original koi and crane illustrations use two set marks each. The stock limit of one additional copy per SKU is a demo rule. No image is sent or saved by the app. No account, shop API or live inventory is involved.

This is a fixed-template visual matcher using per-region RGB error and the share of strongly differing pixels. Its thresholds are hand-set for registered sample scans. It cannot grade cards, detect fraud or handle arbitrary camera framing. A convincing substituted symbol can look like the other printing. There is no trained model, OCR, accuracy claim or shop endorsement. The Manrope font license is bundled under assets.

## Repeatable checks

**QA tests** runs 23 fixture checks in the browser against disposable state. These include all four printings, edge crops, missing symbols, repeats, blank input, and contradictory names and numbers.

For end-to-end checks, use Node, Playwright and Google Chrome on a host that supports Chromium sandboxing. With the server running, run the following from this directory with Playwright available on Node’s module path.

```sh
node tests/browser.cjs
```

Optional variables are `CHROME` for the executable, `BASE_URL` for a server URL ending in a slash, and `EVIDENCE` for an existing output folder outside the site. The script exits nonzero on failure. It exercises real controls, mouse and touch drags, exports, locally edited and malformed files, reload, reduced motion and responsive widths. Phone coverage uses Chrome emulation.

## Regenerate the artwork

The optional `node render.cjs` script draws the four reference cards into `build/` with Playwright, Chrome and `@fontsource-variable/fraunces` on the Node path. It leaves the original files untouched. The exact pixels depend on the browser and fonts.
