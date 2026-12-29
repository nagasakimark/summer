# Willow Bay — The first of August
An original solo English learning adventure in a fictional Cornish village in 1997. The first day introduces greetings, feelings, colours and preferences. It contains no microphone input, tracking, account or classroom mode.

## Play
Download index.html and open it in a recent browser with WebGL 2 enabled. All game assets are embedded. Use landscape orientation on a tablet. Spoken lines depend on the British English voices available to your browser. The notebook menu includes a mute switch.

Tap an arrow or object label to approach it. Tap the scene to walk or bring faded labels back. H reveals paths. Use the arrow keys to walk, Space for a nearby action and Escape to open the notebook during exploration.

Explore the garden, meet Charlie on the quay and float a paper boat at the cove. The headland leads to sunset, tea and the diary. You can skip the optional discoveries. Reloading starts a fresh day.

## Build
Run npm ci and npm run build with modern Node.js. Edit game.js, model.js and page.html, then rebuild index.html. The three PNG sheets contain the original generated environment plates. Characters are procedural Three.js meshes. Navigation uses a projected ground plane and per-shot boundaries. Ambient audio uses Web Audio and dialogue uses the browser speech synthesis API.

This is one playable day. The wider August curriculum, persistent saves and additional characters are outside this prototype.

## 3D map experiment
Open [map/index.html](map/index.html) locally to try the independent Three.js map study. Drag the scene to turn, zoom with the wheel or buttons, and choose Walk to follow Mia. Use the arrows or tap along the waterfront. Tap the screen after hiding controls to restore them. Walk mode limits rotation to keep the camera out of the houses. The village behind the waterfront is scenery. This study does not run the day-one story.

Rebuild from the map folder using node build.mjs after installing the parent package dependencies.

