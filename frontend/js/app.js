/************************************************
 * MedChain – Advanced Drug Traceability (Frontend)
 * Blockchain behavior simulated using browser storage
 ************************************************/

/* =========================
   GLOBAL CONSTANTS
========================= */

const ROLES = {
  MANUFACTURER: "manufacturer",
  DISTRIBUTOR: "distributor",
  RETAILER: "retailer"
};

const STAGES = {
  MANUFACTURED: "Manufactured",
  DISTRIBUTED: "Distributed",
  SOLD: "Sold"
};

/* =========================
   UTILITIES
========================= */

function txHash() {
  return (
    "0x" +
    crypto.getRandomValues(new Uint32Array(1))[0].toString(16) +
    Date.now().toString(16)
  );
}

function now() {
  return new Date().toLocaleString();
}

function getStore() {
  return JSON.parse(localStorage.getItem("medchain_drugs")) || {};
}

function saveStore(data) {
  localStorage.setItem("medchain_drugs", JSON.stringify(data));
}

function currentRole() {
  return sessionStorage.getItem("role");
}

/* =========================
   AUTH & NAVIGATION
========================= */

function login() {
  const role = document.getElementById("role").value;
  const code = document.getElementById("secret").value;

  const roleCodes = {
    manufacturer: "MANU123",
    distributor: "DIST123",
    retailer: "RET123"
  };

  if (code !== roleCodes[role]) {
    alert("Invalid credentials");
    return;
  }

  sessionStorage.setItem("role", role);
  window.location.href = role + ".html";
}

function logout() {
  sessionStorage.clear();
  window.location.href = "index.html";
}

function guard(expectedRole) {
  const role = currentRole();
  if (!role || role !== expectedRole) {
    alert("Unauthorized access");
    window.location.href = "login.html";
  }
}

/* =========================
   MANUFACTURER ACTIONS
========================= */

async function addDrug() {
  const name = document.getElementById("drugName").value;
  const batch = document.getElementById("batchNo").value;
  const pid = document.getElementById("productId").value;

  if (!name || !batch || !pid) {
    alert("Please fill all fields");
    return;
  }

  try {
    const response = await fetch(`${BACKEND_URL}/api/drug/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        productId: pid,
        name: name,
        batch: batch
      })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert("Drug registered successfully via backend!");
  } catch (error) {
    alert("Backend not reachable");
    console.error(error);
  }
}


/* =========================
   DISTRIBUTOR ACTIONS
========================= */

async function sendToRetailer(pid) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/drug/distribute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: pid })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert("Drug distributed successfully via backend!");
  } catch (err) {
    alert("Backend error");
  }
}


/* =========================
   RETAILER ACTIONS
========================= */

async function markAsSold(pid) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/drug/sell`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: pid })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert("Drug marked as sold via backend!");
  } catch (err) {
    alert("Backend error");
  }
}


/* =========================
   CONSUMER VERIFICATION
========================= */

async function verifyDrug() {
  const pid = document.getElementById("pid").value;
  const result = document.getElementById("result");

  try {
    const response = await fetch(`${BACKEND_URL}/api/drug/${pid}`);
    const drug = await response.json();

    if (!response.ok) {
      result.innerHTML = "<div class='status error'>❌ Counterfeit Drug</div>";
      return;
    }

    let historyHtml = drug.history
      .map(h => `<li>${h.stage} - ${h.time}</li>`)
      .join("");

    result.innerHTML = `
      <div class="status success">✅ Genuine Drug</div>
      <p><b>Name:</b> ${drug.name}</p>
      <p><b>Batch:</b> ${drug.batch}</p>
      <p><b>Status:</b> ${drug.status}</p>
      <ul>${historyHtml}</ul>
    `;
  } catch (err) {
    result.innerHTML = "<div class='status error'>Backend not reachable</div>";
  }
}


/* =========================
   DEMO / DEV HELPERS
========================= */

function resetSystem() {
  if (confirm("Reset all blockchain data?")) {
    localStorage.removeItem("medchain_drugs");
    alert("System reset completed");
  }
}

/* =========================
   UI INITIALIZATION
========================= */

(function initUI() {
  const role = currentRole();

  // Sidebar role visibility
  document.querySelectorAll(".role-manufacturer")
    .forEach(e => e.style.display = role === ROLES.MANUFACTURER ? "block" : "none");

  document.querySelectorAll(".role-distributor")
    .forEach(e => e.style.display = role === ROLES.DISTRIBUTOR ? "block" : "none");

  document.querySelectorAll(".role-retailer")
    .forEach(e => e.style.display = role === ROLES.RETAILER ? "block" : "none");

  // Breadcrumb
  const pageMap = {
    "manufacturer.html": "Manufacturer / Register Drug",
    "distributor.html": "Distributor / Transfer Drug",
    "retailer.html": "Retailer / Final Sale",
    "verify.html": "Consumer / Verification"
  };

  const page = location.pathname.split("/").pop();
  const bc = document.getElementById("breadcrumb");

  if (bc && pageMap[page]) {
    bc.innerText = "Dashboard > " + pageMap[page];
  }
})();
const BACKEND_URL = "http://localhost:3001";

