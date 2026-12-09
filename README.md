# Story to Tests

An interactive QA workbench. Rehearse a discount-code story at Purr-chase Market, a miniature Three.js grocery store, then turn the story and unanswered questions into draft tests.

## Open the app

Open `index.html` in a modern browser. The app includes Three.js and has no network, installation, account, or API key requirements. If WebGL is unavailable, the scenario controls, QA review, and Markdown export still work.

1. Open **Scenario shelf** to play any numbered ticket. Edit the Shopper, Action, and Outcome cards if you want to change the main story.
2. Select **Add scenario**, give it a name, and paste acceptance criteria. **Add & play** adds a replayable ticket and plays each criterion’s setup, action, and result in the checkout scene. Given / When / Then works best.
3. Use **Pause playback** to read a step. Each built-in variation stops at a QA question. **Replay scenario** lets you watch the setup again. Pick a suggestion or write your own expected behavior. **Replay with this answer** appears when you enter an answer. It saves your answer and replays the checkout with the expected result on the register. **Save & next scenario** saves it and moves on immediately. You can also leave the question open.
4. Revisit any question in **Checkout review notes**. Choose an option, edit an answer, or reopen the question there.
5. Select **Send to QA review** and then **Copy as Markdown**. Sending replaces the workbench text with the checkout story, custom criteria, and decisions so far.

The 3D scene uses the same grocery checkout for every rehearsal. Custom criteria drive what appears at each step, with motion cues for common checkout actions. Custom tickets and notes stay open for the current page session. To review other flows, paste a story and acceptance criteria into the QA workbench. The review uses local rules and leaves unspecified results marked **Needs clarification**. Story text stays in the current page unless you copy it to the clipboard.

## Explore the shop

Drag the scene or open **Camera** to rotate the view. Use the zoom buttons, the slider, or a two-finger pinch to get closer. With the scene focused, use the arrow keys, **+** and **−**, or **0** to reset. **Explore shop** opens hotspots at the bakery, produce stand, and cashier.

## Add it to GitHub

Copy `index.html` into a folder such as `tools/story-to-tests/` in your repository. For a standalone GitHub Pages site, place it at the root of the branch or folder configured as the Pages source. The generated HTML is self-contained and requires no build at deploy time.

For future edits, keep the full source folder. Edit `checkout-scene.js` for the Three.js scene, `checkout-ui.js` for the walkthrough, `checkout.html` and `checkout.css` for the layout,  `checkout-variations.js` for the five variations, or `workbench.html` for the rule-based review. Run `python3 build.py` to refresh `index.html`.

Three.js r160.1 is bundled under the MIT license in `vendor/THREE-LICENSE.txt`. The scene, materials, and illustrations are generated in the browser.
