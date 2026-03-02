const titleInput = document.getElementById("bookTitle");
const authorInput = document.getElementById("author");
const genreInput = document.getElementById("genre");
const pagesInput = document.getElementById("pages");

const addBtn = document.getElementById("addBtn");
const list = document.getElementById("list");
const filterInput = document.getElementById("filterInput");
const sortSelect = document.getElementById("sortSelect");
const statsDiv = document.getElementById("stats");

let editId = null;

/* ===== LocalStorage ===== */

function getData(){
    return JSON.parse(localStorage.getItem("books")) || [];
}

function saveData(data){
    localStorage.setItem("books", JSON.stringify(data));
}

/* ===== Render list ===== */

function render(){

    let data = getData();

    /* Filter */
    const filterText = filterInput?.value?.toLowerCase() || "";

    if(filterText){
        data = data.filter(book =>
            book.bookTitle.toLowerCase().includes(filterText)
        );
    }

    /* Sort */
    const sortValue = sortSelect.value;

    if(sortValue){
        data.sort((a,b)=>{

            if(typeof a[sortValue] === "number"){
                return a[sortValue] - b[sortValue];
            }

            return String(a[sortValue])
            .localeCompare(String(b[sortValue]));
        });
    }

    list.innerHTML = "";

    /* Display books */
    data.forEach(book => {

        const li = document.createElement("li");

        const favoriteText = book.favorite ? "⭐ Favorite" : "No Favorite";

        li.innerHTML = `
        <div>
        <strong>${book.bookTitle}</strong><br>
        ${book.author || ""}<br>
        ${book.genre ? book.genre : ""} 
        ${book.pages ? " | " + book.pages + " pages" : ""}
        <br>
        ${favoriteText}
        </div>

        <div>
        <button onclick="toggleFavorite('${book.id}')">Favorite</button>
        <button onclick="editItem('${book.id}')">Edit</button>
        <button onclick="deleteItem('${book.id}')">Delete</button>
        </div>
        `;

        list.appendChild(li);
    });

    renderStats();
}

/* ===== Add book ===== */

addBtn.addEventListener("click", ()=>{

    const bookTitle = titleInput.value.trim();
    const author = authorInput.value.trim();
    const genre = genreInput.value.trim();
    const pages = Number(pagesInput.value);

    if(!bookTitle) return;

    let data = getData();

    if(editId){

        data = data.map(item =>
            item.id === editId
            ? {...item, bookTitle, author, genre, pages}
            : item
        );

        editId = null;

    }else{

        data.push({
            id: crypto.randomUUID(),
            bookTitle,
            author,
            genre,
            pages,
            favorite:false
        });
    }

    saveData(data);

    titleInput.value="";
    authorInput.value="";
    genreInput.value="";
    pagesInput.value="";

    render();
});

/* ===== Delete ===== */

function deleteItem(id){
    const data = getData().filter(book => book.id !== id);
    saveData(data);
    render();
}

/* ===== Edit ===== */

function editItem(id){

    const book = getData().find(b => b.id === id);

    if(!book) return;

    titleInput.value = book.bookTitle;
    authorInput.value = book.author;
    genreInput.value = book.genre;
    pagesInput.value = book.pages;

    editId = id;
}

/* ===== Favorite ===== */

function toggleFavorite(id){

    const data = getData().map(book => {

        if(book.id === id){
            return {...book, favorite: !book.favorite};
        }

        return book;
    });

    saveData(data);
    render();
}

/* ===== Statistics ===== */

function renderStats(){

    const data = getData();

    const totalPages = data.reduce((sum,book)=>{
        return sum + (book.pages || 0);
    },0);

    statsDiv.innerHTML = `
    Total Books: ${data.length}<br>
    Total Pages: ${totalPages}
    `;
}

/* ===== Filter & Sort events ===== */

filterInput?.addEventListener("input", render);
sortSelect?.addEventListener("change", render);

/* Delete all */

function clearAll(){
    localStorage.removeItem("books");
    render();
}

/* First render */
render();