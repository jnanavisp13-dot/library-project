
let books = JSON.parse(localStorage.getItem("books")) || [];
let issued = JSON.parse(localStorage.getItem("issued")) || [];

function saveData() {
    localStorage.setItem("books", JSON.stringify(books));
    localStorage.setItem("issued", JSON.stringify(issued));
}

function displayData() {

    let total = books.reduce((sum, b) => sum + b.quantity, 0);
    let available = books.reduce((sum, b) => sum + b.available, 0);
    let issuedCount = issued.filter(i => !i.returned).length;

    document.getElementById("total").innerText = total;
    document.getElementById("availableCount").innerText = available;
    document.getElementById("issuedCount").innerText = issuedCount;

    let bookList = document.getElementById("bookList");
    bookList.innerHTML = "";

    books.forEach(book => {
        bookList.innerHTML += `
        <tr>
            <td>${escapeHTML(book.name)}</td>
            <td>${escapeHTML(book.author)}</td>
            <td>${book.quantity}</td>
            <td>${book.available}</td>
        </tr>`;
    });

    let select = document.getElementById("issueBook");
    select.innerHTML = '<option value="">Select Book</option>';

    books.forEach((book, index) => {
        if (book.available > 0) {
            select.innerHTML += `
            <option value="${index}">
                ${escapeHTML(book.name)} (${book.available} available)
            </option>`;
        }
    });

    let issuedList = document.getElementById("issuedList");
    issuedList.innerHTML = "";

    issued.forEach((item, index) => {
        issuedList.innerHTML += `
        <tr>
            <td>${escapeHTML(item.book)}</td>
            <td>${escapeHTML(item.student)}</td>
            <td>${item.returned ? "Returned" : "Issued"}</td>
            <td>
                ${item.returned ? "Completed" :
                `<button class="return" onclick="returnBook(${index})">
                Return</button>`}
            </td>
        </tr>`;
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add books
document.getElementById("bookForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("bookName").value.trim();
    let author = document.getElementById("author").value.trim();
    let quantity = Number(document.getElementById("quantity").value);

    if (!name || !author || !Number.isSafeInteger(quantity) || quantity <= 0) {
        alert("Enter valid book details!");
        return;
    }

    books.push({
        name,
        author,
        quantity,
        available: quantity
    });

    saveData();
    displayData();
    this.reset();

    alert("Book added successfully!");
});

// Issue books
document.getElementById("issueForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let index = Number(document.getElementById("issueBook").value);
    let student = document.getElementById("studentName").value.trim();

    if (!student || !Number.isInteger(index) || !books[index] ||
        books[index].available <= 0) {
        alert("Please select an available book and enter a student name!");
        return;
    }

    books[index].available--;

    issued.push({
        book: books[index].name,
        student,
        returned: false,
        bookIndex: index
    });

    saveData();
    displayData();
    this.reset();

    alert("Book issued successfully!");
});

// Return books
function returnBook(index) {

    if (issued[index] && !issued[index].returned) {

        issued[index].returned = true;

        let book = books[issued[index].bookIndex];

        if (book) {
            book.available++;
        }

        saveData();
        displayData();

        alert("Book returned successfully!");
    }
}

displayData();
