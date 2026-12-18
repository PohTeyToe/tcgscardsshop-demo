# Which printing?

A small intake experiment for TCGSCARDSSHOP, by Abdallah Safi.

## The decision

If a card name appears across printings and a photo hides the set symbol, can intake keep the wrong copy off the shelf?

The shop’s [seller page](https://tcgscardsshop.com/sell-your-cards) asks for both “Card name” and “Set and card number”. Its raw card rule reads “50% of current market value for the exact card, printing, language, finish and condition.” It also describes manual review. These are the public facts behind the opening screen. The wordmark treatment draws on the stacked yellow and white shop header.

The [intern posting](https://tcgscardsshop.com/careers/software-development-qa-intern) describes Card Business OS linking intake, catalogue and inventory. It asks for checks on “incorrect or ambiguous outputs” of AI-assisted workflows. This study explores a possible check without implying the shop has a recognition defect or uses this design.

## Three ideas

1. A raw card calculator could show the offer difference but would assume the printing was known.
2. A side-by-side catalogue could explain the set marks but would leave the image decision to the reader.
3. A crop the reader can move over actual pixels makes it possible to test where identification breaks. This is the approach here.

## Try to break it

The opening Sunwake has two possible market values, $40 and $14 CAD, with English, standard finish and near mint held constant. The example offers differ by $13. Both rows stay locked until a usable symbol separates them. Review shows what pixels the scanner actually received. A reveal only changes the evidence. A separate click records one copy of the matched SKU.

Save a full sample. Paint over the symbol without changing the dimensions and upload it. The image should stay on hold even at full height. Renaming the file must not affect the result. Check the stock CSV or run the isolated QA cases.

All designs, identifiers, stock and valuations are fictional. Only the published rule supplies the arithmetic. These cases establish behavior on the included fixtures. A production evaluation would need approved photos across lighting, reflections, languages, finishes and lookalikes, plus independent ground truth for each exact SKU.
