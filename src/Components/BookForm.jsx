import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
    addNewBook,
    updateExistingBook,
    fetchBooks
} from "../redux/BookSlice";

function BookForm() {
    const dispatch = useDispatch();
    const { id } = useParams();
    const { books, loading, error } = useSelector(
        (state) => state.books
    );
    const isEdit = Boolean(id);

    useEffect(() => {
        if (isEdit && books.length === 0) {
            dispatch(fetchBooks());
        }
    }, [dispatch, isEdit, books.length]);

    const selectedBook = isEdit
        ? books.find((book) => String(book.id) === id)
        : undefined;

    if (isEdit && !selectedBook) {
        return (
            <div>
                <div className={`alert ${loading ? "alert-info" : "alert-danger"}`}>
                    {loading ? "Loading book..." : error || "Book not found."}
                </div>
            </div>
        );
    }

    return (
        <BookEditor
            key={id ?? "new"}
            id={id}
            initialBook={selectedBook}
            loading={loading}
        />
    );
}

function BookEditor({ id, initialBook, loading }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [name, setName] = useState(initialBook?.name ?? "");
    const [author, setAuthor] = useState(initialBook?.author ?? "");
    const [price, setPrice] = useState(initialBook?.price ?? "");
    const [formError, setFormError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        if (!name.trim() || !author.trim() || price === "") {
            setFormError("Please fill in all fields.");
            return;
        }

        if (Number(price) < 0 || !Number.isFinite(Number(price))) {
            setFormError("Please enter a valid price.");
            return;
        }

        const book = {
            name: name.trim(),
            author: author.trim(),
            price: Number(price)
        };

        try {
            if (isEdit) {
                await dispatch(
                    updateExistingBook({
                        id,
                        book
                    })
                ).unwrap();
            } else {
                await dispatch(addNewBook(book)).unwrap();
            }

            navigate("/");
        } catch (error) {
            setFormError(
                typeof error === "string"
                    ? error
                    : "Unable to save the book. Please try again."
            );
        }
    };

    return (
        <div>
            <div className="card shadow">

                <div className="card-header bg-dark text-white">
                    <h4 className="mb-0">
                        {isEdit ? "Update Book" : "Add New Book"}
                    </h4>
                </div>

                <div className="card-body">

                    {formError && (
                        <div className="alert alert-danger">
                            {formError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label className="form-label">
                                Book Name
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter book name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Author
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter author name"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Price
                            </label>

                            <input
                                type="number"
                                className="form-control"
                                placeholder="Enter price"
                                min="0"
                                step="0.01"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>

                        <div className="d-flex gap-2">

                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={loading}
                            >
                                {loading
                                    ? "Saving..."
                                    : isEdit
                                        ? "Update Book"
                                        : "Add Book"}
                            </button>

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => navigate("/")}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>
            </div>
        </div>
    );
}

export default BookForm;