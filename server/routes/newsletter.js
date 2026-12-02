const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');

router.post('/', async (req, res) => {
  try {
    await Subscriber.create({ email: req.body.email });
    res.status(201).json({ message: 'Subscribed successfully!' });
  } catch (err) {
    res.status(400).json({ error: 'Email already subscribed' });
  }
});

module.exports = router;