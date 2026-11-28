const express = require("express");
const router = express.Router();
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");
const isAuthenticated = require("../middlewares/isAuthenticated");

const User = require("../models/User");

router.get("/user/favorites", isAuthenticated, async (req, res) => {
  const user = req.user;

  try {
    res.status(200).json({
      favoriteCharacters: user.favoriteCharacters,
      favoriteComics: user.favoriteComics,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/user/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const cleanEmail = email?.trim().toLowerCase();

    if (!username) {
      return res.status(400).json({ message: "Username is required" });
    }

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }

    const user = await User.findOne({ email: cleanEmail });

    if (user) {
      return res.status(400).json({ message: "An account already exist" });
    }

    const pass = password;
    const salt = uid2(24);
    const hash = SHA256(pass + salt).toString(encBase64);
    const token = uid2(20);

    const newUser = new User({
      email: cleanEmail,
      username,
      token,
      hash,
      salt,
    });

    await newUser.save();

    return res.status(201).json({
      _id: newUser._id,
      token: newUser.token,
      username: newUser.username,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/user/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({ message: "Email or password incorrect" });
    }

    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(400).json({ message: "Email or password incorrect" });
    }

    if (SHA256(password + user.salt).toString(encBase64) === user.hash) {
      return res.status(200).json({
        _id: user._id,
        token: user.token,
        username: user.username,
      });
    } else {
      return res.status(400).json({ message: "Email or password incorrect" });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/user/favorites/character", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;

    if (!req.body._id) {
      return res.status(400).json({ message: "id is required" });
    }

    if (!user.favoriteCharacters.includes(req.body._id)) {
      user.favoriteCharacters.push(req.body._id);
    }

    await user.save();
    res.status(200).json(user.favoriteCharacters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/user/favorites/comic", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;

    if (!req.body._id) {
      return res.status(400).json({ message: "id is required" });
    }

    if (!user.favoriteComics.includes(req.body._id)) {
      user.favoriteComics.push(req.body._id);
    }

    await user.save();
    console.log("SAVED USER:", user.favoriteCharacters);
    res.status(200).json(user.favoriteComics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete(
  "/user/favorites/character/:id",
  isAuthenticated,
  async (req, res) => {
    try {
      const user = req.user;

      user.favoriteCharacters = user.favoriteCharacters.filter(
        (favorite) => favorite !== req.params.id,
      );
      await user.save();
      res.status(200).json(user.favoriteCharacters);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

router.delete(
  "/user/favorites/comic/:id",
  isAuthenticated,
  async (req, res) => {
    try {
      const user = req.user;

      user.favoriteComics = user.favoriteComics.filter(
        (favorite) => favorite !== req.params.id,
      );
      await user.save();
      res.status(200).json(user.favoriteComics);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);
module.exports = router;
