// Vor jedem Build: Grammatik-Engine testen. (Die Lerninhalte selbst prüft src/data/index.ts beim Build.)
import { spawnSync } from 'node:child_process';
const r = spawnSync(process.execPath, ['--test', 'tests/turkish.test.js'], { stdio: 'inherit' });
process.exit(r.status ?? 1);
