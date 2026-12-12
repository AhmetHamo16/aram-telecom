const mongoose = require('mongoose');

// Trash for deleted products. The full product document is kept as it was (same _id, dates
// and ObjectIds) so it can be put back exactly. Entries are purged after TRASH_DAYS days.
const deletedProductSchema = new mongoose.Schema({
  doc: { type: mongoose.Schema.Types.Mixed, required: true },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  deletedAt: { type: Date, default: Date.now, index: true },
}, { minimize: false });

module.exports = mongoose.model('DeletedProduct', deletedProductSchema);
