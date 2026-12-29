import {build} from 'esbuild'
import fs from 'node:fs'
const out=await build({entryPoints:['game.js'],bundle:true,minify:true,write:false,loader:{'.png':'dataurl'},legalComments:'inline'})
fs.writeFileSync('index.html',fs.readFileSync('page.html','utf8').replace('/*BUNDLE*/',()=>out.outputFiles[0].text.replaceAll('</script','<\\/script')))
