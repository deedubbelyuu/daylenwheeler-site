const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

// Send www.daylenwheeler.com to daylenwheeler.com so there is one address.
app.use((req, res, next) => {
  const host = req.headers.host || "";
  if (host.startsWith("www.")) {
    return res.redirect(301, `https://${host.slice(4)}${req.originalUrl}`);
  }
  next();
});

// Serve the site. "extensions" lets /dozu load public/dozu.html (clean URLs).
app.use(
  express.static(PUBLIC_DIR, {
    extensions: ["html"],
    maxAge: "1h",
  })
);

// Simple health check for Railway.
app.get("/healthz", (req, res) => res.send("ok"));

// Anything else gets the 404 page.
app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, "404.html"));
});

app.listen(PORT, () => {
  console.log(`daylenwheeler.com running on port ${PORT}`);
});
