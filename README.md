# Willow Bay — Regatta Day

A solo English adventure in a fictional Cornish village on 1 August 1997. Download index.html and open it in a recent WebGL 2 browser. The map/index.html link opens the same game. All the art, models and effects are embedded. Optional speech uses the voices available to the browser. No microphone is required.

## A summer walk

Tap to move and tap objects to approach them. The arrow keys move Mia, Space acts nearby, H shows places, and the question mark opens the notebook. At the cottage, on its grounds and in the 3D village scenes, hold W to walk forward or S to reverse. A and D turn Mia left and right. Walk towards a doorway, tap it, or choose its destination along the bottom. Places reveals the other actions. The notebook also offers Show places.

- In the attic play the cassette, look out of the window or choose Places and Landing. Tap the blue diary on the desk. Pick a memory and an English sentence. The book reopens to your latest entry. Try the window, the teddy or the flowered bed.
- Take Downstairs from the landing and choose Kitchen in the hall. Tap the checked table for breakfast. Lucy remembers your answer about jam when you visit her by the TV. Help Tom paint the boat in the shed, kick the ball or follow the drive to the lane. Use the question mark and Wait here to reach tea time. After tea sit with Lucy on the doorstep, wait for stars and cross the lawn to the swing. You can also reach the doorstep after tea. Take the lane to the harbour. Ring the bicycle bell, post a card or follow the lane to the harbour.
- Meet Charlie under the bunting. Choose your paper boat and tap the water behind it to make waves. Call home from the red phone box to order tea.
- Walk right to Seven Pots Pier and use crate seven. Wait for the float to dip before pulling.
- Head down from the harbour for Shell Cove. Collect shells, decorate the castle or skim a stone. Take the path by the beach huts to Gorse Point for sunset and tea.

This is one playable day. Activities are optional. The diary, selected discoveries and household settings save in this browser when local storage is available. Continue summer restores the saved home view and time. Away from the grounds it starts in the attic. To clear the diary, open a saved entry, choose Go to sleep and then Play again.

## Build

Run npm ci and npm run build at the repository root. The game logic lives in game.js and cottage.js. Walkable areas and object centres are in walk.js. The house shares geometry, lighting and texture sheets with the tour in study/interior.js and study/grounds.js. Build the separate tour with node study/build.mjs. The coast, village and diary use home.png, village.png and pictures.png. The build writes the same standalone game to the root and the map directory. Earlier artwork remains for comparison.


[Open the Willow Bay design atlas](atlas.html) for the playable walkthrough, cottage plans and proposed August routes.
