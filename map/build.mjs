import fs from 'node:fs'
import {build} from 'esbuild'
const out=await build({entryPoints:['world.js'],loader:{'.png':'dataurl'},bundle:true,minify:true,write:false})
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>out.outputFiles[0].text))
