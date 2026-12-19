---
layout: home
hero:
  name: MSS54 Wiki
  text: BMW M engine DMEs
  tagline: "MSS52, MSS54 and MSS54HP (M3 CSL included): how the two processors are laid out, what BMW's flash files contain, how both checksums work and how the DME is programmed over DS2."
  actions:
    - theme: brand
      text: Memory map
      link: /layout/memory-map
    - theme: alt
      text: Checksums
      link: /layout/checksums
features:
  - title: Two processors
    details: A master and a slave, each with its own program and data flash, addressed by one DS2 address nibble.
  - title: Checksums
    details: The data CRC behind BMW's OBD calibration number, and the program checksum from each processor's boot table. Both checked on BMW's own files and on published full reads.
  - title: DS2 programming
    details: The telegrams of BMW's flash SGBD and the order WinKFP runs them in, byte for byte.
---

## What this covers

| DME | Engine | Cars |
|---|---|---|
| MSS52 | S62B50 | E39 M5, E52 Z8 |
| MSS54 | S54B32 | E46 M3 (early), E36/7 M Roadster / Coupé |
| MSS54HP | S54B32 | E46 M3 (later) |
| MSS54HP (CSL) | S54B32S | E46 M3 CSL |

Everything here describes the stock DMEs and stock BMW software. It comes from:

- BMW's diagnosis and flash SGBDs (`MSS54DS0.prg`, `12MSS54.PRG`, `10MSS54.prg`) and the WinKFP flash script
  `12MSS54.IPO`, decompiled with PROBE;
- BMW's WinKFP program (`.0PA`) and data (`.0DA`) files for all three variants;
- full reads and partials published in [saildot4k/MSS54-XDFs](https://github.com/saildot4k/MSS54-XDFs);
- cross-checks against [karter16's MSS54 DS2 Tool](https://github.com/karter16/MSS54-DS2-Tool-Public).

No firmware is stored in this wiki. Where a fact was only seen in one source it says so.
