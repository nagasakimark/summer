# Willow Bay — The first of August
An original solo English learning adventure in a fictional Cornish village in 1997. The first day introduces greetings, feelings, colours and preferences. It contains no microphone input, tracking, account or classroom mode.

## Play
Download index.html and open it in a recent browser with WebGL 2 enabled. All game assets are embedded. Use landscape orientation on a tablet. Spoken lines depend on the British English voices available to your browser. The notebook menu includes a mute switch.

Tap an arrow or object label to approach it. Tap the scene to walk or bring faded labels back. H reveals paths. Use the arrow keys to walk, Space for a nearby action and Escape to open the notebook during exploration.

Explore the garden, meet Charlie on the quay and float a paper boat at the cove. The headland leads to sunset, tea and the diary. You can skip the optional discoveries. Reloading starts a fresh day.

## Build
Run npm ci and npm run build with modern Node.js. Edit game.js, model.js and page.html, then rebuild index.html. The three PNG sheets contain the original generated environment plates. Characters are procedural Three.js meshes. Navigation uses a projected ground plane and per-shot boundaries. Ambient audio uses Web Audio and dialogue uses the browser speech synthesis API.

This is one playable day. The wider August curriculum, persistent saves and additional characters are outside this prototype.
