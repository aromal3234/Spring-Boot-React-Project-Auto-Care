
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getAllBooks,
  createBook,
  deleteBook,
  updateBook,
} from "../Services/BookService";

// Fetch all books
export const fetchBooks = createAsyncThunk(
  "books/fetchBooks",
  async () => {
    const response = await getAllBooks();
    return response.data;
  }
);

// Add book
export const addNewBook = createAsyncThunk(
  "books/addNewBook",
  async (book) => {
    const response = await createBook(book);
    return response.data;
  }
);

// Delete book
export const deleteExistingBook = createAsyncThunk(
  "books/deleteExistingBook",
  async (id) => {
    await deleteBook(id);
    return id;
  }
);

// Update book
export const updateExistingBook = createAsyncThunk(
  "books/updateExistingBook",
  async ({ id, book }) => {
    const response = await updateBook(id, book);
    return response.data;
  }
);

const initialState = {
  books: [],
  loading: false,
  error: null,
};

const bookSlice = createSlice({
  name: "books",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // ADD
      .addCase(addNewBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addNewBook.fulfilled, (state, action) => {
        state.loading = false;
        state.books.push(action.payload);
      })
      .addCase(addNewBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // DELETE
      .addCase(deleteExistingBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExistingBook.fulfilled, (state, action) => {
        state.loading = false;
        state.books = state.books.filter(
          (book) => book.id !== action.payload
        );
      })
      .addCase(deleteExistingBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // UPDATE
      .addCase(updateExistingBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExistingBook.fulfilled, (state, action) => {
        state.loading = false;

        state.books = state.books.map((book) =>
          book.id === action.payload.id ? action.payload : book
        );
      })
      .addCase(updateExistingBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default bookSlice.reducer;
