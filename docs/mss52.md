# MSS52 (S62)

The MSS52 is the S62B50's DME (E39 M5, E52 Z8). It is built like the MSS54: two processors, the same DS2
addresses, the same file formats and the same two checksums. Everything on the other pages applies; this page
lists what is specific to it.

## Identification

| | |
|---|---|
| Programming reference (ZIF) | `211321…` (project `S62B50`) |
| IDENT hardware number | `18` (BMW's `D_0012`: `18` → `MSS52DS0`; `1810`, `1820`, `1840`, `1850` → `MSS52DS1`) |
| Flash SGBD | `10MSS54.prg` (comment "MDS52"); its telegrams, addresses and tables equal `12MSS54.PRG` |
| WinKFP script | `11MDS52.IPO`, the same programming flow as the MSS54's |
| WinKFP data folder | `MDS52` |

`10MSS54.prg` differs from `12MSS54.PRG` in one place that matters for flashing: it clamps the baud only on ADS
interfaces (the MSS54 SGBD also on EADS).

## Layout

Per processor: 3 program blocks of 64 KB (0x10000–0x3FFFF), 16 KB data (0x8000–0xBFFF), 256 KB whole flash. The
master's pointer table entry 16 points to data + 0x20 (MSS54: + 0x1E). Two of BMW's 16 KB data files with project
S54B32 also carry the `211321` reference.

## Checksums

Both checksums work as on the MSS54 ([Checksums](./layout/checksums)), checked on BMW's own files:

- **Data CRC:** reproduces the CVN of all 13 MSS52 data files that list one.
- **Master program checksum:** reproduces on all three program files (0502 at 0x3B140, 1301 and 1501 at 0x3B10E).
- **Slave program checksum:** 0x3B23C (0502), 0x3A434 (1301), 0x3A786 (1501), named by the slave program's own
  pointer at CPU 0x10288, as on the MSS54. The CRC up to each matches.
- **Boot sector:** not in BMW's files and no MSS52 full read has been checked. The MSS52 program reads the boot
  flash table at the same addresses as the MSS54 (0x3D82 ff.), so it has the same layout.

## TunerPro XDF

[kmalinich/MSS52-XDF](https://github.com/kmalinich/MSS52-XDF) (87 tables, 206 constants) is written for software
1601 (data sets D409, D444) and edits a **32 KB partial: slave data first, then master data**, values big-endian.
Its addresses split evenly between the two halves and reach the master's data CRC word at 0x7FFC. It has no
checksum definition, so the data CRC has to be corrected outside TunerPro.

Checked against BMW's MSS52 data, read as partials, by testing that the XDF's axes are increasing:

| BMW data | Axes increasing |
|---|---|
| 1501 (13 data sets, including D409 and D444) | 128 of 129 |
| 1301 | 118 of 129 |
| 0502 | 59 of 129 |
| any, read master first | 8–17 of 129 |

So the XDF fits 1501 data as well as its own 1601, the layout moved between 0502 and 1301, and the slave-first
order is right. The one axis that fails on 1501, "Load detection, gear, ratios", sits at the odd address 0x1BA9,
where no 16-bit value can start on these processors: most likely a typo in the XDF.
