# DS2 telegrams

The DME answers DS2 on address **0x12** at 9600 baud, 8 data bits, even parity. Frames are
`address, length, command…, XOR`: the length counts every byte including the XOR, which is the XOR of all bytes
before it. Responses start `12 LL status`: 0xA0 OK, 0xA1 busy (send the same telegram again), 0xA2 rejected,
0xB0 parameter error, 0xB1 function error, 0xB2 number error, 0xFF NACK.

The telegrams below are as BMW's flash SGBD `12MSS54.PRG` builds them (`10MSS54.prg` for the MSS52 is identical),
shown with their XOR.

## Identification

| Telegram | What it does |
|---|---|
| `12 04 00 16` | IDENT. ASCII fields: BMW part number R[3..9], hardware number R[0x0A..0x0B], coding index R[0x0C..], diag index R[0x0E..], bus index R[0x10..], week R[0x12..], year R[0x14..], supplier R[0x16..0x1F], software R[0x20..], AI R[0x22..], production number R[0x24..0x2C] |
| `12 04 0D 1B` | System-address table: 3-byte big-endian pointers at fixed response offsets (below) |
| `12 09 06 00 a a a n` | Read n bytes at DS2 address `a a a` (segment 0x00) |
| `12 04 0A 1C` | Checksum status: R[3] bit mask of failed areas (see [Checksums](../layout/checksums)) |

### System-address table (`0D`)

| Response offset | Points to | Read length |
|---|---|---|
| 0x03 | programming voltage | 2 |
| 0x30 | DIF data reference | 0x10 |
| 0x33 | ZIF backup | 0x46 |
| 0x36 | erase duration | 1 |
| 0x39 | BRIF hardware reference | 0x10 |
| 0x3C | ZIF programming reference | 0x46 |
| 0x3F | AIF (user information field) | 0x2E per entry |
| 0x42 | maximum telegram length | 1 |
| 0x45 | manufacturing date | |
| 0x48 | baud-rate table (3 bytes per entry, FF FF FF ends it) | 3 |

The ZIF / DIF / BRIF reads return the reference as ASCII from R[3]: control-unit ID (3 characters, `211`), project
(5, e.g. `32200`), program level (4). The maximum data length of one write is the byte at `0x42` minus 9.

## Login (seed / key)

1. `12 08 90 42 4D 57 Z xor`: "BMW" and a number Z from 0 to 45 (BMW's SGBD uses the current second mod 46).
2. A 46-byte answer holds the seed; an answer of length 5 with R[3] = 0 means the DME is already unlocked.
3. Key, from the whole response frame R: `K[i] = (R[0x12+i] + R[0x29+i] + R[(Z+i) mod 46]) & 0xFF`, i = 0..3.
4. `12 08 90 K0 K1 K2 K3 xor`, sent once.

## Programming

| Telegram | Job | Response |
|---|---|---|
| `12 09 07 0F a a a 00` | end / programming status | address R[4..6], count R[7], result R[8] |
| `12 09 07 06 a a a 00` | erase (slow: the DME answers when done) | as above |
| `12 LL 07 02 a a a n data…` | write n bytes, LL = 9 + n | as above; R[7] must equal n |
| `12 08 91 b b b 03` | change baud (answer at the old baud), e.g. `01 E8 48` = 125000, `00 25 80` = 9600 | status only |
| `12 04 9F 89` | end diagnosis | status only |

The result byte R[8] of erase, write and end:

| Code | Meaning |
|---|---|
| 0x01 | programming OK |
| 0x02 | programming not OK |
| 0x03 | memory cell not erased |
| 0x04 / 0x05 | copying or saving the AIF / ZIF not possible |
| 0x06 | programming voltage too low / boot-mode field full |
| 0x07 / 0x08 | program / data programming session active |
| 0x09 | BRIF hardware reference implausible |
| 0x0A | ZIF program reference implausible |
| 0x0B | program and hardware reference don't match |
| 0x0C | program incomplete |
| 0x0D | DIF data reference implausible |
| 0x0E | program and data reference don't match |
| 0x0F | data incomplete |

Reading a whole processor linearly uses read segment `0x05` (master) or `0x0C` (slave):
`12 09 06 05 a a a n`. This isn't in BMW's SGBDs; it is how karter16's MSS54 DS2 Tool reads full images.
