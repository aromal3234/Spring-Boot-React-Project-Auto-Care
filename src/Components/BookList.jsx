import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import {
    fetchBooks,
    deleteExistingBook
} from "../redux/BookSlice";

function BookList() {

    const dispatch = useDispatch();

    const { books, loading, error } = useSelector(
        (state) => state.books
    );

    useEffect(() => {
        dispatch(fetchBooks());
    }, [dispatch]);

    const handleDelete = (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this book?"
        );

        if (confirmDelete) {
            dispatch(deleteExistingBook(id));
        }
    };

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Book Management</h2>
            </div>

            {loading && (
                <div className="alert alert-info">
                    Loading books...
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && books.length === 0 && !error && (
                <div className="alert alert-warning">
                    No books available. Add your first book!
                </div>
            )}

            {books.length > 0 && (
                <div className="table-responsive">
                    <table className="table table-bordered table-striped table-hover">

                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Book Name</th>
                                <th>Author</th>
                                <th>Price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {books.map((book) => (
                                <tr key={book.id}>
                                    <td>{book.id}</td>
                                    <td>{book.name}</td>
                                    <td>{book.author}</td>
                                    <td>₹{book.price}</td>

                                    <td>
                                        <Link
                                            to={`/edit/${book.id}`}
                                            className="btn btn-warning btn-sm me-2"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(book.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

        </div>
    );
}

export default BookList;