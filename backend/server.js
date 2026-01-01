const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, "drugs.json");

/* =====================
   Helper functions
===================== */

function readDrugs() {
  const data = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(data);
}

function writeDrugs(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/* =====================
   Routes
===================== */

// Home route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// Manufacturer: register drug
app.post("/api/drug/register", (req, res) => {
  const { productId, name, batch } = req.body;

  if (!productId || !name || !batch) {
    return res.status(400).json({ message: "Missing data" });
  }

  const drugs = readDrugs();

  if (drugs[productId]) {
    return res.status(400).json({ message: "Drug already exists" });
  }

  drugs[productId] = {
    productId,
    name,
    batch,
    status: "Manufactured",
    history: [
      { stage: "Manufactured", time: new Date().toLocaleString() }
    ]
  };

  writeDrugs(drugs);
  res.json({ message: "Drug registered successfully", drug: drugs[productId] });
});

// Distributor: distribute drug
app.post("/api/drug/distribute", (req, res) => {
  const { productId } = req.body;
  const drugs = readDrugs();
  const drug = drugs[productId];

  if (!drug) {
    return res.status(404).json({ message: "Drug not found" });
  }

  if (drug.status !== "Manufactured") {
    return res.status(400).json({ message: "Drug not ready for distribution" });
  }

  drug.status = "Distributed";
  drug.history.push({
    stage: "Distributed",
    time: new Date().toLocaleString()
  });

  writeDrugs(drugs);
  res.json({ message: "Drug distributed successfully", drug });
});

// Retailer: sell drug
app.post("/api/drug/sell", (req, res) => {
  const { productId } = req.body;
  const drugs = readDrugs();
  const drug = drugs[productId];

  if (!drug) {
    return res.status(404).json({ message: "Drug not found" });
  }

  if (drug.status !== "Distributed") {
    return res.status(400).json({ message: "Drug not ready to be sold" });
  }

  drug.status = "Sold";
  drug.history.push({
    stage: "Sold",
    time: new Date().toLocaleString()
  });

  writeDrugs(drugs);
  res.json({ message: "Drug sold successfully", drug });
});

// Consumer: verify drug
app.get("/api/drug/:id", (req, res) => {
  const drugs = readDrugs();
  const drug = drugs[req.params.id];

  if (!drug) {
    return res.status(404).json({ message: "Drug not found" });
  }

  res.json(drug);
});

/* =====================
   Start server
===================== */

app.listen(3001, () => {
  console.log("Backend running on http://localhost:3001");
});
