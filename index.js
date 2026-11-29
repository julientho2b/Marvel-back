const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

require("dotenv").config();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI);

app.get("/", (req, res) => {
  try {
    return res.status(200).json("Bienvenue sur le serveur");
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

const charactersRoutes = require("./routes/characters");
app.use(charactersRoutes);

const comicsRoutes = require("./routes/comics");
app.use(comicsRoutes);

const comicsIdRoutes = require("./routes/comicsId");
app.use(comicsIdRoutes);

const userRoutes = require("./routes/user");
app.use(userRoutes);

app.all(/.*/, function (req, res) {
  return res.status(404).json({ message: "Page not found" });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("server has started");
});
