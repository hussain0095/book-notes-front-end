import { useEffect, useState } from 'react'

function App() {
  const [books, setBooks] = useState([])
  const [selectedBookId, setSelectedBookId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    image: '',
    notes: '',
    rating: ''
  })

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
  }

  const getBooks = async () => {
    const response = await fetch('http://localhost:3000/books')
    const data = await response.json()
    setBooks(data)
  }

  useEffect(() => {
    getBooks()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (selectedBookId) {
      await fetch(`http://localhost:3000/books/${selectedBookId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      setSelectedBookId(null)
    } else {
      await fetch('http://localhost:3000/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
    }

    setFormData({
      title: '',
      author: '',
      image: '',
      notes: '',
      rating: ''
    })

    getBooks()
  }

  const handleDelete = async (bookId) => {
    await fetch(`http://localhost:3000/books/${bookId}`, {
      method: 'DELETE'
    })

    getBooks()
  }

  const handleEdit = (book) => {
    setFormData({
      title: book.title,
      author: book.author,
      image: book.image,
      notes: book.notes,
      rating: book.rating
    })

    setSelectedBookId(book._id)
  }

  return (
    <main className="app">
      <section className="hero">
        <p className="tagline">Your personal reading space</p>
        <h1>Book Notes</h1>
        <p className="subtitle">
          Save your books, write your thoughts, and keep your reading journey organized.
        </p>
      </section>

      <section className="card">
        <h2>{selectedBookId ? 'Edit Book' : 'Add a New Book'}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Book title"
            value={formData.title}
            onChange={handleChange}
          />

          <input
            type="text"
            name="author"
            placeholder="Author name"
            value={formData.author}
            onChange={handleChange}
          />

          <input
            type="text"
            name="image"
            placeholder="Book image URL"
            value={formData.image}
            onChange={handleChange}
          />

          <textarea
            name="notes"
            placeholder="Write your notes..."
            value={formData.notes}
            onChange={handleChange}
          ></textarea>

          <input
            type="number"
            name="rating"
            placeholder="Rating out of 5"
            value={formData.rating}
            onChange={handleChange}
          />

          <button>{selectedBookId ? 'Update Book' : 'Add Book'}</button>
        </form>
      </section>

      <section className="books-container">
        {books.map((book) => (
          <div className="book-card" key={book._id}>
            <img src={book.image} alt={book.title} />

            <h3>{book.title}</h3>
            <p>{book.author}</p>
            <p>{book.notes}</p>
            <span>⭐ {book.rating}</span>

            <button onClick={() => handleEdit(book)}>
              Edit
            </button>

            <button onClick={() => handleDelete(book._id)}>
              Delete
            </button>
          </div>
        ))}
      </section>
    </main>
  )
}

export default App