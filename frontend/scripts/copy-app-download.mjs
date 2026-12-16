import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const source = resolve('downloads/tendalista.apk');
const destination = resolve('dist/spa/downloads/tendalista.apk');

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);
