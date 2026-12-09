# Story to Tests

Story to Tests helps QA turn user stories into draft test cases. Paste a story and its acceptance criteria to see what you can test, which criteria have coverage, and what the team still needs to decide.

The project includes a 3D demo at **Purr-chase Market**. A red panda shopper brings groceries to a calico cashier. The sample checkout applies a 10% discount to a $50 cart. Other scenarios pause at the register so you can decide what should happen before writing the test.

## Try the checkout demo

1. Download or clone this repository and open `index.html` in your browser. No installation, server, or API key is required.
2. Open **Scenario shelf** and pick a ticket. Start with the valid discount, or jump straight to an expired code, a mistyped code, a cart below the minimum spend, a second discount, or excluded items.
3. When the scene pauses, pick a suggestion, write your own expected behavior, or leave the question open. **Replay with this answer** shows your decision at the register. You can revisit it in **Checkout review notes**.
4. Select **Send to QA review**, then **Copy as Markdown** to take the draft tests and open questions into a ticket or team discussion.

Use **Add scenario** to rehearse your own acceptance criteria in the checkout scene. **Given / When / Then** works well for separating setup, action, and expected result. You can also rotate and zoom the scene or explore the shop while you’re there.

## Use it for your own QA work

Paste any user story and its acceptance criteria into the **QA workbench**, then select **Review story**. You’ll get:

- **Gaps** with questions about missing or ambiguous requirements.
- **Draft tests** with setup, actions, expected results, and relevant failure or boundary cases.
- **Coverage** mapping each draft to an acceptance criterion.

The review uses rules in your browser. When it can’t identify an expected result, it flags the draft as **Needs clarification**. Stories, custom scenarios, and notes stay in the current page session. Copy the report to keep it.

## Edit and rebuild

- `checkout-scene.js` contains the Three.js shop and animations.
- `checkout-ui.js` and `checkout-variations.js` control playback and the built-in cases.
- `checkout.html` and `checkout.css` define the checkout interface.
- `workbench.html` contains the rule-based review and report.

Run `python3 build.py` from the repository root after editing, then reopen the generated `index.html`.

Three.js 0.160.1 is bundled under the MIT license. See [the Three.js license](vendor/THREE-LICENSE.txt).
