const express = require("express");
const router = express.Router();
const axios = require("axios");

router.get("/characters", async (req, res) => {
  try {
    let limit = 100;
    let filters = "";

    if (req.query.limit) {
      limit = req.query.limit;
      filters = filters + `&limit=${limit}`;
    }

    if (req.query.page) {
      let skip = (req.query.page - 1) * limit;
      filters = filters + `&skip=${skip}`;
    }

    if (req.query.name) {
      filters = filters + `&name=${req.query.name}`;
    }

    const response = await axios.get(
      `https://lereacteur-marvel-api.herokuapp.com/characters?apiKey=${process.env.MARVEL_API_KEY}&${filters}`,
    );

    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/character/:characterId", async (req, res) => {
  try {
    const response = await axios.get(
      `https://lereacteur-marvel-api.herokuapp.com/character/${req.params.characterId}?apiKey=${process.env.MARVEL_API_KEY}`,
    );
    res.status(200).json(response.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
