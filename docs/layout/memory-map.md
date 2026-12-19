# Memory map

The MSS52, MSS54 and MSS54HP carry **two processors**, a master and a slave. Each has its own program and data
flash and runs its own program. Only the master drives the K-line; it passes requests for the slave through a 2 KB
dual-port RAM at CPU 0xFF8000.

## Hardware

- **Processor:** a CPU32 core with the MC68336 / MC68376 module set (SIM, QADC, CTM4, QSM, TPU). The program never
  uses an on-chip CAN controller; the exact part isn't settled.
- **Flash:** one external 16-bit chip per processor with AMD commands and bottom-boot sectors (29F200B / 29F400B
  layout): 16 KB at 0x0000, 8 KB at 0x4000, 8 KB at 0x6000, 32 KB at 0x8000, then 64 KB sectors to 0x3FFFF
  (MSS52 / MSS54, 256 KB) or 0x7FFFF (MSS54HP, 512 KB).
- **nvSRAM:** 16 KB at CPU 0x48000 on boards that fit it; otherwise CPU 0x48000 (MSS54) / 0x88000 (MSS54HP) is a
  mirror of flash 0x8000. The checksums read the data through this address.
- Each image starts with a 68k vector table: initial stack 0, reset PC 0x200, handlers from 0x10000 up.

## DS2 addresses

A DS2 address picks the processor and the memory block in its top nibble:

```
address = ((cpu × 8 + block) << 20) | offset        cpu 0 = master, 1 = slave
```

| Block | Content | Master | Slave | Seen in |
|---|---|---|---|---|
| 0 | free identifiers | 0x000000 | 0x800000 | DME address table |
| 1 | boot block | 0x100000 | 0x900000 | DME address table |
| 2 | **data** (calibration) | **0x200000** | **0xA00000** | BMW's `.0DA` files, DME address table |
| 3 | dual-port RAM | 0x300000 | 0xB00000 | DME address table |
| 4 | EEPROM emulation | 0x400000 | 0xC00000 | DME address table |
| 5 | **program** | **0x500000** | **0xD00000** | BMW's `.0PA` files, DME address table |
| 6 | TPU RAM | 0x600000 | 0xE00000 | DME address table |

In the DME's own address table each block maps to a CPU address: free identifiers 0x4000, boot 0x0000, data
0x48000 (MSS54HP 0x88000), DPRAM 0xFF8000, EEPROM emulation 0x6000, program 0x10000, TPU RAM 0xFFD000. The data
window is **32 KB on every variant** (DS2 0x200000–0x207FFF), even though MSS52 / MSS54 data uses only the lower
16 KB; the program window is 0x30000 (MSS52 / MSS54) or 0x70000 (MSS54HP).

BMW's flash SGBD reads and writes with these addresses and read segment `0x00`. A whole processor can be read
linearly with read segment `0x05` (master) or `0x0C` (slave), as karter16's tool does; BMW's SGBDs don't use those.

## One processor's flash

Program offset 0 is processor address 0x10000. A whole-flash read of one processor looks like this:

| Image offset | Size | Content |
|---|---|---|
| 0x00000 | 16 KB | boot sector: start-up code, the flash table (below), a copy of the ZIF at 0x3FD2 |
| 0x04000 | 8 KB | free identifiers |
| 0x06000 | 8 KB | EEPROM emulation |
| 0x08000 | 16 or 32 KB | **data** = DS2 0x200000 / 0xA00000 |
| 0x10000 | to 0x40000 / 0x80000 | **program** = DS2 0x500000 / 0xD00000 |

- MSS52 / MSS54: 256 KB per processor, program 0x10000–0x3FFFF (3 blocks of 64 KB).
- MSS54HP / CSL: 512 KB per processor. BMW's program uses 4 blocks (0x10000–0x4FFFF); 0x50000–0x7FFFF is erased
  but lies inside the program area the boot table declares.
- MSS54HP data is 32 KB (0x8000–0xFFFF), two 16 KB blocks.

On a published MSS54HP 2001 full read, every byte BMW's `.0PA` for that software contains (262 080 per processor)
is identical to the full read at image 0x10000 + program offset.

## Boot flash table

Each processor's boot sector lists its checksummed areas: 16-byte entries at **0x3D82** (MSS52, MSS54) or
**0x3DEC** (MSS54HP, CSL), ending with index 0xFF.

| Offset | Content |
|---|---|
| +0 | index |
| +1 | group (first entry of the group) |
| +2 | BE16 mask: the `0A` status bit this group clears when its CRC matches |
| +4 | BE32 start |
| +8 | BE32 end |
| +0xC | BE32 address of a BE32 pointer to the checksum word |

| Group | Range | Checksum word |
|---|---|---|
| boot | 0x0000–0x3FFF | master 0x3FFE, slave 0x3FE2 |
| data (two chained entries) | flash 0xC000–0xFFFF, then the data's first 16 KB | data + 0x3FFC |
| program | 0x10000 to the end of the program area | named by CPU 0x10224 (master) / 0x10288 (slave) |

The program entry's start, end and pointer fields are at 0x3DB6 / 0x3DBA / 0x3DBE (MSS52, MSS54) and 0x3E20 /
0x3E24 / 0x3E28 (MSS54HP). The MSS52 program reads the same addresses, so its table has the same layout. See
[Checksums](./checksums).

## Master pointer table

The master program starts its data at CPU 0x10200 with a table of 17 BE32 pointers. The slave program keeps the
pointer to its checksum word at CPU 0x10288.

| Entry | Points to |
|---|---|
| 0 | ZIF (programming reference) |
| 1, 2 | data + 0x3FEC, data + 0x3FEE |
| 3 | ZIF + 0x24 (BMW hardware number) |
| 4 | ZIF + 0x39 (BMW program number) |
| 5, 6 | data + 0x3FE8, data + 0x3FEA |
| 7, 8 | ZIF + 8, ZIF + 10 |
| 9 | **ZIF + 0x50: the program checksum word** |
| 10–15 | code and table addresses |
| 16 | data + 0x1E (MSS54) or data + 0x20 (MSS52, MSS54HP) |

All 14 of BMW's program files match this table.

## Data block header

The last 0x50 bytes of each processor's first data block hold its identification:

| Data offset | Master | Slave |
|---|---|---|
| 0x3FB0 | BE32 → data + 0x3FB8, BE32 → data + 0x3FFC | BE32 → data + 0x3FFC, then 0xFF |
| 0x3FB8 | DIF (data reference): the 16-character reference, three times | 0xFF |
| 0x3FE8 | 8 ASCII bytes the IDENT reply uses: hardware number, coding, diag and bus index (e.g. `1B 00 30 60`) | 0xFF |
| 0x3FFC | data CRC (BE16) | data CRC (BE16) |

The DIF is what tells the master's data from the slave's in a data file. A data set belongs to the program it
names: programming ends with result 0x0E unless DIF and ZIF agree in characters 0–5 and 8–9 (characters 6 and 7
may differ).

The word **5A A5 56 C9** at data-sector offset 0x7FFC (flash 0xFFFC) makes the boot jump into 0x8000 at reset; a
data write must never put it there.
