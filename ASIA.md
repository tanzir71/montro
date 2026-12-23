# The Asia set

Icons for money, letters, dates and daily life in Arabic, Bangla, Chinese, Farsi, Hindi, Bahasa (Indonesian and Malay), Japanese, Korean, Nepali, Thai, Turkish and Urdu. They follow the same grid, styles and names as the rest of Montro.

| Where | What |
|---|---|
| `masters/50-asia-east.txt`, `51-asia-south-west.txt`, `52-asia-turkish.txt` | Drawn icons |
| `scripts/local-glyphs.mjs` | Letters and digits as single strokes |
| `scripts/local.mjs` | Text tools, digits, dates and currency shapes built from them |
| `data/direction.txt` | What each icon does on a right-to-left page |

## Names

- Ordinary things have ordinary names: `rickshaw`, `red-envelope`, `prepaid-meter`.
- A local version of a tool adds the language after an underscore: `bold_bn` is `BoldIcon_bn`. It never replaces `bold` on its own. Many people expect B, I and U even in their own language.
- Codes: `ar` `fa` `ur` `bn` `hi` `th` `tr` `ko` `ja` `zh`. Nepali and Marathi use `hi`. Assamese uses `bn`, apart from letters that differ. Bahasa uses Latin letters and needs no versions.
- Turkish also uses Latin letters, but its software marks bold, italic and underline with K, T and A (kalın, italik, altı çizili). `letter-case_tr` shows the dotted İ and the dotless ı, which naive upper and lower casing gets wrong.
- Money is named by country where a word is shared: `rupee` is India's sign only. Pakistan and Sri Lanka use `rupee-rs`, Nepal uses `rupee-nepal`, Bangladesh uses `taka`.
- Local words in each script are search tags, so ভাড়া or 円 find the right icon.

## Digits

Farsi and Urdu share code points, but fonts draw them differently, so they are drawn here and never taken from a font. Farsi differs from Arabic at 4, 5 and 6. Urdu differs from Farsi at 4, 6 and 7.

## Direction

- `mirror`: flips with the page. Arrows, lists, reply, send, vehicles.
- `swap`: has its own drawing, because a flip would break a letter or a mark. `help` becomes `help_ar`.
- Everything else stays: clocks, playback, checks, slashes, search, charts, money, brands, and tools named by a side.

`undo` and `redo` are marked `mirror`. Large design systems disagree on those two, so check what your users know.

## Official currency signs

The Saudi riyal, UAE dirham, Omani rial and Maldivian rufiyaa signs belong to their central banks. In the masters they carry `!flat`: one tone in every style. Do not mirror, tilt, slash or decorate them, and leave a third of the sign's height clear around it. The MIT licence covers this drawing of the sign. The central bank's own rules still cover how you use it.

Not included: the Uzbek som sign of 2022, which has no Unicode code point yet.

The Turkish lira sign sits to the left of the number with no space, as the central bank advises.

## Care

- Sacred subjects carry `!once`. No slash, badge or AI version is made from them.
- No swastika, red cross, red crescent, country outlines, or flags standing for a language.
- `halal` is the plain word. It is not a certificate, and a product needs its certifier's own mark.
- `veg-mark` and `non-veg-mark` follow the Indian food label. Use the official artwork on packaging.
- Weekends differ. `week-fri-sat`, `week-sat-sun` and `week-fri` show the days off. Set them from the user's region, not the language.
- The water lily, boat, sheaf of rice, scales and plough are party symbols in Bangladesh. Do not use them there to mean the country, farming or law.

## Before a stable release

Nobody who reads these languages has reviewed the set yet. Each language needs one reader to check the letters, digits, tags and whether the objects look right. Until then the Asia set is marked as a preview.

## Sources

- [Unicode currency symbols chart](https://www.unicode.org/charts/PDF/U20A0.pdf)
- [Saudi Central Bank filing](https://www.unicode.org/L2/L2025/25075-saudi-central-bank.pdf), [UAE dirham guideline](https://www.centralbank.ae/media/jlhi41xu/dirham_currency_symbol_guideline_english.pdf), [Omani rial filing](https://www.unicode.org/L2/L2026/26041-omani-rial.pdf), [Maldives guideline](https://www.mma.gov.mv/files/currency/Currency%20Symbol%20Guideline.pdf)
- [Urdu orthography notes, Richard Ishida](https://r12a.github.io/scripts/arab/ur.html)
- [Turkish lira sign, central bank](https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB%2BTR/Main%2BMenu/Banka%2BHakkinda/TL%2BSimgesi)
- [Fluent icons](https://github.com/microsoft/fluentui-system-icons), for which letters Turkish and Korean tools use
- [Unicode CLDR](https://cldr.unicode.org/)
