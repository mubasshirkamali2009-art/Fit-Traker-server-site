const { Router } = require("express");
const { connectDB } = require("../db");
const auth = require("../middleware/auth");

const router = Router();

// GET /api/photos — list user's progress photos (newest first)
router.get("/", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const photos = await db
      .collection("progress_photos")
      .find({ userId: req.user.id })
      .sort({ date: -1, _id: -1 })
      .toArray();

    res.json(photos);
  } catch (err) {
    next(err);
  }
});

// POST /api/photos — save a new progress photo
router.post("/", auth, async (req, res, next) => {
  try {
    const db = await connectDB();
    const { id, date, photoUrl, aiNote } = req.body;

    await db.collection("progress_photos").insertOne({
      id,
      userId: req.user.id,
      date,
      photoUrl,
      aiNote,
      createdAt: new Date(),
    });

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/photos?id=... — remove a progress photo
router.delete("/", auth, async (req, res, next) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: "Missing id query param" });

    const db = await connectDB();
    await db
      .collection("progress_photos")
      .deleteOne({ id, userId: req.user.id });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
