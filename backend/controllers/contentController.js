const Content = require('../models/Content');
const { resolveUploadedFileUrl } = require('../utils/uploadedFile');

// @desc    Get Global Content blocks
// @route   GET /api/content
// @access  Public
exports.getContent = async (req, res) => {
  try {
    let content = await Content.findOne();
    if (!content) {
      // Auto-initialize Default CMS instance if none exists
      content = await Content.create({});
    }
    res.status(200).json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Global Content
// @route   PUT /api/content
// @access  Private/Admin
exports.updateContent = async (req, res) => {
  try {
    let content = await Content.findOne();
    const payload = req.body;

    const parsedBody = {};
    for (const [key, value] of Object.entries(payload)) {
      parsedBody[key] = typeof value === 'string' && /^[{[]/.test(value.trim()) ? JSON.parse(value) : value;
    }
    if (req.file) {
      parsedBody.heroBanner ||= {};
      parsedBody.heroBanner.backgroundImage = await resolveUploadedFileUrl(req.file, req, { folder: 'phonepro/content', resourceType: 'image' });
    }

    if (!content) {
      content = await Content.create(parsedBody);
    } else {
      // Merge each section field by field on plain objects, so saving one part of the page
      // (for example only the title) never wipes the image or the other texts.
      const current = content.toObject();
      const isPlain = (value) => value && typeof value === 'object' && !Array.isArray(value);
      const deepMerge = (base, patch) => {
        const result = isPlain(base) ? { ...base } : {};
        for (const [key, value] of Object.entries(patch || {})) {
          if (key.startsWith('$')) continue;
          result[key] = isPlain(value) ? deepMerge(result[key], value) : value;
        }
        return result;
      };
      const mergeSection = (name) => {
        if (isPlain(parsedBody[name])) content.set(name, deepMerge(current[name], parsedBody[name]));
      };
      mergeSection('heroBanner');
      mergeSection('aboutUs');
      if (parsedBody.contactInfo) {
         for (const key of ['whatsapp','email','phone','instagram','tiktok']) {
           if (typeof parsedBody.contactInfo[key] === 'string') content.set('contactInfo.' + key, parsedBody.contactInfo[key].trim());
         }
         for (const key of ['address','storeIntro','shippingPolicy','warrantyPolicy','returnsPolicy']) {
           for (const lang of ['ar','en','tr']) {
             const text = parsedBody.contactInfo[key]?.[lang];
             if (typeof text === 'string') content.set('contactInfo.' + key + '.' + lang, text.trim());
           }
         }
      }
      mergeSection('homeSections');
      mergeSection('productPage');
      mergeSection('footerText');
      mergeSection('announcementBar');

      await content.save();
    }
    
    res.status(200).json({ success: true, data: content });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
