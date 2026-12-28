let db;
let result = db.articles.aggregate(
  [{ $match: { status: active } }, { $match: { views: { $lte: 100 } } }],
  { explain: true },
);

let result2 = db.orders.aggregate(
  [
    { $group: { _id: "$customer_id", total: { $sum: "$price" } } },
    { $sort: { total: -1 } },
  ],
  {
    allowDiskUse: true,
  },
);

let result3 = db.orders.aggregate([
  { $match: { status: "pending" } },
  {
    $lookup: {
      from: "inventory",
      localField: "itemSku",
      foreignField: "sku",
      as: "stockDetails",
    },
  },
]);
db.inventory.createIndex({ sku: 1 });
db.products.updateOne({ sku: "001" }, { $set: { status: "available" } });
db.products.replaceOne({ sku: "001" }, { status: "available" });
db.products.updateMany({ status: "pending" }, { $set: { status: "expired" } });
db.analytics.updateOne(
  {
    page: "/home",
    date: "2026-08-26",
  },
  { $inc: { view: 1 }, $set: { lastAccessed: new date() } },
  { upsert: true },
);
db.inventory.find({ status: "A" }).project({ item: 1, status: 1 });
db.inventory.find({ status: "A" }).project({ item: 1, status: 1, _id: 0 });
db.inventory
  .find({ $and: [{ status: "A" }] })
  .project({ item: 1, status: 1, "size.uom": 0 });
db.farms.find({ energy_sources: { $all: ["solar", "wind"] } });
db.farms.find({ scores: { $elemMatch: { gte: 90, lte: 150 } } });
{
  outputMW: {
    $gt: 50;
  }
}
{
  efficiency: {
    $lt: 90;
  }
}
