import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const packageDirectory = process.cwd();
const destination = mkdtempSync(join(tmpdir(), 'cts-ui-pack-'));

try {
  const output = execFileSync('npm', ['pack', '--json', '--pack-destination', destination], {
    cwd: packageDirectory,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [pack] = JSON.parse(output);
  const files = pack.files.map((file) => file.path);

  if (!files.includes('package.json') || !files.includes('src/index.ts')) {
    throw new Error('Packed UI tarball is missing package.json or src/index.ts.');
  }
  if (files.some((file) => file.includes('node_modules') || file.includes('/coverage/'))) {
    throw new Error('Packed UI tarball contains generated dependencies or coverage output.');
  }

  console.log(`Verified packed UI tarball: ${pack.filename}`);
  console.log(`Packed files: ${files.length}`);
} finally {
  rmSync(destination, { recursive: true, force: true });
}
