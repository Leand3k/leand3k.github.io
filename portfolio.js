const bankFlows = {
  stream: {
    title: "Transaction streaming for banking dashboards",
    summary: "I built a reactive change data capture pipeline that feeds a denormalized Oracle store for near real-time reporting.",
    metric: "11M+",
    caption: "transaction records covered by financial dashboards",
    steps: [
      ["Debezium", "Capture changes", "Captures committed changes in the source database as events."],
      ["Apache Kafka", "Stream events", "Carries those change events to the reactive processing service."],
      ["Quarkus + Mutiny", "Process changes", "Consumes Kafka events and updates the reporting model through a reactive pipeline."],
      ["Oracle", "Serve dashboards", "Stores the denormalized data queried by the financial dashboards."]
    ]
  },
  card: {
    title: "Digital debit card lifecycle",
    summary: "I built the microservice that handles digital debit card creation, provisioning, and state changes for the bank's mobile platform.",
    metric: "Digital debit",
    caption: "card creation and lifecycle management on mobile",
    steps: [
      ["Mobile app", "Request a card", "Starts a digital debit card request from the bank's mobile experience."],
      ["Quarkus", "Create the card", "The Java service on OpenShift handles the request and coordinates card creation."],
      ["Card services", "Provision the card", "The service coordinates provisioning with the bank's card systems."],
      ["Card lifecycle", "Manage state", "Subsequent requests manage changes to the card's state."]
    ]
  },
  ach: {
    title: "Interbank payments and reconciliation",
    summary: "I designed the batch orchestration and reconciliation for GCS payments and automated the ACH compliance file.",
    metric: "0.15%",
    caption: "fee covered by the automated ACH compliance file",
    steps: [
      ["ACH payment", "Prepare transfers", "Interbank payment records enter the batch flow."],
      ["Apache Camel", "Orchestrate batches", "Routes and groups payment records for processing through GCS."],
      ["GCS", "Process payments", "The interbank payments integration processes the transfers."],
      ["Reconciliation", "Create reporting output", "Reconciles the payment records and prepares the ACH fee compliance file."]
    ]
  }
};

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupFlowExplorer() {
  const controls = document.querySelector("#flow-controls");
  const panel = controls.closest(".flow");
  const run = document.querySelector("#run-flow");
  const runLabel = document.querySelector("#run-label");
  const nodes = [...panel.querySelectorAll(".flow-track li")];
  const title = document.querySelector("#flow-title");
  const summary = document.querySelector("#flow-summary");
  const metric = document.querySelector("#flow-metric");
  const caption = document.querySelector("#flow-caption");
  const detailTitle = document.querySelector("#detail-title");
  const detailText = document.querySelector("#detail-text");
  const status = document.querySelector("#flow-status");
  const stepDuration = 820;
  let flow = bankFlows.stream;
  let activeStep = 0;
  let timer;

  panel.style.setProperty("--step-duration", stepDuration + "ms");

  function selectStep(index, showProgress = false) {
    activeStep = index;
    nodes.forEach((node, position) => {
      node.querySelector("button").setAttribute("aria-pressed", String(position === index));
      node.classList.toggle("passed", showProgress && position < index);
      node.classList.toggle("sending", showProgress && position === index && index < nodes.length - 1);
    });
    detailTitle.textContent = flow.steps[index][0];
    detailText.textContent = flow.steps[index][2];
  }

  function stopReplay() {
    window.clearTimeout(timer);
    timer = undefined;
    panel.classList.remove("is-playing");
    runLabel.textContent = "Replay flow";
  }

  function loadFlow(value) {
    stopReplay();
    flow = bankFlows[value];
    title.textContent = flow.title;
    summary.textContent = flow.summary;
    metric.textContent = flow.metric;
    caption.textContent = flow.caption;
    nodes.forEach((node, index) => {
      const [name, role] = flow.steps[index];
      node.querySelector("strong").textContent = name;
      node.querySelector(".stage-copy span").textContent = role;
    });
    selectStep(0);
    status.textContent = flow.title + " selected. Choose a stage to see its role.";
  }

  function advanceReplay() {
    const nextStep = activeStep + 1;
    selectStep(nextStep, true);
    if (nextStep === nodes.length - 1) {
      stopReplay();
      status.textContent = "Flow complete. " + detailText.textContent;
      return;
    }
    timer = window.setTimeout(advanceReplay, stepDuration);
  }

  nodes.forEach((node, index) => {
    const button = node.querySelector("button");
    button.disabled = false;
    button.addEventListener("click", () => {
      stopReplay();
      selectStep(index);
      status.textContent = detailTitle.textContent + ". " + detailText.textContent;
    });
  });

  controls.querySelector(".flow-switch").addEventListener("change", (event) => {
    loadFlow(event.target.value);
  });

  run.addEventListener("click", () => {
    if (timer !== undefined) {
      stopReplay();
      selectStep(activeStep, true);
      status.textContent = "Replay stopped at " + detailTitle.textContent + ".";
      return;
    }
    if (motionPreference.matches) {
      selectStep(nodes.length - 1, true);
      status.textContent = "Flow complete. " + detailText.textContent;
      return;
    }
    panel.classList.add("is-playing");
    runLabel.textContent = "Stop replay";
    status.textContent = "Replaying " + flow.title + ".";
    selectStep(0, true);
    timer = window.setTimeout(advanceReplay, stepDuration);
  });

  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches && timer !== undefined) {
      stopReplay();
      selectStep(nodes.length - 1, true);
      status.textContent = "Flow complete. " + detailText.textContent;
    }
  });

  const selected = controls.querySelector("input:checked");
  if (selected.value !== "stream") loadFlow(selected.value);
  controls.hidden = false;
}

