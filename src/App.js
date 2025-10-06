import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://127.0.0.1:8000';

function App() {
    const [resource, setResource] = useState('books');
    const [items, setItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [authors, setAuthors] = useState({});
    const [publishers, setPublishers] = useState({});

    // Fetch authors and publishers for mapping
    useEffect(() => {
        fetchAuthors();
        fetchPublishers();
    }, []);

    // Fetch all items when resource changes
    useEffect(() => {
        fetchItems();
        setSelectedItem(null);
    }, [resource]);

    const fetchAuthors = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/authors/`);
            if (response.ok) {
                const data = await response.json();
                const authorsMap = {};
                data.forEach(author => {
                    authorsMap[author.id] = author.name;
                });
                setAuthors(authorsMap);
            }
        } catch (err) {
            console.error('Error fetching authors:', err);
        }
    };

    const fetchPublishers = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/publishers/`);
            if (response.ok) {
                const data = await response.json();
                const publishersMap = {};
                data.forEach(publisher => {
                    publishersMap[publisher.id] = {
                        name: publisher.name,
                        country: publisher.country
                    };
                });
                setPublishers(publishersMap);
            }
        } catch (err) {
            console.error('Error fetching publishers:', err);
        }
    };

    const fetchItems = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${API_BASE_URL}/${resource}/`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            // For books, map author_id and publisher_id to names
            if (resource === 'books') {
                const processedBooks = data.map(book => ({
                    ...book,
                    author_name: authors[book.author] || `Author #${book.author}`,
                    publisher_name: publishers[book.publisher]?.name || `Publisher #${book.publisher}`
                }));
                setItems(processedBooks);
            } else {
                setItems(data);
            }
        } catch (err) {
            setError('Failed to fetch data: ' + err.message);
            console.error('Error fetching items:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchItemDetails = async (id) => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${API_BASE_URL}/${resource}/${id}/`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            // Process data based on resource type
            let processedData = data;
            if (resource === 'books') {
                processedData = {
                    ...data,
                    author_name: authors[data.author] || `Author #${data.author}`,
                    publisher_name: publishers[data.publisher]?.name || `Publisher #${data.publisher}`
                };
            } else if (resource === 'authors' && data.books) {
                processedData = {
                    ...data,
                    books: data.books.map(book => ({
                        ...book,
                        publisher_name: publishers[book.publisher]?.name || `Publisher #${book.publisher}`
                    }))
                };
            } else if (resource === 'publishers' && data.books) {
                processedData = {
                    ...data,
                    books: data.books.map(book => ({
                        ...book,
                        author_name: authors[book.author] || `Author #${book.author}`
                    }))
                };
            }

            setSelectedItem(processedData);
        } catch (err) {
            setError('Failed to fetch item details: ' + err.message);
            console.error('Error fetching item details:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleItemClick = (item) => {
        fetchItemDetails(item.id);
    };

    const handleBackToList = () => {
        setSelectedItem(null);
    };

    // Re-fetch items when authors/publishers are loaded
    useEffect(() => {
        if (resource === 'books' && Object.keys(authors).length > 0 && Object.keys(publishers).length > 0) {
            fetchItems();
        }
    }, [authors, publishers]);

    const renderBooksList = () => (
        <div className="items-grid">
            {items.map(book => (
                <div key={book.id} className="item-card" onClick={() => handleItemClick(book)}>
                    <h3>{book.title}</h3>
                    <p><strong>Author:</strong> {book.author_name}</p>
                    <p><strong>Publisher:</strong> {book.publisher_name}</p>
                    <p><strong>Genre:</strong> {book.genre}</p>
                    <p className="price">${book.price}</p>
                    <p className="popularity">Popularity: {book.popularity}</p>
                </div>
            ))}
        </div>
    );

    const renderAuthorsList = () => (
        <div className="items-list">
            {items.map(author => (
                <div key={author.id} className="item-card" onClick={() => handleItemClick(author)}>
                    <h3>{author.name}</h3>
                </div>
            ))}
        </div>
    );

    const renderPublishersList = () => (
        <div className="items-list">
            {items.map(publisher => (
                <div key={publisher.id} className="item-card" onClick={() => handleItemClick(publisher)}>
                    <h3>{publisher.name}</h3>
                    <p><strong>Country:</strong> {publisher.country}</p>
                </div>
            ))}
        </div>
    );

    const renderBookDetails = () => (
        <div className="details-container">
            <div className="details-card">
                <h2>{selectedItem.title}</h2>
                <div className="details-grid">
                    <div className="detail-item">
                        <label>Author:</label>
                        <span>{selectedItem.author_name}</span>
                    </div>
                    <div className="detail-item">
                        <label>Publisher:</label>
                        <span>{selectedItem.publisher_name}</span>
                    </div>
                    <div className="detail-item">
                        <label>Genre:</label>
                        <span>{selectedItem.genre}</span>
                    </div>
                    <div className="detail-item">
                        <label>Price:</label>
                        <span className="price">${selectedItem.price}</span>
                    </div>
                    <div className="detail-item">
                        <label>Popularity:</label>
                        <span>{selectedItem.popularity}</span>
                    </div>
                    {selectedItem.description && (
                        <div className="detail-item full-width">
                            <label>Description:</label>
                            <p className="description">{selectedItem.description}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderAuthorDetails = () => (
        <div className="details-container">
            <div className="details-card">
                <h2>{selectedItem.name}</h2>
                {selectedItem.books && selectedItem.books.length > 0 ? (
                    <>
                        <h3>Books by this author:</h3>
                        <div className="books-list">
                            {selectedItem.books.map(book => (
                                <div key={book.id} className="book-item">
                                    <h4>{book.title}</h4>
                                    <p><strong>Publisher:</strong> {book.publisher_name}</p>
                                    <p><strong>Genre:</strong> {book.genre}</p>
                                    <p><strong>Price:</strong> ${book.price}</p>
                                    <p><strong>Popularity:</strong> {book.popularity}</p>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <p>No books found for this author.</p>
                )}
            </div>
        </div>
    );

    const renderPublisherDetails = () => (
        <div className="details-container">
            <div className="details-card">
                <h2>{selectedItem.name}</h2>
                <p><strong>Country:</strong> {selectedItem.country}</p>

                {selectedItem.books && selectedItem.books.length > 0 ? (
                    <>
                        <h3>Books published by {selectedItem.name}:</h3>
                        <div className="books-list">
                            {selectedItem.books.map(book => (
                                <div key={book.id} className="book-item">
                                    <h4>{book.title}</h4>
                                    <p><strong>Author:</strong> {book.author_name}</p>
                                    <p><strong>Genre:</strong> {book.genre}</p>
                                    <p><strong>Price:</strong> ${book.price}</p>
                                    <p><strong>Popularity:</strong> {book.popularity}</p>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <p>No books found for this publisher.</p>
                )}
            </div>
        </div>
    );

    return (
        <div className="app">
            <header className="app-header">
                <h1>Bookstore Catalog</h1>
                <nav className="navigation">
                    <button
                        className={resource === 'books' ? 'active' : ''}
                        onClick={() => setResource('books')}
                    >
                        Books
                    </button>
                    <button
                        className={resource === 'authors' ? 'active' : ''}
                        onClick={() => setResource('authors')}
                    >
                        Authors
                    </button>
                    <button
                        className={resource === 'publishers' ? 'active' : ''}
                        onClick={() => setResource('publishers')}
                    >
                        Publishers
                    </button>
                </nav>
            </header>

            <main className="app-main">
                {error && (
                    <div className="error-message">
                        {error}
                        <button onClick={fetchItems} className="retry-btn">Retry</button>
                    </div>
                )}

                {loading && (
                    <div className="loading">Loading...</div>
                )}

                {!loading && !error && (
                    <>
                        {!selectedItem ? (
                            <div className="list-container">
                                <h2>
                                    {resource === 'books' && 'All Books'}
                                    {resource === 'authors' && 'All Authors'}
                                    {resource === 'publishers' && 'All Publishers'}
                                </h2>
                                <p className="items-count">{items.length} items found</p>

                                {resource === 'books' && renderBooksList()}
                                {resource === 'authors' && renderAuthorsList()}
                                {resource === 'publishers' && renderPublishersList()}
                            </div>
                        ) : (
                            <div className="details-view">
                                <button onClick={handleBackToList} className="back-btn">
                                    ← Back to list
                                </button>

                                {resource === 'books' && renderBookDetails()}
                                {resource === 'authors' && renderAuthorDetails()}
                                {resource === 'publishers' && renderPublisherDetails()}
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default App;