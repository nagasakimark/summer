# Willow Bay — The first of August
An original solo English learning adventure in a fictional Cornish village in 1997. The first day introduces greetings, feelings, colours and preferences. It contains no microphone input, tracking, account or classroom mode.

## Play
Download index.html and open it in a recent browser with WebGL 2 enabled. All game assets are embedded. Use landscape orientation on a tablet. Spoken lines depend on the British English voices available to your browser. The notebook menu includes a mute switch.

Tap an arrow or object label to approach it. Tap the scene to walk or bring faded labels back. H reveals paths. Use the arrow keys to walk, Space for a nearby action and Escape to open the notebook during exploration.

Explore the garden, meet Charlie on the quay and float a paper boat at the cove. The headland leads to sunset, tea and the diary. You can skip the optional discoveries. Reloading starts a fresh day.

## Build
Run npm ci and npm run build with modern Node.js. Edit game.js, model.js and page.html, then rebuild index.html. The three PNG sheets contain the original generated environment plates. Characters are procedural Three.js meshes. Navigation uses a projected ground plane and per-shot boundaries. Ambient audio uses Web Audio and dialogue uses the browser speech synthesis API.

This is one playable day. The wider August curriculum, persistent saves and additional characters are outside this prototype.

## Down by the water — revised map
Open [map/index.html](map/index.html) in a WebGL 2 browser. This independent, single-file map prototype replaces the earlier all-3D experiment. The root game is unchanged.

Follow the cottage lane up to the harbour. Tap scenery to approach, use arrows to move, and use Space for a nearby action. Press H for location labels or ? for help, sound and memories. Go right from the harbour to lower the crab line at the blue crate. Wait for the float to dip and pull. Return down the pier and walk towards the bottom of the quay for Shell Cove. Tap the water there to skim a stone. Return to the blue cottage door with a memory to write your diary. Reloading clears the session.

The four original painted backgrounds in map/shore.png are combined with real-time water, tide, wildlife, foreground rigging and animated 3D characters. No video frames are included. Rebuild with node build.mjs inside map after installing dependencies in the parent folder.
