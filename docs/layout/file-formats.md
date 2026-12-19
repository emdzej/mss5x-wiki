# File formats

## BMW WinKFP files (`.0PA`, `.0DA`)

Program (`.0PA`) and data (`.0DA`) files are Intel HEX with BMW header comments:

```
;;ZL_System:        MSS54
;;ZL_Projekt:       S54B32
;;ZL_REFERENZ:      211322000701
;;K_F1              E46M3/E36-7
...
:020000040050AA                 extended linear address: 0x0050xxxx
:10000000........               16-byte data records (type 00)
:10FFF010........               the block's last 16 bytes (type 10)
...
:001D501083                     empty type 10 record: end of data
$CHECKSUMME 6F23 X              file checksum, used by WinKFP only
:00000001FF
```

- **Every block is complete.** Each flash block ends with one 16-byte record of the BMW-specific **type 0x10**
  (program: block-end code that continues across the block boundary; data: the block's CRC word). A reader that
  keeps only type 0x00 records loses the last 16 bytes of every block; the program then has holes in its code and
  neither checksum can be reproduced.
- **Order: slave first, then master.** Program files run `D00000, D10000, D20000 (, D30000), 500000, …`. Data files
  run `A00000, 200000`; 32 KB MSS54HP data runs `A04000, A00000, 204000, 200000` (the upper 16 KB of each processor
  first). WinKFP sends its single erase to the first record's address.
- `;$CARB_MODE_9_CVN` in data files is the OBD calibration verification number, a function of the two data CRCs:
  see [Checksums](./checksums#cvn).
- The variant is best taken from `ZL_REFERENZ` (see [Variants](../variants)).

## Full reads

A full read is both processors' whole flash, **master first, then slave**: 512 KB for MSS52 / MSS54 (2 × 256 KB),
1 MB for MSS54HP / CSL (2 × 512 KB). Each half is laid out as in the [memory map](./memory-map). The master half is
the one with the pointer table at 0x10200 and the ZIF copy at 0x3FD2.

## Partials (data only)

A partial is both processors' data, **slave first, then master**: 32 KB for MSS52 / MSS54 (2 × 16 KB), 64 KB for
MSS54HP / CSL (2 × 32 KB). This is the order of the partials published for the community tools; on all 86 published
partials the master half (the one with the DIF at 0x3FB8) is the second.

A partial's halves are the data blocks exactly as they sit in flash, CRC word included, so the partial of a
software level equals the data part of the matching full read.
