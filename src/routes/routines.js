const { Router } = require("express");
const { connectDB } = require("../db");
const auth = require("../middleware/auth");

const router = Router();

// GET /api/routines — list user's saved routines
router.get("/", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const routines = await db
      .collection("routines")
      .find({ userId: req.user.id })
      .toArray();

    res.json(routines);
  } catch (err) {
    next(err);
  }
});

// POST /api/routines — save a new routine
router.post("/", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const { id, name, description, exercises, isAiGenerated } = req.body;

    await db.collection("routines").insertOne({
      id,
      userId: req.user.id,
      name,
      description,
      exercises,
      isAiGenerated,
      createdAt: new Date(),
    });

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/routines?id=... — remove a routine by id
router.delete("/", auth, async (req, res, next) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: "Missing id query param" });

    const db = await connectDB();
    await db.collection("routines").deleteOne({ id, userId: req.user.id });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
