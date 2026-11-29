# Sources — StatAtlas

Every figure on this site comes from one source, the **World Bank, World Development Indicators (WDI)**, fetched from the World Bank's public API (`api.worldbank.org`) and checked on **28 November 2026**. The reference year is **2023** throughout; trends on country pages cover 2019–2023 from the same indicators.

## Indicators used

| Indicator | World Bank code | Unit |
| --- | --- | --- |
| Population, total | SP.POP.TOTL | people |
| GDP (current US$) | NY.GDP.MKTP.CD | US$ |
| GDP per capita (current US$) | NY.GDP.PCAP.CD | US$ |
| Life expectancy at birth, total | SP.DYN.LE00.IN | years |
| Unemployment, total (% of total labour force, modelled ILO estimate) | SL.UEM.TOTL.ZS | % |
| Inflation, consumer prices (annual %) | FP.CPI.TOTL.ZG | % per year |
| GDP growth (annual %) | NY.GDP.MKTP.KD.ZG | % per year |
| Population growth (annual %) | SP.POP.GROW | % per year |

## Countries covered

United States, China, India, Japan, Germany, United Kingdom, France, Brazil, Canada, Australia, South Korea, Indonesia, Mexico, Nigeria, Egypt, Türkiye — 16 countries, chosen to span regions and income levels.

## How to verify a figure

Take the indicator code beside any figure on the site and look it up in the World Bank DataBank or the WDI API for the country and year 2023, for example:
`https://api.worldbank.org/v2/country/USA/indicator/NY.GDP.MKTP.CD?format=json&date=2023:2023`

## Method notes

- **GDP** is at market prices in current US dollars; it moves with exchange rates as well as real output.
- **GDP per capita** divides GDP by mid-year population; it is an average, not a typical income.
- **Unemployment** is the ILO modelled estimate: people without work but available for and seeking employment, as a share of the labour force.
- **Inflation** is the annual change in the consumer price index. Türkiye (53.9% in 2023) and Egypt (33.9%) are high because their price levels rose fast that year.
- **Life expectancy** is a period measure: what a newborn would live if today's mortality rates stayed the same.
- Nothing on this site is estimated by StatAtlas itself; every number is a published World Bank value.
