# Reading and flashing with PROBE

[PROBE](https://probe.bimmerz.app) reads and programs these DMEs over DS2 with a K+DCAN or plain FTDI cable, in
the browser (Chrome, Edge or Opera) or from its command line.

Open **Flash → Direct DS2** and press **Probe ECU**. An MSS52, MSS54 or MSS54HP is recognised from its IDENT and
ZIF; the ECU menu can also force it. The page then offers:

1. **Identify**: variant (CSL included), programming reference, part numbers, data set, write block size, the
   DME's bauds and its checksum self-check.
2. **Back up**: the program or data blocks of both processors. Data backups use the partial layout (slave first).
3. **Program**: a BMW `.0PA` / `.0DA` file, a backup, or a full read. Data checksums are corrected before writing;
   a program can only be changed from a full read, where both processors' program checksums are corrected.
4. **Full read** (experimental): both processors' whole flash, boot sector included.

The programming telegrams match BMW's flash SGBD byte for byte, and PROBE's checks reproduce the checksums of
BMW's files and of the published full reads. Programming has not yet been tested on a car: back up first, keep
the battery on a charger, and save the DS2 log after every run.
