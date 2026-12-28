# Basement Moisture & Dehumidifier Calculator

Compute basement air volume, dew point (°F), specific humidity in grains per pound (GPP), moisture removal gap, and recommended AHAM dehumidifier capacity (pints/day) from floor area, ceiling height, temperature, current relative humidity, and dampness condition.

Built for Maryland homeowners planning [water damage restoration Towson](https://waterdamagetowson.com/).

## Try it in your browser

Open `web/index.html` in any browser. No install and no sign-up; everything runs locally. Enter basement size, ceiling height, temperature, humidity and dampness to see dew point, grains per pound, condensation risk, dehumidifier size and unit tier, and energy estimate. It uses the same calculation logic as the npm and PyPI packages (`web/calc.js`).

## Psychrometric & Sizing Basis
- **Dew point**: Magnus-Tetens approximation from ambient temperature and relative humidity.
- **Specific humidity (GPP)**: Standard psychrometric conversion at sea-level pressure (14.696 psia) to quantify absolute moisture load.
- **AHAM dehumidifier sizing**: Based on EPA / ENERGY STAR residential basement moisture charts scaled by cubic footage and dampness tier (moderately damp, very damp, wet, or active seepage).

> **Disclaimer:** Calculations and recovery schedules are general homeowner planning estimates only. They are not a substitute for an on-site professional inspection, make no health claims, and do not guarantee insurance coverage.

## Packages & Listings
- **npm**: `basement-moisture-calculator` (`packages/npm/`)
- **PyPI**: `basement-moisture-calculator` (`packages/pypi/`)
- **Product Hunt & Peerlist**: `listings/`

## Related Towson Basement & Water Tools
- [Sump Pump Capacity Calculator](https://github.com/nbkdevs/sump-pump-calculator)
- [Basement Flood Recovery Estimator](https://github.com/nbkdevs/basement-flood-recovery)
- [Masonry & Plaster Drying Tracker](https://github.com/nbkdevs/masonry-drying-tracker)
- [Frozen Pipe Prevention Assistant](https://github.com/nbkdevs/frozen-pipe-prevention)
