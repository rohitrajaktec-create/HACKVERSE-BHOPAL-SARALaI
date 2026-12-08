
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Parse JSON requests
app.use(express.json());

// Serve frontend files from public folder
app.use(express.static(path.join(__dirname, "public")));

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`SARAL AI running at http://localhost:${PORT}`);
});
