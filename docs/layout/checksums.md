# Checksums

Each processor carries three checksums: **boot sector**, **data** and **program**. All are CRC-16/ARC (reflected
polynomial 0x8005, start 0, no final XOR), stored big-endian, and all are computed by one boot routine (MSS54
0x1370, MSS54HP 0x13BE) driven by the [boot flash table](./memory-map#boot-flash-table). The rules below are
confirmed from that code on published full reads, not only by fitting the stored values.

```js
function crc16Arc(bytes, crc = 0) {
  for (const b of bytes) {
    crc ^= b
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xa001 : crc >>> 1
  }
  return crc
}
```

DS2 telegram `12 04 0A` returns a bit mask of failed areas: bit 0 boot, 1 program, 2 data on the master; bits 4,
5, 6 the same on the slave (each processor computes its own, the master adds the slave's answer). A failed checksum
does **not** stop the DME at reset: the boot starts the program from the flash counter state alone. The program
records a fault for it, and WinKFP fails a flash when its checksum test is on.

## Data CRC

Stored at **data offset 0x3FFC** of each processor (0x3FFE–0x3FFF are 0xFF). The data sits in one 32 KB flash
sector; the CRC covers the sector's **upper 16 KB (data offset 0x4000–0x7FFF) first, then data 0x0000–0x3FFB**, on
every variant. On MSS52 / MSS54, whose data is 16 KB, the upper half is erased, and a CRC over 16 KB of 0xFF is the
same as a CRC over the single byte 0xF0: that is the "0xF0 prefix" a byte-level fit finds.

In BMW's data files the word is part of the block's last record (type 0x10), so WinKFP writes it with the data.
A modified data block needs the word recomputed.

### CVN

The DME answers OBD mode 9 with two calibration verification numbers built from the CRCs (MSS54 2601 at 0x37D7E):

```
CVN #1 (program) = [ Mp >> 8, Sp & 0xFF, Sp >> 8, Mp & 0xFF ]  XOR  "MS_S"   (Mp / Sp: program checksums)
CVN #2 (data)    = [ Md >> 8, Sd & 0xFF, Sd >> 8, Md & 0xFF ]  XOR  "5452"   (Md / Sd: data CRCs)
```

BMW's data files list CVN #2 as `;$CARB_MODE_9_CVN`. It reproduces on all 90 data files that list one (13 MSS52,
31 MSS54, 40 MSS54HP, 6 CSL).

## Boot-sector checksum

Master: CRC over 0x0000–0x3FFD, stored at **0x3FFE**. Slave: CRC over 0x0000–0x3FE1, stored at **0x3FE2**. It covers
the boot code, the flash table and the hardware reference (BRIF) at 0x3FD2, so editing the BRIF (as HP-to-CSL
conversions do) breaks it. Verified on every published full read.

## Program checksum

Stored as a BE16 word inside the program. It covers each processor's program from **BEGIN up to the word**; bytes
after it are not covered.

- **Where it is:** the processor's [boot flash table](./memory-map#boot-flash-table) gives the program range and
  a pointer to the checksum word's address. That pointer is in the program itself: CPU **0x10224** on the master
  (entry 9 of the pointer table, 0x50 bytes after the ZIF) and **0x10288** on the slave. So both checksums can be
  found and corrected from the program alone.
- The boot rejects an odd checksum address.

| Software | Master word | Slave word |
|---|---|---|
| MSS52 0502 | 0x3B140 | 0x3B23C ² |
| MSS52 1301 | 0x3B10E | 0x3A434 ² |
| MSS52 1501 | 0x3B10E | 0x3A786 ² |
| MSS54 0701 | 0x3B51A | 0x3FD9C ¹ |
| MSS54 1501 | 0x3BA8E | 0x3FA6E |
| MSS54 1701 | 0x3BBA8 | 0x3FD0E |
| MSS54 1801 | 0x3BD48 | 0x3FC70 ¹ |
| MSS54 2601, 2801 | 0x3BD48 | 0x3FC50 |
| MSS54HP 1601–2701 | 0x41A66 | 0x42308 |
| CSL 0401 | 0x41BE0 | 0x42482 |

Processor addresses (the image offset is the same). Every row is the address the program's own pointer (0x10224 /
0x10288) names, and the CRC up to it matches on all 14 of BMW's program files and every published full read. ¹ and
² mark the words first found by a scan; the pointer tables confirm them.

### How well it's checked

- **BMW's program files:** both processors' program checksums reproduce on all 14.
- **Published full reads:** boot, data and program checksums verify on both processors of every unedited dump; the
  boot table's pointer always equals the program's own pointer. The exceptions are an edited HP-to-CSL conversion
  and one MSS54 1501 read whose slave data was changed.
- **Published partials:** the data CRCs verify on 85 of 86. The exception holds no CRC word at all (FF FF); it was
  most likely saved from a file without its type 0x10 records.
