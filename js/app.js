// app.js — UI logic: reads inputs, calls calculateSubnet(), renders results.

// ── DOM References ──────────────────────────────────────────────
const ipInput     = document.getElementById("ip-input");
const prefixInput = document.getElementById("prefix-input");
const calcBtn     = document.getElementById("calc-btn");
const errorMsg    = document.getElementById("error-msg");
const resultsEl   = document.getElementById("results");

// ── Helpers ─────────────────────────────────────────────────────

/** Show an error banner and hide results. */
function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
  resultsEl.classList.add("hidden");
}

/** Hide error banner. */
function clearError() {
  errorMsg.classList.add("hidden");
}

/** Set a stat card value by id. */
function setStat(id, value) {
  document.getElementById(id).textContent = value;
}

/**
 * Build the 32-bit binary bit-map.
 * Network bits → blue, host bits → green, octet separators added.
 */
function renderBitMap(result) {
  const { ipBin, prefix } = result;

  const bitMapEl     = document.getElementById("bit-map");
  const labelsEl     = document.getElementById("octet-labels");
  bitMapEl.innerHTML = "";
  labelsEl.innerHTML = "";

  for (let i = 0; i < 32; i++) {
    // Insert separator every 8 bits (between octets)
    if (i > 0 && i % 8 === 0) {
      const sep  = document.createElement("div");
      sep.className = "bit sep";
      bitMapEl.appendChild(sep);

      const lsep = document.createElement("div");
      lsep.className = "octet-lbl sep";
      labelsEl.appendChild(lsep);
    }

    // Octet number label (only on first bit of each octet)
    const lbl = document.createElement("div");
    lbl.className = "octet-lbl";
    lbl.textContent = i % 8 === 0 ? `Oct${Math.floor(i / 8) + 1}` : "";
    labelsEl.appendChild(lbl);

    // The actual bit cell
    const bit = document.createElement("div");
    bit.className = "bit " + (i < prefix ? "net" : "host");
    bit.textContent = ipBin[i];
    bitMapEl.appendChild(bit);
  }

  // Caption below the map
  document.getElementById("bit-caption-net").textContent  = `${prefix} network bits`;
  document.getElementById("bit-caption-host").textContent = `${result.hostBits} host bits`;
}

/**
 * Render the colored binary address rows (IP, Mask, Network, Broadcast).
 */
function renderAddressRows(result) {
  const container = document.getElementById("address-rows");
  container.innerHTML = "";

  const rows = [
    { label: "IP Address",  bin: result.ipBin },
    { label: "Subnet Mask", bin: result.maskBin },
    { label: "Network Addr",bin: result.networkBin },
    { label: "Broadcast",   bin: result.broadcastBin },
  ];

  rows.forEach(({ label, bin }) => {
    const row = document.createElement("div");
    row.className = "addr-row";

    const lbl = document.createElement("div");
    lbl.className = "addr-row-label";
    lbl.textContent = label;

    const bits = document.createElement("div");
    bits.className = "addr-row-bits";

    // Color-code: first (prefix) bits as network, rest as host, dot every 8
    let html = "";
    for (let i = 0; i < 32; i++) {
      if (i > 0 && i % 8 === 0) html += `<span style="color:var(--text-dim)">.</span>`;
      const cls = i < result.prefix ? "b-net" : "b-host";
      html += `<span class="${cls}">${bin[i]}</span>`;
    }
    bits.innerHTML = html;

    row.appendChild(lbl);
    row.appendChild(bits);
    container.appendChild(row);
  });
}

/**
 * Render the "How the math works" step-by-step explanation.
 */
