# Variants

## Telling them apart

| | MSS52 | MSS54 | MSS54HP | MSS54HP CSL |
|---|---|---|---|---|
| Programming reference (ZIF) starts | `211321` | `211322` | `211323` | `211325` |
| Project in BMW's files (`ZL_Projekt`) | S62B50 | S54B32 | S54B32 | S54B32S |
| IDENT hardware number (frame bytes 0x0A–0x0B) | `18` | `18` or `1B` | `18` or `1B` | `18` or `1B` |
| Program blocks per processor | 3 × 64 KB | 3 × 64 KB | 4 × 64 KB (area to 0x80000) | 4 × 64 KB (area to 0x80000) |
| Data per processor | 16 KB | 16 KB | 32 KB | 32 KB |
| Whole flash per processor | 256 KB | 256 KB | 512 KB | 512 KB |

- **The reference prefix is the reliable test.** It is the first part of the ZIF the DME reports and of
  `ZL_REFERENZ` in BMW's files. Seven of BMW's data files are labelled `ZL_System: MSS54HP` but carry `211322` and
  16 KB data; they are MSS54 data.
- **The hardware number** is what BMW's DME group file `D_0012` uses to pick the diagnosis SGBD: hardware `18`
  leads to `MSS52DS0`; the hardware-plus-diag-index entries `1810`, `1820`, `1840` and `1850` to `MSS52DS1`, and `1830`, `1860` and
  `1B30`–`1B90` to `MSS54DS0`. So `18` alone doesn't separate MSS52 from MSS54; the ZIF does. Other DMEs on the same address
  answer `15` (MS42), `19` (MS43), `60` (BMS43) or `61` (BMS46).

## Diagnosis and flash SGBDs

| SGBD | What it is |
|---|---|
| `MSS54DS0.prg` | Diagnosis for MSS52, MSS54 and MSS54HP (comment "MSS52/MSS54/MSS54HP fuer S54B32"), 223 jobs |
| `MSS52DS0.prg`, `MSS52DS1.prg` | MSS52 diagnosis, picked by hardware / diag index |
| `12MSS54.PRG` | Flash SGBD (map programming, DS2) for MSS54 / MSS54HP |
| `10MSS54.prg` | Flash SGBD used for the MSS52 (comment "MDS52"); same telegrams as `12MSS54.PRG` |
| `12MSS54.IPO`, `11MDS52.IPO` | WinKFP flash scripts; the same programming flow |

All of them talk DS2 to address `0x12` at 9600 baud, 8 data bits, even parity.

## Software families

Within a family any software level runs on any DME of that family; the program (full) and the data (partial) can
be flashed separately, as long as the data matches the program's project. BMW's WinKFP data for the E46 M3 holds
these program levels:

| Family | Program levels in BMW's files |
|---|---|
| MSS52 | 0502, 1301, 1501 |
| MSS54 | 0701, 1501, 1801, 2601, 2801 |
| MSS54HP | 1601, 1801, 2001, 2501, 2701 |
| CSL | 0401 |
