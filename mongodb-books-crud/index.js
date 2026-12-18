const mongoose = require('mongoose');
const MONGO_URI = 'mongodb+srv://nandhinisundarraj11_db_user:wrzaiIzmexqi0Orf@cluster0.eiyghzc.mongodb.net/';

const bookSchema = new mongoose.Schema({
    title: String,
    author: String,
    publishedYear: Number,
    genre: String,
    price: Number,
    copiesAvailable: Number
});

const Book = mongoose.model('Book', bookSchema);

async function runCrud(){
try{
    await mongoose.connect(MONGO_URI,{ dbName: 'library' })

    console.log('Connected to MongoDB');
     
    const Book1 = await Book.create({
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        publishedYear: 1925,
        genre: 'Fiction',
        price: 12.99,
        copiesAvailable: 5
    });
    const Book2 = await Book.create({
        title: 'Rich dad Poor dad',
        author:'Robert Kiyoski',
        publishedYear: 1997,
        genre: 'Finance',
        price: 200.99,
        copiesAvailable: 10
    })
    const Book3 = await Book.create({
        title: 'The Alchemist', 
        author: 'Paulo Coelho',
        publishedYear: 1988,
        genre: 'Fiction',
        price: 15.99,
        copiesAvailable: 8
    });
    const found_book = await Book.findById(Book1._id);
    console.log('Found book:', found_book.title);

    const updated_book = await Book.findByIdAndUpdate(Book2._id, { price: 150.99 }, { returnDocument: 'after' });
    console.log('Updated book price:', updated_book.price);

    const deleted_book = await Book.findByIdAndDelete(Book1._id);
    console.log('Deleted book:', deleted_book.title);

   const remaining_books = await Book.find();
   console.log('Remaining books:', remaining_books.map(book => book.title));


} catch (error) {
    console.error('Error connecting to MongoDB:', error);
}
finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
}
}
runCrud();
