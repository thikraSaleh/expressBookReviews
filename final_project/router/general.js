const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const BASE_URL = "http://localhost:5000";
// Task 6: Register a new user
public_users.post("/register", (req, res) => {
const { username, password } = req.body;
if (!username || !password) {
return res.status(400).json({ message: "Username and password are required" });
}
if (!isValid(username)) {
return res.status(409).json({ message: "User already exists!" });
}
users.push({ username, password });
return res.status(200).json({ message: "User successfully registered. Now you can login" });
});
// Helpers that return Promises (used by Tasks 10-13)
const getAllBooks = () =>
new Promise((resolve) => resolve(books));
const getBookByIsbn = (isbn) =>
new Promise((resolve, reject) => {
if (books[isbn]) resolve(books[isbn]);
else reject(new Error("Book not found"));
});
const getBooksByAuthor = (author) =>
new Promise((resolve, reject) => {
const result = Object.keys(books)
.filter((isbn) => books[isbn].author.toLowerCase() === author.toLowerCase())
.map((isbn) => ({ isbn, title: books[isbn].title, reviews: books[isbn].reviews }));
if (result.length > 0) resolve(result);
else reject(new Error("No books found for this author"));
});
const getBooksByTitle = (title) =>
new Promise((resolve, reject) => {
const result = Object.keys(books)
.filter((isbn) => books[isbn].title.toLowerCase() === title.toLowerCase())
.map((isbn) => ({ isbn, author: books[isbn].author, reviews: books[isbn].reviews }));
if (result.length > 0) resolve(result);
else reject(new Error("No books found with this title"));
});
// Task 1 / Task 10: Get the book list available in the shop (async/await)
public_users.get('/', async function (req, res) {
try {
const allBooks = await getAllBooks();
return res.status(200).send(JSON.stringify(allBooks, null, 4));
} catch (err) {
return res.status(500).json({ message: err.message });
}
});
// Task 2 / Task 11: Get book details based on ISBN (Promise)
public_users.get('/isbn/:isbn', function (req, res) {
getBookByIsbn(req.params.isbn)
.then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
.catch((err) => res.status(404).json({ message: err.message }));
});
// Task 3 / Task 12: Get book details based on author (async/await)
public_users.get('/author/:author', async function (req, res) {
try {
const result = await getBooksByAuthor(req.params.author);
return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
} catch (err) {
return res.status(404).json({ message: err.message });
}
});
// Task 4 / Task 13: Get all books based on title (async/await)
public_users.get('/title/:title', async function (req, res) {
try {
const result = await getBooksByTitle(req.params.title);
return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
} catch (err) {
return res.status(404).json({ message: err.message });
}
});
// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
const book = books[req.params.isbn];
if (!book) {
return res.status(404).json({ message: "Book not found" });
}
return res.status(200).send(JSON.stringify(book.reviews, null, 4));
});
/*
Tasks 10-13 using Axios (client side calls to the routes above)
*/
// Task 10: Get all books – using async/await with Axios
async function getAllBooksAxios() {
try {
const response = await axios.get(BASE_URL + "/");
console.log(response.data);
return response.data;
} catch (error) {
console.error("Error fetching books:", error.message);
}
}
// Task 11: Search by ISBN – using Promises with Axios
function getBookByIsbnAxios(isbn) {
return axios
.get(BASE_URL + "/isbn/" + isbn)
.then((response) => {
console.log(response.data);
return response.data;
})
.catch((error) => console.error("Error fetching book by ISBN:", error.message));
}
// Task 12: Search by Author – using async/await with Axios
async function getBooksByAuthorAxios(author) {
try {
const response = await axios.get(BASE_URL + "/author/" + encodeURIComponent(author));
console.log(response.data);
return response.data;
} catch (error) {
console.error("Error fetching books by author:", error.message);
}
}
// Task 13: Search by Title – using async/await with Axios
async function getBooksByTitleAxios(title) {
try {
const response = await axios.get(BASE_URL + "/title/" + encodeURIComponent(title));
console.log(response.data);
return response.data;
} catch (error) {
console.error("Error fetching books by title:", error.message);
}
}
module.exports.general = public_users;
module.exports.getAllBooksAxios = getAllBooksAxios;
module.exports.getBookByIsbnAxios = getBookByIsbnAxios;
module.exports.getBooksByAuthorAxios = getBooksByAuthorAxios;
module.exports.getBooksByTitleAxios = getBooksByTitleAxios;