function renderSteps(result) {
  const { prefix, hostBits, totalAddresses, usableHosts,
          ipBin, maskBin, networkBin, ip, mask, network } = result;

  const steps = [
    {
      title: "Step 1 — Parse the IP and convert to binary",
      detail:
        `IP address   : ${ip}\n` +
        `In binary    : ${ipBin.match(/.{8}/g).join(".")}`,
    },
    {
      title: `Step 2 — Build the subnet mask from /${prefix}`,
      detail:
        `Push ${prefix} ones, then ${hostBits} zeros:\n` +
        `Subnet mask  : ${maskBin.match(/.{8}/g).join(".")}  →  ${mask}`,
    },
    {
      title: "Step 3 — AND the IP with the mask → network address",
      detail:
        `IP     :  ${ipBin.match(/.{8}/g).join(".")}\n` +
        `Mask   :  ${maskBin.match(/.{8}/g).join(".")}\n` +
        `AND    :  ${networkBin.match(/.{8}/g).join(".")}  →  ${network}`,
    },
    {
      title: "Step 4 — Flip the mask → wildcard, then OR → broadcast",
      detail:
        `Wildcard mask = ~Mask\n` +
        `Broadcast     = Network OR Wildcard`,
    },
    {
      title: "Step 5 — Count usable hosts",
      detail:
        `Host bits      : 32 - ${prefix} = ${hostBits}\n` +
        `Total addresses: 2^${hostBits} = ${totalAddresses.toLocaleString()}\n` +
        `Usable hosts   : ${totalAddresses.toLocaleString()} - 2 = ${usableHosts.toLocaleString()}`,
    },
  ];

  const grid = document.getElementById("steps-grid");
  grid.innerHTML = "";

  steps.forEach(({ title, detail }, i) => {
    const step = document.createElement("div");
    step.className = "step";
    step.innerHTML = `
      <div class="step-num">${i + 1}</div>
      <div class="step-body">
        <div class="step-title">${title}</div>
        <div class="step-detail">${detail}</div>
      </div>`;
    grid.appendChild(step);
  });
}

/**
 * Render the address range visual bar.
 */
function renderRangeBar(result) {
  const netPct  = Math.round((result.prefix / 32) * 100);
  const hostPct = 100 - netPct;

  document.getElementById("range-net").style.width  = netPct + "%";
  document.getElementById("range-host").style.width = hostPct + "%";

  document.getElementById("range-label-net").textContent  = `${result.prefix} network bits (${netPct}%)`;
  document.getElementById("range-label-host").textContent = `${result.hostBits} host bits (${hostPct}%)`;

  document.getElementById("range-start").textContent = result.network;
  document.getElementById("range-end").textContent   = result.broadcast;
}

// ── Main Render ──────────────────────────────────────────────────

function render() {
  const ipStr  = ipInput.value.trim();
  const prefix = prefixInput.value.trim();

  const result = calculateSubnet(ipStr, prefix);

  if (result.error) {
    showError(result.error);
    return;
  }

  clearError();

  // Stat cards
  setStat("stat-network",   result.network);
  setStat("stat-mask",      result.mask);
  setStat("stat-broadcast", result.broadcast);
  setStat("stat-hosts",     result.usableHosts.toLocaleString());
  setStat("stat-first",     result.firstHost);
  setStat("stat-last",      result.lastHost);
  setStat("stat-wildcard",  result.wildcard);
  setStat("stat-class",     "Class " + result.ipClass);

  // Bit map, address rows, steps, bar
  renderBitMap(result);
  renderAddressRows(result);
  renderSteps(result);
  renderRangeBar(result);

  // Show results section
  resultsEl.classList.remove("hidden");
}

// ── Event Listeners ──────────────────────────────────────────────

calcBtn.addEventListener("click", render);

// Allow Enter key to trigger calculation
[ipInput, prefixInput].forEach((el) =>
  el.addEventListener("keydown", (e) => { if (e.key === "Enter") render(); })
);

// Preset buttons
document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    ipInput.value     = btn.dataset.ip;
    prefixInput.value = btn.dataset.prefix;
    render();
  });
});

// ── Auto-calculate on load ───────────────────────────────────────
render();
