'use strict';
/* Minimal streaming ZIP writer (no compression: the entries are JPEGs, which are already compressed).
   Writes each entry as it is added, then the central directory, so a large export is never held in memory
   at once. UTF-8 file names (general-purpose flag bit 11), no ZIP64: fine below 4 GB and 65,535 entries. */

const TABLE = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function dosTime(d) {
  const t = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const day = ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return [t & 0xffff, day & 0xffff];
}

function createZip(write) {
  const central = [];
  let offset = 0;
  const out = async buf => { offset += buf.length; await write(buf); };
  return {
    async add(name, data, date = new Date()) {
      const nameBuf = Buffer.from(name, 'utf8'), crc = crc32(data), [time, day] = dosTime(date);
      const h = Buffer.alloc(30);
      h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8);
      h.writeUInt16LE(time, 10); h.writeUInt16LE(day, 12); h.writeUInt32LE(crc, 14);
      h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nameBuf.length, 26); h.writeUInt16LE(0, 28);
      central.push({ nameBuf, crc, size: data.length, time, day, at: offset });
      await out(h); await out(nameBuf); await out(data);
    },
    async finish() {
      const start = offset;
      for (const e of central) {
        const c = Buffer.alloc(46);
        c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10);
        c.writeUInt16LE(e.time, 12); c.writeUInt16LE(e.day, 14); c.writeUInt32LE(e.crc, 16); c.writeUInt32LE(e.size, 20); c.writeUInt32LE(e.size, 24);
        c.writeUInt16LE(e.nameBuf.length, 28); c.writeUInt32LE(e.at, 42);
        await out(c); await out(e.nameBuf);
      }
      const end = Buffer.alloc(22);
      end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length, 8); end.writeUInt16LE(central.length, 10);
      end.writeUInt32LE(offset - start, 12); end.writeUInt32LE(start, 16);
      await out(end);
      return central.length;
    }
  };
}

module.exports = { createZip, crc32 };
