import fs from 'node:fs'
import {build} from 'esbuild'
const out=await build({entryPoints:['game.js'],loader:{'.png':'dataurl'},bundle:true,minify:true,write:false,legalComments:'inline'})
const html=fs.readFileSync('page.html','utf8').replace('/*GAME*/',()=>out.outputFiles[0].text.replaceAll('</script','<\\/script'))
for(const file of ['index.html','map/index.html'])fs.writeFileSync(file,html)
