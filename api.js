const API = 'https://6b35ebbdd5933dcd559cbeb6' + '.mockapi.io/books';

const request = async (url, method = 'GET', body) => {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  
  if (!response.ok) {
    const error = new Error(`Ошибка ${response.status}`);
    error.status = response.status;
    throw error;
  }
  
  return response.json();
};

export const getBooks = async (query) => {
  try {
    return await request(`${API}?${query}`);
  } catch (error) {
    if (error.status === 404) return [];
    throw error;
  }
};

export const createBook = (book) => request(API, 'POST', book);
export const updateBook = (id, book) => request(`${API}/${id}`, 'PUT', book);
export const deleteBook = (id) => request(`${API}/${id}`, 'DELETE');
