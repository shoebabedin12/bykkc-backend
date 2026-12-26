require("dotenv").config();
const express = require("express");
var cors = require("cors");
const bodyParser = require("body-parser");
const multer = require("multer");
const route = require("./routes");
const { dbConnection } = require("./config/dbConnection");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}

const app = express();

// number of proxies in front of the server, so req.ip is the real visitor
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 0);

// parse application/x-www-form-urlencoded
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
// cors
app.use(cors());
// route
app.use(route);


app.get("/", (req, res) => {
  res.send("hello world");
});

dbConnection()
  .then(() => app.listen(8000, () => console.log("Server running on port 8000")))
  .catch((err) => {
    console.error("PostgreSQL connection failed:", err.message || err.code);
    process.exit(1);
  });
