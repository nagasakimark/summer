import fs from 'node:fs'
import {build} from 'esbuild'
process.chdir(import.meta.dirname)
const out=await build({absWorkingDir:import.meta.dirname,entryPoints:['interior.js'],loader:{'.png':'dataurl'},bundle:true,minify:true,write:false})
fs.writeFileSync('index.html',fs.readFileSync('frame.html','utf8').replace('/*SCENE*/',()=>out.outputFiles[0].text.replaceAll('</script','<\\/script')))
