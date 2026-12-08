// Install the speech generator into a temporary Python environment; never modify system Python.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const explicit = process.argv.includes('--force');
if (!explicit && !process.env.VERCEL) process.exit(0);
const run = (cmd, args, timeout=180000) => spawnSync(cmd,args,{cwd:root,stdio:'inherit',timeout}).status === 0;
const python = ['python3','python','py'].find(cmd=>spawnSync(cmd,['--version'],{stdio:'ignore',timeout:5000}).status===0);
let ok = false, temp;
try {
 if (!python) throw new Error('Python tidak ditemukan.');
 if (run(python,['scripts/generate-arabic.py','--check'],10000)) {ok=true;}
 else {
   temp=mkdtempSync(join(tmpdir(),'kheewar-tts-'));
   if (!run(python,['-m','venv',temp],60000)) throw new Error('Gagal membuat virtual environment Python.');
   const exe=join(temp,process.platform==='win32'?'Scripts':'bin',process.platform==='win32'?'python.exe':'python');
   if (!run(exe,['-m','pip','install','--disable-pip-version-check','--retries','2','--timeout','20','edge-tts'],120000)) throw new Error('Gagal memasang edge-tts.');
   ok=run(exe,['scripts/generate-arabic.py'],240000) && run(exe,['scripts/generate-arabic.py','--check'],10000);
 }
} catch(e) { console.error(e.message); }
finally { if(temp) rmSync(temp,{recursive:true,force:true}); }
if (!ok) {
 console.warn('KHEEWAR: audio belum lengkap. Gunakan GitHub Actions atau npm run audio:generate, lalu deploy ulang.');
 if(explicit) process.exitCode=1;
}