function setupNetwork() {
  const canvas = document.querySelector("#network");
  const context = canvas.getContext("2d");
  if (!context) return;

  const tracks = [
    [[31, 96], [194, 96], [292, 194], [404, 194], [464, 254], [514, 254], [572, 196], [688, 196], [745, 139], [786, 139]],
    [[94, 138], [182, 138], [270, 226], [402, 226], [432, 256], [480, 256]],
    [[30, 237], [112, 237], [160, 189], [213, 189], [314, 290], [479, 290], [535, 234], [540, 234], [600, 174], [632, 174], [707, 99], [781, 99]],
    [[54, 345], [166, 345], [243, 268], [292, 268], [348, 324], [452, 324], [514, 262], [629, 262], [668, 223], [764, 223]],
    [[125, 422], [218, 422], [257, 383], [337, 383], [397, 323], [518, 323], [559, 282], [667, 282], [711, 326], [778, 326]],
    [[232, 450], [294, 450], [367, 377], [444, 377], [504, 317], [585, 317], [652, 384], [760, 384]],
    [[260, 76], [325, 76], [411, 162], [481, 162], [530, 211], [641, 211], [678, 174], [747, 174]],
    [[383, 68], [470, 68], [543, 141], [596, 141], [645, 92], [645, 62]],
    [[344, 447], [414, 447], [471, 390], [514, 390], [564, 340], [610, 340], [685, 415], [737, 415]]
  ];

  const routes = tracks.map((points) => {
    const segments = points.slice(1).map(([endX, endY], index) => {
      const [x, y] = points[index];
      return { x, y, dx: endX - x, dy: endY - y, length: Math.hypot(endX - x, endY - y) };
    });
    return { points, segments, length: segments.reduce((total, segment) => total + segment.length, 0) };
  });
  const coreX = 524;
  const coreY = 277;
  let width, height, pixels;
  const animationDuration = 4600;
  let startedAt;
  let elapsed = 0;
  let frame;
  let visible = true;

  function draw(time = 0) {
    const scale = Math.min(width / 760, height / 490);
    context.setTransform(pixels, 0, 0, pixels, 0, 0);
    context.clearRect(0, 0, width, height);
    context.translate((width - 790 * scale) / 2, (height - 490 * scale) / 2);
    context.scale(scale, scale);

    context.fillStyle = "#cfdaff4a";
    for (let x = 66; x < 780; x += 22) {
      for (let y = 60; y < 460; y += 22) context.fillRect(x, y, 1.3, 1.3);
    }

    context.lineJoin = "round";
    routes.forEach(({ points }, index) => {
      context.beginPath();
      context.moveTo(...points[0]);
      points.slice(1).forEach(([x, y]) => context.lineTo(x, y));
      context.strokeStyle = index % 3 === 0 ? "#d1e8ada6" : "#b5cf9295";
      context.lineWidth = index % 3 === 0 ? 1.6 : 1;
      context.stroke();

      [points[0], points[points.length - 1]].forEach(([x, y]) => {
        context.strokeStyle = "#d1deffb0";
        context.strokeRect(x - 2.5, y - 2.5, 5, 5);
      });
    });

    context.save();
    context.translate(coreX, coreY);
    context.rotate(Math.PI / 4);
    context.fillStyle = "#344e40";
    context.fillRect(-35, -35, 70, 70);
    context.strokeStyle = "#f1f4ffe0";
    context.lineWidth = 1.5;
    context.strokeRect(-36, -36, 72, 72);
    context.strokeStyle = "#b4c5ff93";
    context.strokeRect(-52, -52, 104, 104);
    context.fillStyle = "#dcfa89";
    context.fillRect(-12, -12, 24, 24);
    context.restore();

    routes.forEach(({ segments, length }, index) => {
      let distance = (time * (.042 + (index % 3) * .012) + 83 + index * 167) % length;
      const segment = segments.find((item) => {
        if (distance <= item.length) return true;
        distance -= item.length;
        return false;
      });
      const progress = distance / segment.length;
      const x = segment.x + segment.dx * progress;
      const y = segment.y + segment.dy * progress;
      context.beginPath();
      context.arc(x, y, index % 3 === 0 ? 3.1 : 2.3, 0, Math.PI * 2);
      context.fillStyle = index % 3 === 0 ? "#fff" : "#dcfa89";
      context.shadowColor = context.fillStyle;
      context.shadowBlur = 10;
      context.fill();
      context.shadowBlur = 0;
    });
  }

  function tick(time) {
    startedAt ??= time - elapsed;
    elapsed = Math.min(time - startedAt, animationDuration);
    draw(elapsed);
    if (elapsed < animationDuration) frame = window.requestAnimationFrame(tick);
  }

  function updateAnimation() {
    window.cancelAnimationFrame(frame);
    startedAt = undefined;
    draw(elapsed);
    if (visible && !motionPreference.matches && elapsed < animationDuration) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    pixels = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixels);
    canvas.height = Math.round(height * pixels);
    draw(elapsed);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    updateAnimation();
  });
  visibility.observe(canvas);
  motionPreference.addEventListener("change", updateAnimation);
  resize();
  updateAnimation();
}

setupFlowExplorer();
setupNetwork();
