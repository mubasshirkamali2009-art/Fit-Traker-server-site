const { Router } = require("express");
const { connectDB } = require("../db");
const auth = require("../middleware/auth");

const router = Router();

// GET /api/exercises — list user's custom exercises
router.get("/", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const exercises = await db
      .collection("exercises")
      .find({ userId: req.user.id })
      .toArray();

    res.json(exercises);
  } catch (err) {
    next(err);
  }
});

// POST /api/exercises — create a new custom exercise
router.post("/", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const { id, name, description, category, duration, calories, instructions } =
      req.body;

    await db.collection("exercises").insertOne({
      id,
      userId: req.user.id,
      name,
      description,
      category,
      duration,
      calories,
      instructions,
      createdAt: new Date(),
    });

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/exercises?id=... — remove a custom exercise by id
router.delete("/", auth, async (req, res, next) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: "Missing id query param" });

    const db = await connectDB();
    await db
      .collection("exercises")
      .deleteOne({ id, userId: req.user.id });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
