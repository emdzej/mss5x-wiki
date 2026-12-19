# Programming sequence

BMW's WinKFP script (`12MSS54.IPO`, and `11MDS52.IPO` for the MSS52, which runs the same flow) programs a `.0PA`
or a `.0DA` file like this:

| # | Step | Telegram |
|---|---|---|
| 1 | IDENT | `12 04 00` |
| 2 | Maximum write length | `12 04 0D`, then a 1-byte read at pointer 0x42 |
| 3 | Seed / key login | `12 08 90 'BMW' Z`, `12 08 90 K…` |
| 4 | Programming status at the file's first address | `12 09 07 0F <first> 00` |
| 5 | **One erase** at the file's first address | `12 09 07 06 <first> 00` |
| 6 | Optional: 125 kBd | `12 08 91 01 E8 48 03` (BMW does this only with its EDIC interface) |
| 7 | Write every record, in file order | `12 LL 07 02 a a a n …` |
| 8 | Back to 9600 | `12 08 91 00 25 80 03` (sent at 125 kBd) |
| 9 | End | `12 09 07 0F … 00` |
| 10 | Optional: checksum status | `12 04 0A` (value must be 0) |

- **The first address is the slave's.** Files list the slave first, so the single erase goes to 0xD00000 for a
  program file, 0xA00000 for 16 KB data and 0xA04000 for 32 KB MSS54HP data.
- **One erase clears that kind of block on both processors**, whichever processor the address names. The DME's
  flash routine (boot 0x316A on MSS54, 0x31B6 on MSS54HP) erases whole sectors: a program erase clears 0x10000 to
  the end of the program area, a data erase the 32 KB data sector (0x8000–0xFFFF). Then the slave is written, then
  the master; the master passes the slave's share through the dual-port RAM.
- **Writes cover whole blocks**, including each block's last record (type 0x10). That record carries the
  block-end code on program blocks and the data CRC on data blocks, so the files already hold everything the
  flash needs.
- **End (`07 0F`) computes no checksum.** It runs the logistics checks behind result codes 0x09–0x0F (hardware,
  program and data references, completeness) and closes the flash counter. The checksums must already be right in
  what was written, as they are in BMW's files.
- **Errors:** erase and write fail unless the result byte is 0x01 or ≥ 0x80. The end telegram fails on 0x02,
  0x03, 0x04, 0x05, 0x06 and 0x09.
- **Start-up:** the boot decides only from the flash counter at 0x4800 whether to start the program; a wrong
  checksum doesn't keep the DME in boot mode, it shows up in the `0A` status and as a fault.
- **Busy:** while the DME answers 0xA1 the same telegram is sent again. The erase answers only when it is done;
  the DME's erase duration is at system-table pointer 0x36.
- Program and data are separate flashes. After a program flash the matching data is flashed too, since the data
  must name the program's project.
