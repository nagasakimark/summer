import fs from 'node:fs'
import {build} from 'esbuild'
const src=fs.readFileSync('../model.js','utf8')
const rig="import * as T from 'three';export function rig(scene){"+src.slice(src.indexOf(' function group'),src.indexOf(' const kid='))+'return child(false)}'
const out=await build({entryPoints:['world.js'],bundle:true,minify:true,write:false,plugins:[{name:'rig',setup(b){b.onResolve({filter:/^rig$/},()=>({path:'rig',namespace:'character'}));b.onLoad({filter:/.*/,namespace:'character'},()=>({contents:rig,resolveDir:process.cwd()}))}}]})
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>out.outputFiles[0].text))
