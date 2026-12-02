const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');

// @desc    Increment page visit count
// @route   POST /api/analytics/visit
// @access  Public
router.post('/visit', async (req, res) => {
  try {
    const visitorId = String(req.body?.visitorId || '').trim();
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(visitorId)) {
      return res.status(400).json({ success: false, message: 'visitorId is required' });
    }

    // Get local date in YYYY-MM-DD format
    const today = new Date();
    // Use the backend server's local date string or ISO 
    const dateStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

    // A pipeline keeps the counter and the set consistent for repeat visitors.
    const visitor = { $literal: visitorId };
    const before = await Analytics.collection.findOneAndUpdate({date:dateStr}, [
      {$set:{uniqueVisitors:{$setUnion:[{$ifNull:['$uniqueVisitors',[]]},[visitor]]},
        createdAt:{$ifNull:['$createdAt','$$NOW']},updatedAt:'$$NOW'}},
      {$set:{visits:{$size:'$uniqueVisitors'}}}
    ],{upsert:true,returnDocument:'before',projection:{visits:1,uniqueVisitors:{$elemMatch:{$eq:visitorId}}}});
    const counted = !before?.uniqueVisitors?.length;
    res.json({success:true,counted,visits:(before?.visits || 0)+Number(counted)});
  } catch (error) {
    console.warn('Analytics visit not recorded', error.code || error.name);
    res.sendStatus(204);
  }
});

module.exports = router;
