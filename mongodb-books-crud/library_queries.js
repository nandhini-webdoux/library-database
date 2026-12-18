// use library;

// Clear existing collections if re-running from scratch
db.books.drop();
db.members.drop();
db.borro

// 1. Insert 10 Books
const booksResult = db.books.insertMany([
  { title: "Atomic Habits", author: "James Clear", genre: "Self-Help", price: 499, copiesAvailable: 5, publishedYear: 2018 },
  { title: "The Alchemist", author: "Paulo Coelho", genre: "Fiction", price: 350, copiesAvailable: 3, publishedYear: 1988 },
  { title: "Clean Code", author: "Robert C. Martin", genre: "Technology", price: 1200, copiesAvailable: 2, publishedYear: 2008 },
  { title: "Deep Work", author: "Cal Newport", genre: "Self-Help", price: 450, copiesAvailable: 4, publishedYear: 2016 },
  { title: "The Psychology of Money", author: "Morgan Housel", genre: "Finance", price: 399, copiesAvailable: 6, publishedYear: 2020 },
  { title: "Dune", author: "Frank Herbert", genre: "Sci-Fi", price: 650, copiesAvailable: 0, publishedYear: 1965 },
  { title: "Project Hail Mary", author: "Andy Weir", genre: "Sci-Fi", price: 599, copiesAvailable: 3, publishedYear: 2021 },
  { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", genre: "Technology", price: 1850, copiesAvailable: 1, publishedYear: 2017 },
  { title: "Sapiens", author: "Yuval Noah Harari", genre: "History", price: 550, copiesAvailable: 4, publishedYear: 2011 },
  { title: "The Midnight Library", author: "Matt Haig", genre: "Fiction", price: 380, copiesAvailable: 2, publishedYear: 2020 }
]);

// Store inserted Book IDs for referencing in borrowings
const bIds = Object.values(booksResult.insertedIds);

// 2. Insert 5 Members
const membersResult = db.members.insertMany([
  { name: "Arun Kumar", email: "arun@example.com", phone: "9876543210", joinedDate: new Date("2025-01-10"), membershipType: "premium" },
  { name: "Priya Sharma", email: "priya@example.com", phone: "9876543211", joinedDate: new Date("2025-02-15"), membershipType: "basic" },
  { name: "Karthik Raja", email: "karthik@example.com", phone: "9876543212", joinedDate: new Date("2025-03-05"), membershipType: "premium" },
  { name: "Divya Nair", email: "divya@example.com", phone: "9876543213", joinedDate: new Date("2025-04-20"), membershipType: "basic" },
  { name: "Vikram Menon", email: "vikram@example.com", phone: "9876543214", joinedDate: new Date("2025-05-12"), membershipType: "premium" }
]);

// Store inserted Member IDs
const mIds = Object.values(membersResult.insertedIds);

// 3. Insert 10 Borrowings
const borrowingsResult = db.borrowings.insertMany([
  { memberId: mIds[0], bookId: bIds[0], borrowDate: new Date("2026-11-01"), returnDate: new Date("2026-11-10"), status: "returned" },
  { memberId: mIds[0], bookId: bIds[2], borrowDate: new Date("2026-12-01"), returnDate: null, status: "borrowed" },
  { memberId: mIds[1], bookId: bIds[0], borrowDate: new Date("2026-11-05"), returnDate: new Date("2026-11-15"), status: "returned" },
  { memberId: mIds[1], bookId: bIds[4], borrowDate: new Date("2026-12-05"), returnDate: null, status: "borrowed" },
  { memberId: mIds[2], bookId: bIds[0], borrowDate: new Date("2026-12-10"), returnDate: null, status: "borrowed" },
  { memberId: mIds[2], bookId: bIds[6], borrowDate: new Date("2026-11-12"), returnDate: new Date("2026-11-22"), status: "returned" },
  { memberId: mIds[3], bookId: bIds[4], borrowDate: new Date("2026-11-18"), returnDate: new Date("2026-11-28"), status: "returned" },
  { memberId: mIds[3], bookId: bIds[7], borrowDate: new Date("2026-12-12"), returnDate: null, status: "borrowed" },
  { memberId: mIds[4], bookId: bIds[6], borrowDate: new Date("2026-12-14"), returnDate: null, status: "borrowed" },
  { memberId: mIds[4], bookId: bIds[1], borrowDate: new Date("2026-11-20"), returnDate: new Date("2026-11-30"), status: "returned" }
]);


// 1. Find all books of a given genre (e.g., "Technology")
db.books.find({ genre: "Technology" });

// 2. Find books published after 2015, sorted by price (high to low)
db.books.find({ publishedYear: { $gt: 2015 } }).sort({ price: -1 });

// 3. Find books with copiesAvailable equal to 0
db.books.find({ copiesAvailable: 0 });

// 4. Find all premium members
db.members.find({ membershipType: "premium" });

// 5. Update copiesAvailable when a book is borrowed (decrement by 1 for "Atomic Habits")
db.books.updateOne(
  { title: "Atomic Habits", copiesAvailable: { $gt: 0 } },
  { $inc: { copiesAvailable: -1 } }
);

// 6. Mark one borrowing as "returned" and set returnDate
db.borrowings.updateOne(
  { status: "borrowed" },
  { $set: { status: "returned", returnDate: new Date() } }
);

// 7. Delete one member (e.g., Divya Nair)
db.members.deleteOne({ email: "divya@example.com" });

// 8. Count borrowings by status
db.borrowings.aggregate([
  { $group: { _id: "$status", totalCount: { $sum: 1 } } }
]);


// 3a. Run explain() BEFORE creating index on genre
// Look for: stage: "COLLSCAN" and totalDocsExamined: 10
db.books.find({ genre: "Sci-Fi" }).explain("executionStats");

// 1. Create a unique index on members.email
db.members.createIndex({ email: 1 }, { unique: true });

// 2. Create an index on books.genre
db.books.createIndex({ genre: 1 });

// 3b. Run explain() AFTER creating index on genre
// Look for: stage: "IXSCAN" and totalDocsExamined: 2 (much faster!)
db.books.find({ genre: "Sci-Fi" }).explain("executionStats");



// 1. Number of books in each genre
db.books.aggregate([
  { $group: { _id: "$genre", bookCount: { $sum: 1 } } },
  { $sort: { bookCount: -1 } }
]);

// 2. Top 3 most borrowed books (joins with books collection to show titles)
db.borrowings.aggregate([
  { $group: { _id: "$bookId", borrowCount: { $sum: 1 } } },
  { $sort: { borrowCount: -1 } },
  { $limit: 3 },
  {
    $lookup: {
      from: "books",
      localField: "_id",
      foreignField: "_id",
      as: "bookDetails"
    }
  },
  { $unwind: "$bookDetails" },
  {
    $project: {
      _id: 0,
      title: "$bookDetails.title",
      author: "$bookDetails.author",
      borrowCount: 1
    }
  }
]);

// 3. Average book price by genre
db.books.aggregate([
  {
    $group: {
      _id: "$genre",
      averagePrice: { $avg: "$price" }
    }
  },
  {
    $project: {
      _id: 1,
      averagePrice: { $round: ["$averagePrice", 2] }
    }
  }
]);

// 4. List of members who have not returned books
db.borrowings.aggregate([
  { $match: { status: "borrowed" } },
  {
    $lookup: {
      from: "members",
      localField: "memberId",
      foreignField: "_id",
      as: "memberInfo"
    }
  },
  { $unwind: "$memberInfo" },
  {
    $group: {
      _id: "$memberInfo._id",
      name: { $first: "$memberInfo.name" },
      email: { $first: "$memberInfo.email" },
      unreturnedBooksCount: { $sum: 1 }
    }
  }
]);
