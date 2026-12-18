/* eslint-disable no-undef */
/* eslint-disable max-len */

// Mongo Shell Script

// Copies the procurementSelect value to the modern procurement_type value
db.entries.find({ procurementSelect: { $exists: true } })
  .forEach(function(item) {
    db.entries.updateMany(
      { _id: item._id },
      { $set: { procurement_type: item.procurementSelect } });
  });

// single liner for execution
db.entries.find({ procurementSelect: { $exists: true } }).forEach(function(item) { db.entries.updateMany({ _id: item._id }, { $set: { procurement_type: item.procurementSelect } }); });
