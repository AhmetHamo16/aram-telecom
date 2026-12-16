const { translateText } = require('../utils/translate');

const TARGETS = ['en', 'tr'];

// @desc    Translate Arabic product text into English and Turkish
// @route   POST /api/products/translate
// @access  Private/Admin
exports.translateFields = async (req, res) => {
  const fields = req.body?.fields;
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    return res.status(400).json({ success: false, message: 'Nothing to translate' });
  }
  const entries = Object.entries(fields)
    .filter(([key, value]) => /^[a-z]{1,20}$/i.test(key) && typeof value === 'string' && value.trim())
    .slice(0, 5);
  if (!entries.length) return res.status(400).json({ success: false, message: 'Nothing to translate' });

  try {
    const data = {};
    for (const [key, value] of entries) {
      data[key] = {};
      for (const to of TARGETS) data[key][to] = await translateText(value, to);
    }
    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Translation failed:', error.message);
    res.status(502).json({ success: false, message: 'Translation service is not available right now' });
  }
};
