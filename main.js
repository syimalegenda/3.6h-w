import { getBooks, createBook, updateBook, deleteBook } from './api.js';

const isReadSelect = document.querySelector('#isRead');
const searchInput = document.querySelector('#search');
const sortBySelect = document.querySelector('#sortBy');
const orderSelect = document.querySelector('#order');
const list = document.querySelector('.books');
const emptyMsg = document.querySelector('.empty-msg');
const loadMoreBtn = document.querySelector('.load-more');
const form = document.querySelector('form');

let page = 1;
const limit = 5;

const getQueries = () => {
  const params = new URLSearchParams();
  params.append('limit', limit);
  params.append('page', page);

  if (searchInput.value) {
    params.append('search', searchInput.value);
  }
  if (sortBySelect.value) {
    params.append('sortBy', sortBySelect.value);
    params.append('order', orderSelect.value);
  }
  if (isReadSelect.value) {
    params.append('isRead', isReadSelect.value);
  }

  return params.toString();
};

const renderBook = (book) => {
  const li = document.createElement('li');
  li.innerHTML = `
    <div class="book-info">
      <h3>${book.title}</h3>
      <p>${book.author}, ${book.year} г. — <span class="status">${book.isRead ? 'прочитана' : 'не прочитана'}</span></p>
    </div>
    <div class="card-actions">
      <button class="toggle-btn">${book.isRead ? 'Не прочитана' : 'Прочитана'}</button>
      <button class="delete-btn">Удалить</button>
    </div>
  `;

  const toggleBtn = li.querySelector('.toggle-btn');
  const statusSpan = li.querySelector('.status');

  toggleBtn.addEventListener('click', async () => {
    try {
      const updated = await updateBook(book.id, {
        isRead: !book.isRead
      });
      book.isRead = updated.isRead;
      statusSpan.textContent = book.isRead ? 'прочитана' : 'не прочитана';
      toggleBtn.textContent = book.isRead ? 'Не прочитана' : 'Прочитана';
    } catch (error) {
      console.warn('Не удалось обновить статус:', error.message);
    }
  });

  li.querySelector('.delete-btn').addEventListener('click', async () => {
    try {
      await deleteBook(book.id);
      li.remove();
    } catch (error) {
      console.warn('Ошибка при удалении:', error.message);
    }
  });

  return li;
};

const loadBooks = async (more = false) => {
  if (!more) {
    page = 1;
    list.innerHTML = '';
  }

  const queries = getQueries();

  try {
    const books = await getBooks(queries);
    
    if (books.length === 0 && !more) {
      emptyMsg.hidden = false;
    } else {
      emptyMsg.hidden = true;
    }

    books.forEach((item) => {
      list.append(renderBook(item));
    });

    loadMoreBtn.hidden = books.length < limit;
  } catch (error) {
    console.warn('Ошибка загрузки:', error.message);
  }
};

[isReadSelect, searchInput, sortBySelect].forEach((item) => {
  item.addEventListener('change', () => {
    loadBooks();
  });
});

loadMoreBtn.addEventListener('click', () => {
  page++;
  loadBooks(true);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form));

  const newBook = {
    title: data.title,
    author: data.author,
    year: Number(data.year),
    isRead: Boolean(data.isRead)
  };

  try {
    const created = await createBook(newBook);
    emptyMsg.hidden = true;
    list.prepend(renderBook(created));
    form.reset();
  } catch (error) {
    console.warn('Ошибка при добавлении:', error.message);
  }
});

loadBooks();
