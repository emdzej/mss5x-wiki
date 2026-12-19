# Open questions

- **Full-image read segments.** Segments 0x05 / 0x0C come from karter16's tool, not from BMW's SGBDs. The image
  layout they give matches BMW's files byte for byte; how the DME answers other segments is unknown.
- **Exact processor part.** The module set fits the MC68336 / MC68376; the program doesn't use CAN, so the part
  number isn't settled.
- **125 kBd on non-EDIC cables.** BMW only switches to 125 kBd with its EDIC interface.
- **`$CHECKSUMME`.** The file checksum WinKFP checks before flashing hasn't been reproduced. It behaves like a
  CRC; the DME never sees it.
- **Erase duration unit.** The byte at system-table pointer 0x36 is read as seconds by karter16's tool; BMW's
  flash SGBD doesn't use it.
- **MSS52 boot sector.** No full read of an MSS52 has been checked, so its boot sector (boot checksum, BRIF) hasn't
  been seen. Its program and data checksums are confirmed from BMW's files and the program's own pointers.
