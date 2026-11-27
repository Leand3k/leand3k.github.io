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

setupFlowExplorer();
