import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { currentProjects } from '../src/data/current';

/** The names of an MP4's top-level boxes, in file order. */
function boxes(file: Buffer): string[] {
  const names: string[] = [];
  let at = 0;
  while (at + 8 <= file.length) {
    const short = file.readUInt32BE(at);
    names.push(file.toString('latin1', at + 4, at + 8));
    const size = short === 1 ? Number(file.readBigUInt64BE(at + 8)) : short;
    if (size < 8) break;
    at += size;
  }
  return names;
}

// A fragmented file makes the browser request piece after piece before it can start,
// so over the internet the video sits on its poster. The index must come first, in one piece.
test('screen recordings can start playing straight away over the internet', () => {
  currentProjects.forEach(({ video }) => {
    const found = boxes(readFileSync(`public/${video}`));
    assert.ok(!found.includes('moof'), `${video} is fragmented`);
    assert.ok(found.indexOf('moov') >= 0 && found.indexOf('moov') < found.indexOf('mdat'), `${video} needs its index first`);
  });
});
