import { rmSync } from 'node:fs';
rmSync(new URL('./data/', import.meta.url), { recursive: true, force: true });
console.log('Local demo data reset. Start the server again to reseed.');
