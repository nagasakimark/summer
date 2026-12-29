import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['build.mjs'],{cwd:new URL('../',import.meta.url)})
