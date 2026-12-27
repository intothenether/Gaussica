# Typsnitt

Tjänsten visar text med Nunito och Lexend, och spelet Expedition har rubriker i Jersey 10. Filerna ligger här så att webbläsaren hämtar dem från sidans egen server och ingen uppgift om besökaren skickas till Google. De används i `styles.css` och `expedition.html` (`@font-face`).

| Fil | Typsnitt | Teckenområde |
| --- | --- | --- |
| `nunito-latin.woff2`, `nunito-latin-ext.woff2` | Nunito, vikt 400 till 900 (variabelt typsnitt) | Latin (inklusive å, ä, ö) och utökad latin |
| `lexend-latin.woff2`, `lexend-latin-ext.woff2` | Lexend, vikt 400 till 700 (variabelt typsnitt) | Latin och utökad latin |
| `jersey10-latin.woff2` | Jersey 10, vikt 400 | Latin (inklusive å, ä, ö) |

Tecken utanför dessa områden (till exempel kyrilliska) visas med enhetens egna typsnitt.

## Licens

Alla typsnitten är fria och licensierade under SIL Open Font License 1.1 (https://openfontlicense.org). Du får använda, kopiera och dela dem, även i kommersiella sammanhang, så länge licensen och upphovsrättsmeddelandet följer med.

- Nunito: Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito)
- Lexend: Copyright 2018 The Lexend Project Authors (https://github.com/googlefonts/lexend)
- Jersey 10: Copyright 2023 The Soft Type Project Authors (https://github.com/scfried/soft-type-jersey)

Filerna är hämtade från Google Fonts (fonts.google.com), Jersey 10 från paketet @fontsource/jersey-10, och oförändrade, bara de teckenområden som sidan behöver.
