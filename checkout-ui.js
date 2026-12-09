(function setupCheckout() {
  const sample = [
    "A shopper with an eligible item in their cart",
    "The shopper applies the valid checkout code SAVE10",
    "The order total goes down by 10%"
  ];
  const cards = [
    { label: "Who is shopping?", hint: "Describe the shopper and anything already true when they arrive." },
    { label: "What do they do?", hint: "Describe the discount-code action you want to test." },
    { label: "What should happen?", hint: "Describe the result QA should be able to observe." }
  ];
  const stepInput = byId("step-input");
  const steps = [...document.querySelectorAll("[data-step]")];
  const question = byId("qa-card");
  const sceneQuestion = byId("scene-question");
  const answer = byId("qa-answer");
  const showAnswerButton = byId("play-answer");
  const saveAnswerButton = byId("save-answer");
  const playedAnswer = byId("played-answer");
  let shownOutcome = null;
  const scenarioError = byId("scenario-error");
  const caption = byId("scene-caption");
  const playButton = byId("play-scenario");
  const pauseButton = byId("pause-playback");
  const shelf = byId("scenario-tickets");
  const customDialog = byId("custom-scenario");
  const customScenarios = [];
  let selectedScenario = null;
  let paused = false;
  const ticketDescriptions = [
    "Watch SAVE10 lower the total.", "Try a coupon past its expiry date.",
    "Catch one missing letter in SAVE10.", "The cart is $10 short of the minimum.",
    "Try SAVE10 with another code applied.", "Check a cart with an item outside the offer."
  ];
  const ticketColors = [
    ["#deefd8", "#a8c69d"], ["#f9e5ca", "#dac090"], ["#e3edf5", "#b8cdde"],
    ["#f6edca", "#d8c993"], ["#eee6f6", "#cec1df"], ["#e8edd4", "#c1caa4"]
  ];
  const invite = byId("variation-invite");
  const progress = byId("variation-progress");
  const findings = new Map();
  const findingCards = new Map();
  let activeVariation = null;
  const calculation = byId("checkout-calculation");
  const checkoutStage = byId("checkout-scene").parentElement;
  const rate = 10;
  const subtotal = 5000;
  const deduction = Math.round(subtotal * rate / 100);
  const dollars = new Intl.NumberFormat("en-US", { style:"currency", currency:"USD" });
  const price = cents => dollars.format(cents / 100);
  const subtotalText = price(subtotal);
  const totalText = price(subtotal - deduction);
  const equation = subtotalText + " − " + price(deduction) + " = " + totalText;
  let playing = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let scenario = [...sample];
  let step = 0;
  let playId = 0;
  let walk = .14;
  let angle = 0;
  let tilt = 0;
  let zoom = 1;
  let spot = "";
  const sceneHost = byId("checkout-scene");
  const cameraPanel = byId("camera-panel");
  const cameraToggle = byId("orbit");
  const zoomSlider = byId("camera-zoom");
  const exploreToggle = byId("explore-shop");
  const shopSpots = byId("shop-spots");
  const spotButtons = new Map([...shopSpots.querySelectorAll("[data-stop]")]
    .map(button => [button.dataset.stop, button]));
  const placeInfo = {
    bakery:["The Loaf Spot", "Fresh baguettes are ready for the panda’s basket."],
    produce:["Pick of the Paws", "Orchard apples are $3.50 per kilo. The carrots are tucked behind the bread."],
    cashier:["Meet Cashmere", "Cashmere the calico checks the cart, reads the coupon, and shows the result on the register."]
  };
  let updateScene = () => {};

  try {
    updateScene = createCheckoutScene(THREE, sceneHost, (x, y) => {
      sceneQuestion.style.setProperty("--register-x", x.toFixed(1) + "%");
      sceneQuestion.style.setProperty("--register-y", y.toFixed(1) + "%");
    }, (name, x, y) => {
      const button = spotButtons.get(name);
      const active = spot === name;
      button.hidden = x < 7 || x > 93 || y < 18 || y > 80 || (spot && !active);
      button.style.setProperty("--spot-x", x.toFixed(1) + "%");
      button.style.setProperty("--spot-y", y.toFixed(1) + "%");
    });
  } catch (failure) {
    console.warn("Unable to initialize the checkout scene.", failure);
    byId("checkout-scene").hidden = true;
    byId("scene-fallback").hidden = false;
    for (const id of ["orbit", "explore-shop", "zoom-in", "zoom-out"]) byId(id).hidden = true;
  }

  function output(state, total, code, register = "ready", reach = 0) {
    byId("receipt-state").textContent = state;
    const receiptTotal = byId("receipt-total");
    receiptTotal.textContent = total || "—";
    receiptTotal.hidden = register === "resolved" && !total;
    byId("receipt-code").textContent = code;
    updateScene({ register, total, reach });
  }
  function position(next) {
    walk = Math.max(0, Math.min(1, next));
    updateScene({ walk });
    byId("walk-back").disabled = playing || walk <= 0;
    byId("walk-forward").disabled = playing || walk >= 1;
  }
  function error(message = "") {
    scenarioError.hidden = !message;
    scenarioError.textContent = message;
  }
  function defaultCheckout() {
    return scenario.slice(1).every((value, index) => value.trim() === sample[index + 1]);
  }
  function showStage(nextStep, focus = false) {
    step = nextStep;
    error();
    for (const [index, button] of steps.entries()) {
      if (index === step) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
    byId("step-card").hidden = step === 3;
    byId("play-card").hidden = step !== 3;
    if (step < 3) {
      byId("step-label").textContent = cards[step].label;
      byId("step-hint").textContent = cards[step].hint;
      stepInput.value = scenario[step];
      byId("previous-step").hidden = step === 0;
      byId("next-step").textContent = step === 2 ? "Play scenario" : "Next";
      if (focus) stepInput.focus();
    } else {
      byId("play-status").textContent = "Ready to rehearse your checkout scenario.";
      if (focus) byId("play-scenario").focus();
    }
  }
  function resetPlay() {
    playId++;
    playing = false;
    selectedScenario = null;
    setPause(false);
    pauseButton.hidden = true;
    syncTickets();
    calculation.hidden = true;
    caption.hidden = true;
    updateScene({ phase:"ready", coupon:defaultCheckout() ? "valid" : "custom", walk:.14, restart:true });
    question.hidden = true;
    sceneQuestion.hidden = true;
    activeVariation = null;
    progress.hidden = true;
    showInvite(false);
    answer.value = "";
    byId("qa-feedback").textContent = "";
    playButton.disabled = false;

    position(.14);
    output("OPEN REGISTER", defaultCheckout() ? price(0) : "", "Waiting for groceries");
  }
  function firstMissing() {
    return scenario.findIndex(value => !value.trim());
  }
  function nextStep() {
    if (!scenario[step].trim()) {
      error("Complete this card to continue.");
      stepInput.focus();
      return;
    }
    if (step === 2 && firstMissing() >= 0) {
      showStage(firstMissing(), true);
      error("Complete all three cards to play.");
      return;
    }
    const playNow = step === 2;
    showStage(step + 1, true);
    if (playNow) play();
  }

  stepInput.addEventListener("input", () => {
    if (scenario[step] !== stepInput.value) {
      scenario[step] = stepInput.value;
      resetPlay();
      error();
    }
  });
  for (const [index, button] of steps.entries()) {
    button.addEventListener("click", () => {
      resetPlay();
      showStage(index, true);
    });
  }
  byId("next-step").addEventListener("click", nextStep);
  byId("previous-step").addEventListener("click", () => showStage(step - 1, true));
  byId("reset-checkout").addEventListener("click", () => {
    scenario = [...sample];
    resetView();
    resetPlay();
    showStage(0, true);
  });
  byId("walk-back").addEventListener("click", () => position(walk - .21));
  byId("walk-forward").addEventListener("click", () => position(walk + .21));
  function setCameraPanel(open) {
    cameraPanel.hidden = !open;
    cameraToggle.setAttribute("aria-expanded", String(open));
  }

  function setSpot(name) {
    spot = name;
    const detail = byId("shop-detail");
    detail.hidden = !name;
    if (name) {
      const [title, text] = placeInfo[name];
      byId("shop-detail-title").textContent = title;
      byId("shop-detail-text").textContent = text;
    }
    for (const [key, button] of spotButtons) button.setAttribute("aria-pressed", String(key === name));
    updateScene({ focus:name });
  }

  function setExplore(open) {
    shopSpots.hidden = !open;
    exploreToggle.setAttribute("aria-expanded", String(open));
    exploreToggle.textContent = open ? "Finish exploring" : "Explore shop";
    updateScene({ explore:open });
    if (open) setCameraPanel(false);
    else setSpot("");
  }

  function adjustCamera(nextAngle = angle, nextTilt = tilt, nextZoom = zoom) {
    angle = Math.min(.65, Math.max(-.91, nextAngle));
    tilt = Math.min(2.25, Math.max(-1.5, nextTilt));
    zoom = Math.min(1.65, Math.max(.75, nextZoom));
    updateScene({ camera:angle, tilt, zoom });
    zoomSlider.value = Math.round(zoom * 20) * 5;
    byId("camera-zoom-value").textContent = Math.round(zoom * 100) + "%";
    byId("zoom-in").disabled = zoom >= 1.65;
    byId("zoom-out").disabled = zoom <= .75;
    byId("rotate-left").disabled = angle <= -.91;
    byId("rotate-right").disabled = angle >= .65;
  }

  function resetView() {
    setSpot("");
    adjustCamera(0, 0, 1);
  }

  cameraToggle.addEventListener("click", () => setCameraPanel(cameraPanel.hidden));
  byId("rotate-left").addEventListener("click", () => adjustCamera(angle - .24));
  byId("rotate-right").addEventListener("click", () => adjustCamera(angle + .24));
  byId("zoom-out").addEventListener("click", () => adjustCamera(angle, tilt, zoom - .15));
  byId("zoom-in").addEventListener("click", () => adjustCamera(angle, tilt, zoom + .15));
  zoomSlider.addEventListener("input", () => adjustCamera(angle, tilt, Number(zoomSlider.value) / 100));
  byId("reset-camera").addEventListener("click", resetView);
  exploreToggle.addEventListener("click", () => setExplore(shopSpots.hidden));
  byId("close-shop-detail").addEventListener("click", () => {
    const previous = spotButtons.get(spot);
    setSpot("");
    if (previous?.hidden) exploreToggle.focus({ preventScroll:true });
    else previous?.focus({ preventScroll:true });
  });
  for (const [name, button] of spotButtons) {
    button.addEventListener("click", () => setSpot(spot === name ? "" : name));
  }

  const pointers = new Map();
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  sceneHost.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointers.set(event.pointerId, { x:event.clientX, y:event.clientY });
    sceneHost.setPointerCapture(event.pointerId);
    sceneHost.dataset.dragging = "true";
  });
  sceneHost.addEventListener("pointermove", event => {
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const after = { x:event.clientX, y:event.clientY };
    pointers.set(event.pointerId, after);
    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== event.pointerId)[1];
      adjustCamera(angle, tilt, zoom * distance(after, other) / Math.max(8, distance(before, other)));
    } else if (pointers.size === 1) {
      adjustCamera(angle - (after.x - before.x) * .008, tilt + (after.y - before.y) * .015);
    }
  });
  function releasePointer(event) {
    pointers.delete(event.pointerId);
    if (!pointers.size) delete sceneHost.dataset.dragging;
  }
  sceneHost.addEventListener("pointerup", releasePointer);
  sceneHost.addEventListener("pointercancel", releasePointer);
  sceneHost.addEventListener("lostpointercapture", releasePointer);
  sceneHost.addEventListener("wheel", event => {
    if (cameraPanel.hidden && !event.ctrlKey) return;
    event.preventDefault();
    adjustCamera(angle, tilt, zoom * Math.exp(-event.deltaY * .002));
  }, { passive:false });
  sceneHost.addEventListener("keydown", event => {
    const controls = {
      ArrowLeft:() => adjustCamera(angle - .16),
      ArrowRight:() => adjustCamera(angle + .16),
      ArrowUp:() => adjustCamera(angle, tilt + .28),
      ArrowDown:() => adjustCamera(angle, tilt - .28),
      "+":() => adjustCamera(angle, tilt, zoom + .15),
      "=":() => adjustCamera(angle, tilt, zoom + .15),
      "-":() => adjustCamera(angle, tilt, zoom - .15),
      "0":resetView
    };
    if (!Object.hasOwn(controls, event.key)) return;
    event.preventDefault();
    controls[event.key]();
  });

  function setPause(value) {
    paused = value;
    pauseButton.textContent = paused ? "Resume playback" : "Pause playback";
    updateScene({ paused });
  }
  pauseButton.addEventListener("click", () => {
    if (playing) setPause(!paused);
  });
  async function wait(duration) {
    const id = playId;
    let remaining = reduced ? Math.min(1050, duration) : duration;
    let previous = performance.now();
    while (remaining > 0 && id === playId) {
      await new Promise(resolve => setTimeout(resolve, Math.min(75, remaining)));
      const now = performance.now();
      if (!paused) remaining -= now - previous;
      previous = now;
    }
  }
  function stageMessage(message) {
    byId("play-status").textContent = message;
    caption.textContent = message;
    caption.hidden = false;
  }
  function beginCalculation() {
    byId("calculation-subtotal").textContent = subtotalText;
    byId("calculation-label").textContent = "SAVE10 (" + rate + "% × " + subtotalText + ")";
    byId("calculation-discount").textContent = "−" + price(deduction);
    byId("calculation-total").textContent = "Calculating…";
    calculation.hidden = false;
  }

  function nextVariation(after = null) {
    const index = checkoutVariations.indexOf(after) + 1;
    const order = [...checkoutVariations.slice(index), ...checkoutVariations.slice(0, index)];
    return order.find(variation => variation !== after && !findings.has(variation)) || null;
  }

  function syncTickets() {
    const entries = [null, ...checkoutVariations, ...customScenarios];
    shelf.replaceChildren();
    for (const [index, entry] of entries.entries()) {
      const ticket = element("button", null, "ticket");
      ticket.type = "button";
      ticket.disabled = playing;
      const title = entry?.title || (defaultCheckout() ? "Valid discount" : "Your checkout story");
      ticket.setAttribute("aria-label", "Play scenario #" + (index + 1) + ": " + title);
      ticket.setAttribute("aria-current", String(selectedScenario !== null && selectedScenario === index));
      const colors = ticketColors[index % ticketColors.length];
      ticket.style.setProperty("--ticket", colors[0]);
      ticket.style.setProperty("--ticket-line", colors[1]);
      const icon = element("span", "▶", "ticket-play");
      icon.setAttribute("aria-hidden", "true");
      const description = index === 0 && !defaultCheckout() ? "Play the story from the three cards above." :
        ticketDescriptions[index] || entry.criteria[0].replace(/\s+/g, " ").slice(0, 100);
      ticket.append(element("span", "#" + (index + 1), "ticket-mark"), icon,
        element("strong", title), element("small", description));
      const finding = findings.get(entry);
      if (finding) ticket.append(element("span", finding.status === "open" ? "Open question" : "Answered", "ticket-status"));
      else if (entry?.custom) ticket.append(element("span", "Custom scenario", "ticket-status"));
      ticket.addEventListener("click", () => {
        if (entry?.custom) {
          showStage(3);
          playCustom(entry);
          return;
        }
        const missing = firstMissing();
        if (!entry && missing !== -1) {
          showStage(missing, true);
          error("Complete all three cards before playing checkout.");
          byId("checkout").scrollIntoView({ block:"start" });
          return;
        }
        showStage(3);
        play(entry);
      });
      shelf.append(ticket);
    }
    const add = element("button", null, "ticket add-ticket");
    add.type = "button";
    add.disabled = playing;
    const addIcon = element("span", "+", "ticket-play");
    addIcon.setAttribute("aria-hidden", "true");
    add.append(element("span", "CUSTOM", "ticket-mark"), addIcon, element("strong", "Add a scenario"),
      element("small", "Turn your acceptance criteria into a checkout rehearsal."));
    add.addEventListener("click", openCustom);
    shelf.append(add);
    byId("add-scenario-top").disabled = playing;
    for (const button of document.querySelectorAll("[data-play-finding]")) button.disabled = playing;
  }

  function openCustom() {
    byId("custom-error").hidden = true;
    customDialog.showModal();
    byId("custom-name").focus();
  }
  byId("add-scenario-top").addEventListener("click", openCustom);
  byId("close-custom").addEventListener("click", () => customDialog.close());
  byId("use-custom-example").addEventListener("click", () => {
    byId("custom-name").value = "Remove a coupon";
    byId("custom-criteria").value = "Given a shopper has a discount applied\nWhen the cashier removes the coupon\nThen the total returns to the original amount";
    byId("custom-criteria").focus();
  });
  byId("custom-scenario-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = byId("custom-name").value.trim();
    const criteria = parseCriteria(byId("custom-criteria").value);
    if (!name || !criteria.length) {
      byId("custom-error").hidden = false;
      byId("custom-error").textContent = "Enter a name and at least one acceptance criterion.";
      return;
    }
    const entry = { title:name, criteria, custom:true };
    customScenarios.push(entry);
    customDialog.close();
    event.currentTarget.reset();
    showStage(3);
    playCustom(entry);
  });

  async function playCustom(entry) {
    const id = ++playId;
    const index = checkoutVariations.length + customScenarios.indexOf(entry) + 1;
    selectedScenario = index;
    playing = true;
    setExplore(false);
    setCameraPanel(false);
    activeVariation = null;
    setPause(false);
    syncTickets();
    pauseButton.hidden = false;
    question.hidden = true;
    sceneQuestion.hidden = true;
    calculation.hidden = true;
    playButton.disabled = true;
    showInvite(false);
    progress.hidden = false;
    updateScene({ phase:"approach", coupon:"custom", walk:.14, restart:true });
    position(1);
    checkoutStage.scrollIntoView({ block:"start", behavior:reduced ? "instant" : "smooth" });
    pauseButton.focus({ preventScroll:true });
    for (const [index, text] of entry.criteria.entries()) {
      const check = criterionCase({ text });
      const specified = check.expected !== clarification;
      const structured = /^given\b|^scenario(?: outline)?:/i.test(text);
      const action = structured ? check.action : specified ? "Review the stated requirement at the register." : text;
      progress.textContent = "Scenario #" + (selectedScenario + 1) + " · " + entry.title + " · Criterion " + (index + 1) + " of " + entry.criteria.length;
      const beats = [
        { label:"Given", text:structured && !check.setup.startsWith("Prepare the user") ? check.setup : "The shopper is at the checkout.", phase:index === 0 ? "approach" : "handoff" },
        { label:"When", text:action, phase:/\b(coupon|discount|voucher|promo code)\b/i.test(action) ? "offer" : /\b(scan|items?|grocer\w*|cart)\b/i.test(action) ? "scan" : "handoff" },
        { label:specified ? "Then" : "QA question", text:specified ? check.expected : "What observable result should QA expect?", phase:specified ? "done" : "expired" }
      ];
      for (const beat of beats) {
        stageMessage(beat.label + " · " + beat.text);
        updateScene({ phase:beat.phase });
        output(beat.label.toUpperCase(), "", entry.title, beat.phase === "expired" ? "expired" : "ready");
        await wait(Math.min(6200, Math.max(2300, beat.text.split(/\s+/).length * 260)));
        if (id !== playId) return;
      }
    }
    playing = false;
    pauseButton.hidden = true;
    playButton.disabled = false;
    playButton.textContent = "Replay scenario";
    position(1);
    syncTickets();
    stageMessage(entry.title + " · Rehearsal complete");
    output("REHEARSAL COMPLETE", "", "See the criteria in QA review");
    showInvite(true, entry);
    byId("variation-title").focus({ preventScroll:true });
    invite.scrollIntoView({ block:"nearest", behavior:reduced ? "instant" : "smooth" });
  }

  function hidePlayedAnswer() {
    shownOutcome = null;
    playedAnswer.hidden = true;
    byId("scene-outcome").hidden = true;
    playButton.textContent = "Play scenario";
  }

  function showInvite(visible, custom = null) {
    if (!visible) hidePlayedAnswer();
    invite.hidden = !visible;
    byId("send-scenario").hidden = visible;
    if (!visible) return;

    const next = nextVariation();
    const finished = !next;
    const total = checkoutVariations.length;
    byId("variation-kicker").textContent = custom ? "CUSTOM SCENARIO COMPLETE" : finished ? "CHECKOUT REVIEW COMPLETE" : "CHECKOUT COMPLETE";
    byId("variation-title").textContent = custom ? custom.title + " played" : finished ? "All " + total + " variations reviewed" :
      findings.size ? "Ready for the next scenario?" : "Try another scenario?";
    byId("variation-description").textContent = custom ? "Review the criteria and draft tests, or choose another ticket." : finished
      ? "Your questions and answers are in the review cards below. Take them into the QA report when you’re ready."
      : findings.size
        ? "Up next: " + next.title + ". Your earlier notes are saved below."
        : "Pick any of the five variation tickets or add your own acceptance criteria.";
    byId("review-run").className = finished ? "primary" : "text-button";
    byId("review-run").textContent = finished ? "Review checkout tests" : "Review this run";
  }

  async function play(variation = null, expected = "") {
    if (playing) return;
    const id = ++playId;
    const index = checkoutVariations.indexOf(variation);
    const sampleRun = !variation && defaultCheckout();
    const displayed = amount => sampleRun || variation ? amount : "";
    const cartTotal = variation ? price(variation.subtotal) : subtotalText;
    const couponLabel = variation ? variation.coupon : sampleRun ? "SAVE10 coupon" : "shopper’s coupon";
    playing = true;
    setExplore(false);
    setCameraPanel(false);
    selectedScenario = variation ? index + 1 : 0;
    setPause(false);
    pauseButton.hidden = false;
    syncTickets();
    activeVariation = null;
    question.hidden = true;
    sceneQuestion.hidden = true;
    calculation.hidden = true;
    showInvite(false);
    progress.hidden = false;
    progress.textContent = "Scenario #" + (selectedScenario + 1) + " · " + (variation?.title || (sampleRun ? "Valid discount" : "Your checkout story"));
    playButton.disabled = true;
    byId("qa-feedback").textContent = "";
    updateScene({ phase:"approach", coupon:variation?.art || (sampleRun ? "valid" : "custom"), walk:.14, restart:true });
    position(1);
    checkoutStage.scrollIntoView({ block:"start", behavior:reduced ? "instant" : "smooth" });
    pauseButton.focus({ preventScroll:true });

    const sequence = [
      { phase:"approach", message:"The panda walks up to the cat’s checkout with groceries.", state:"OPEN REGISTER",
        total:displayed(price(0)), note:"Waiting for groceries", register:"ready", duration:2200 },
      { phase:"handoff", message:"The panda hands the cat the groceries.", state:"GROCERIES ON COUNTER",
        total:displayed(price(0)), note:"Ready to scan", register:"ready", duration:1750 },
      { phase:"scan", message:"The cat scans the items and checks the subtotal.", state:"SCANNING ITEMS",
        total:displayed(price(0)), note:"Reading item prices", register:"scanning", duration:1800 },
      { phase:"offer", message:variation?.context || "The panda hands the cat the " + couponLabel + ".",
        state:"SUBTOTAL", total:displayed(cartTotal), note:"Groceries scanned", register:"subtotal", duration:1850 },
      { phase:"read", message:variation ? variation.action[0].toUpperCase() + variation.action.slice(1) + "." :
          sampleRun ? "The cat enters the coupon at the register." : scenario[1],
        state:"CHECKING COUPON", total:displayed(cartTotal), note:couponLabel, register:"typing", reach:1, duration:1550 }
    ];
    for (const moment of sequence) {
      stageMessage(moment.message);
      updateScene({ phase:moment.phase });
      output(moment.state, moment.total, moment.note, moment.register, moment.reach || 0);
      await wait(moment.duration);
      if (id !== playId) return;
    }
    if (sampleRun) {
      beginCalculation();
      stageMessage("SAVE10 takes " + price(deduction) + " off the " + subtotalText + " subtotal.");
      updateScene({ phase:"math" });
      output("DISCOUNT FOUND", subtotalText, rate + "% × " + subtotalText + " = " + price(deduction), "calculating");
      await wait(1500);
      if (id !== playId) return;
      byId("calculation-total").textContent = equation;
    }
    playing = false;
    pauseButton.hidden = true;
    position(1);
    syncTickets();
    if (variation && expected) {
      showPlayedAnswer(variation, expected);
    } else if (variation) {
      showQuestion(variation, index);
    } else {
      playButton.disabled = false;
      playButton.textContent = "Replay scenario";
      updateScene({ phase:"done" });
      output("EXPECTED OUTCOME", displayed(totalText), sampleRun ? equation : "See your expected result", "valid");
      stageMessage(sampleRun ? "The cat applies SAVE10 and prints the receipt." : scenario[2]);
      showInvite(true);
      byId("variation-title").focus({ preventScroll:true });
      if (invite.getBoundingClientRect().bottom > innerHeight) {
        invite.scrollIntoView({ block:"nearest", behavior:reduced ? "instant" : "smooth" });
      }
    }
  }
  playButton.addEventListener("click", () => {
    if (shownOutcome) {
      play(shownOutcome.variation, shownOutcome.expected);
      return;
    }
    if (activeVariation) {
      if (answer.value.trim()) resolveQuestion("answered", true);
      else play(activeVariation);
      return;
    }
    const entry = [null, ...checkoutVariations, ...customScenarios][selectedScenario ?? 0];
    if (entry?.custom) playCustom(entry);
    else play(entry);
  });

  function showPlayedAnswer(variation, expected) {
    shownOutcome = { variation, expected };
    updateScene({ phase:"resolved", expected });
    output("EXPECTED RESULT", "", "Your answer is on the register", "resolved");
    caption.hidden = true;
    byId("play-status").textContent = "The checkout shows your expected result.";
    byId("scene-outcome-text").textContent = expected;
    byId("scene-outcome").hidden = false;
    byId("played-answer-text").textContent = expected;
    byId("played-answer-next").textContent = nextVariation(variation) ? "Next scenario" : "Review checkout tests";
    playedAnswer.hidden = false;
    playButton.disabled = false;
    playButton.textContent = "Replay with this answer";
    byId("played-answer-title").focus({ preventScroll:true });
    if (playedAnswer.getBoundingClientRect().bottom > innerHeight) {
      playedAnswer.scrollIntoView({ block:"nearest", behavior:reduced ? "instant" : "smooth" });
    }
  }

  byId("played-answer-next").addEventListener("click", () => {
    if (!shownOutcome) return;
    const next = nextVariation(shownOutcome.variation);
    if (next) play(next);
    else sendReview();
  });
  byId("played-answer-edit").addEventListener("click", () => {
    if (!shownOutcome) return;
    const { variation } = shownOutcome;
    hidePlayedAnswer();
    showQuestion(variation, checkoutVariations.indexOf(variation));
  });

  function updateAnswerActions() {
    const blank = !answer.value.trim();
    showAnswerButton.disabled = blank;
    saveAnswerButton.disabled = blank;
    if (activeVariation) playButton.textContent = blank ? "Replay scenario" : "Replay with this answer";
  }

  function showQuestion(variation, index) {
    playButton.disabled = false;
    activeVariation = variation;
    updateScene({ phase:"expired" });
    output("QA PAUSE", "", "Awaiting expected behavior", "expired", .18);
    stageMessage("The register is waiting for a decision.");
    question.hidden = false;
    sceneQuestion.textContent = "QA question";
    sceneQuestion.hidden = !byId("scene-fallback").hidden;
    byId("qa-question-step").textContent = "SCENARIO #" + (index + 2) + " · QA QUESTION";
    byId("qa-question").textContent = variation.question;
    byId("qa-context").textContent = variation.context;
    answer.value = findings.get(variation)?.answer ?? "";
    mountOptions(byId("qa-suggestions"), variation, answer, byId("qa-feedback"), updateAnswerActions);
    updateAnswerActions();
    const last = !nextVariation(variation);
    saveAnswerButton.textContent = last ? "Save answer" : "Save & next scenario";
    byId("leave-open").textContent = last ? "Leave open" : "Leave open & continue";
    answer.focus({ preventScroll:true });
    if (question.getBoundingClientRect().bottom > innerHeight) {
      question.scrollIntoView({ block:"nearest", behavior:reduced ? "instant" : "smooth" });
    }
  }

  function updateSelectedOptions(container, value) {
    for (const option of container.querySelectorAll("button")) {
      option.setAttribute("aria-pressed", String(option.dataset.answer === value.trim()));
    }
  }

  function mountOptions(container, variation, field, feedback, update = () => {}) {
    container.replaceChildren();
    for (const [label, text] of variation.options) {
      const button = element("button");
      button.type = "button";
      button.dataset.answer = text;
      button.append(element("strong", label), element("span", text));
      button.addEventListener("click", () => {
        field.value = text;
        updateSelectedOptions(container, field.value);
        update();
        feedback.textContent = "Suggestion selected. You can edit it before saving.";
        field.focus();
      });
      container.append(button);
    }
    updateSelectedOptions(container, field.value);
  }

  answer.addEventListener("input", () => {
    updateAnswerActions();
    updateSelectedOptions(byId("qa-suggestions"), answer.value);
    byId("qa-feedback").textContent = "";
  });

  function createNoteCard(variation, finding) {
    const card = element("details", null, "note-card");
    card.name = "checkout-notes";
    const summary = element("summary");
    const status = element("span", null, "note-status");
    summary.append(element("span", variation.title, "note-title"), status,
      element("span", variation.question, "note-question"));
    const body = element("div", null, "note-body");
    const options = element("div", null, "question-suggestions");
    options.setAttribute("aria-label", "Suggested starting points");
    const field = element("textarea");
    field.id = "review-answer-" + checkoutVariations.indexOf(variation);
    field.rows = 2;
    field.maxLength = 1200;
    field.value = finding.answer;
    field.placeholder = "Choose a suggestion or write your own…";
    const label = element("label", "Expected behavior");
    label.htmlFor = field.id;
    const feedback = element("p", null, "note-feedback");
    feedback.setAttribute("role", "status");
    const actions = element("div", null, "note-actions");
    const save = element("button", "Save answer", "primary");
    const show = element("button", "Replay with this answer", "secondary");
    show.dataset.playFinding = "true";
    const reopen = element("button", "Reopen question", "text-button");
    save.type = show.type = reopen.type = "button";
    actions.append(save, show, reopen);
    body.append(options, label, field, actions, feedback);
    card.append(summary, body);
    mountOptions(options, variation, field, feedback);
    field.addEventListener("input", () => {
      updateSelectedOptions(options, field.value);
      feedback.textContent = "";
    });
    function saveFinding(preview = false) {
      if (!field.value.trim()) {
        feedback.textContent = "Choose an option or write an answer before saving.";
        field.focus();
        return;
      }
      findings.set(variation, { status:"answered", answer:field.value.trim() });
      renderFindings();
      feedback.textContent = "Answer saved.";
      refreshSentReview();
      if (preview) {
        showStage(3);
        play(variation, field.value.trim());
      }
    }
    save.addEventListener("click", () => saveFinding());
    show.addEventListener("click", () => saveFinding(true));
    reopen.addEventListener("click", () => {
      findings.set(variation, { status:"open", answer:"" });
      field.value = "";
      updateSelectedOptions(options, field.value);
      renderFindings();
      feedback.textContent = "Question reopened.";
      refreshSentReview();
      field.focus();
    });
    return { card, status, reopen, field, options };
  }

  function renderFindings() {
    const cards = byId("scenario-note-cards");
    for (const [variation, finding] of findings) {
      if (!findingCards.has(variation)) {
        const built = createNoteCard(variation, finding);
        findingCards.set(variation, built);
        cards.append(built.card);
      }
      const { status, reopen } = findingCards.get(variation);
      const answered = finding.status === "answered";
      status.classList.toggle("answered", answered);
      status.textContent = answered ? "Answered" : "Open";
      reopen.hidden = !answered;
    }
    byId("scenario-notes").hidden = !findings.size;
    byId("notes-nav").hidden = !findings.size;
    byId("nav-note-count").textContent = findings.size;
    syncTickets();
    const open = [...findings.values()].filter(finding => finding.status === "open").length;
    byId("notes-count").textContent = findings.size + "/" + checkoutVariations.length + " reviewed · " + open + " open";
  }

  function refreshSentReview() {
    if (report?.checkoutNotes && !byId("copy").disabled) sendReview(false);
  }

  function resolveQuestion(status, preview = false) {
    if (!activeVariation) return;
    const value = answer.value.trim();
    if (status === "answered" && !value) {
      byId("qa-feedback").textContent = "Enter an expected result or leave the question open.";
      answer.focus();
      return;
    }
    const variation = activeVariation;
    findings.set(variation, { status, answer:status === "answered" ? value : "" });
    activeVariation = null;
    renderFindings();
    const savedCard = findingCards.get(variation);
    savedCard.field.value = findings.get(variation).answer;
    updateSelectedOptions(savedCard.options, savedCard.field.value);
    refreshSentReview();
    if (preview) {
      byId("notes-announcement").textContent = variation.title + " answer saved. Playing the expected result.";
      play(variation, value);
      return;
    }
    const next = nextVariation(variation);
    byId("notes-announcement").textContent = variation.title +
      (status === "answered" ? " answer saved. " : " added to the open questions. ") +
      (next ? "Playing " + next.title + "." : "All checkout variations have been reviewed.");
    if (next) {
      play(next);
      return;
    }
    question.hidden = true;
    sceneQuestion.hidden = true;
    caption.hidden = true;
    playButton.disabled = false;
    output("REVIEW COMPLETE", "", "See checkout review notes", "ready");
    byId("play-status").textContent = "All five checkout variations are in your review notes.";
    showInvite(true);
    byId("variation-title").focus({ preventScroll:true });
  }
  sceneQuestion.addEventListener("click", () => answer.focus());
  showAnswerButton.addEventListener("click", () => resolveQuestion("answered", true));
  saveAnswerButton.addEventListener("click", () => resolveQuestion("answered"));
  byId("leave-open").addEventListener("click", () => resolveQuestion("open"));

  function sendReview(scroll = true) {
    const missing = firstMissing();
    if (missing >= 0 && !findings.size && !customScenarios.length) {
      showStage(missing, true);
      error("Complete all three cards before sending the scenario.");
      return;
    }
    const oneLine = value => value.trim().replace(/\s*\n\s*/g, " ");
    const [setup, action, outcome] = scenario.map(oneLine);
    const known = "Given " + setup + "\nWhen " + action + "\nThen " + outcome;
    const reviewed = [...findings];
    const criteria = reviewed.map(([variation, finding]) =>
      "Given " + variation.setup + "\nWhen " + variation.action +
      (finding.answer ? "\nThen " + oneLine(finding.answer) : ""));
    storyInput.value = "Checkout scenario" + (missing === -1 ? "\n" + setup + ". " + action + "." : "");
    criteriaInput.value = [missing === -1 ? known : null, ...criteria, ...customScenarios.flatMap(entry => entry.criteria)]
      .filter(Boolean).join("\n\n");
    const next = reviewStory(storyInput.value, criteriaInput.value);
    next.checkoutNotes = reviewed.map(([variation, finding], index) => {
      const criterion = next.criteria.find(item => item.text === criteria[index]);
      const test = next.tests.find(item => item.criterion === criterion?.id);
      if (test) {
        test.title = variation.title;
        test.kind = variation.kind;
      }
      if (finding.status === "open" && criterion) {
        const gap = next.gaps.find(item => item.refs.includes(criterion.id) && item.title.startsWith("Expected outcome"));
        if (gap) {
          gap.title = variation.title;
          gap.prompt = variation.question;
        }
      }
      return { title:variation.title, question:variation.question, suggestions:variation.options.map(([, text]) => text),
        ...finding };
    });
    for (const entry of customScenarios) {
      for (const [index, criterionText] of entry.criteria.entries()) {
        const criterion = next.criteria.find(item => item.text === criterionText);
        const test = next.tests.find(item => item.criterion === criterion?.id);
        if (test) test.title = entry.title + (entry.criteria.length > 1 ? " · Criterion " + (index + 1) : "");
      }
    }
    byId("form-error").hidden = true;
    setReport(next, true);
    if (scroll) {
      storyInput.focus({ preventScroll:true });
      byId("qa-workbench").scrollIntoView({ behavior:reduced ? "instant" : "smooth" });
    }
  }

  byId("send-scenario").addEventListener("click", () => sendReview());
  byId("review-run").addEventListener("click", () => sendReview());

  showStage(0);
  resetPlay();
})();
