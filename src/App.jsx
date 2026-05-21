import { useEffect, useState } from 'react'
import './App.css'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:3000'

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')
  const [authMode, setAuthMode] = useState('sign-in')

  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: ''
  })

  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [editingBookId, setEditingBookId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    image: '',
    notes: '',
    category: '',
    rating: ''
  })

  const defaultCategories = [
    'Self Development',
    'Finance',
    'Novel',
    'Programming'
  ]

  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
  }, [])

  useEffect(() => {
    if (token) {
      fetchBooks()
      fetchCategories()
    }
  }, [token])

  const fetchBooks = async () => {
    const response = await fetch(`${API_URL}/books`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()
    setBooks(data)
  }

  const fetchCategories = async () => {
    const response = await fetch(`${API_URL}/categories`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    let data = await response.json()

    if (data.length === 0) {
      const createdCategories = []

      for (const categoryName of defaultCategories) {
        const createResponse = await fetch(`${API_URL}/categories`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: categoryName
          })
        })

        const createdCategory = await createResponse.json()
        createdCategories.push(createdCategory)
      }

      data = createdCategories
    }

    setCategories(data)
  }

  const handleAuthChange = (event) => {
    setAuthForm({
      ...authForm,
      [event.target.name]: event.target.value
    })
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()

    const response = await fetch(`${API_URL}/auth/${authMode}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(authForm)
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.message || 'Authentication failed')
      return
    }

    setToken(data.token)
    setUser(data.user)

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))

    setAuthForm({
      username: '',
      email: '',
      password: ''
    })
  }

  const handleLogout = () => {
    setUser(null)
    setToken('')
    setBooks([])
    setCategories([])
    setEditingBookId(null)

    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  const handleBookChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
  }

  const handleAddOrUpdateBook = async (event) => {
    event.preventDefault()

    const url = editingBookId
      ? `${API_URL}/books/${editingBookId}`
      : `${API_URL}/books`

    const method = editingBookId ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.message || data.error || 'Something went wrong')
      return
    }

    setFormData({
      title: '',
      author: '',
      image: '',
      notes: '',
      category: '',
      rating: ''
    })

    setEditingBookId(null)
    fetchBooks()
  }

  const handleEditBook = (book) => {
    const categoryId =
      typeof book.category === 'object'
        ? book.category._id
        : book.category

    setEditingBookId(book._id)

    setFormData({
      title: book.title || '',
      author: book.author || '',
      image: book.image || '',
      notes: book.notes || '',
      category: categoryId || '',
      rating: book.rating || ''
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  const handleDeleteBook = async (bookId) => {
    const response = await fetch(`${API_URL}/books/${bookId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (!response.ok) {
      alert('Delete failed')
      return
    }

    fetchBooks()
  }

  const getCategoryName = (bookCategory) => {
    if (!bookCategory) {
      return 'No Category'
    }

    if (typeof bookCategory === 'object') {
      return bookCategory.name
    }

    const category = categories.find((cat) => cat._id === bookCategory)

    return category ? category.name : 'No Category'
  }

  const handleSearch = () => {
    setActiveSearch(search)
  }

  const handleClearSearch = () => {
    setSearch('')
    setActiveSearch('')
  }

  const filteredBooks = books.filter((book) => {
    return book.title
      .toLowerCase()
      .includes(activeSearch.toLowerCase())
  })

  if (!user) {
    return (
      <div className="app">
        <h1>Book Notes</h1>

        <form onSubmit={handleAuthSubmit}>
          <h2>{authMode === 'sign-in' ? 'Log In' : 'Sign Up'}</h2>

          {authMode === 'sign-up' && (
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={authForm.username}
              onChange={handleAuthChange}
              required
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={authForm.email}
            onChange={handleAuthChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={authForm.password}
            onChange={handleAuthChange}
            required
          />

          <button type="submit">
            {authMode === 'sign-in' ? 'Log In' : 'Sign Up'}
          </button>

          <button
            type="button"
            onClick={() =>
              setAuthMode(authMode === 'sign-in' ? 'sign-up' : 'sign-in')
            }
          >
            {authMode === 'sign-in'
              ? 'Create new account'
              : 'Already have an account? Log In'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="app">
      <nav>
        <h1>Book Notes</h1>

        <p>Welcome, {user.username || user.email}</p>

        <button onClick={handleLogout}>Log Out</button>
      </nav>

      <div
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px'
        }}
      >
        <input
          type="text"
          placeholder="Search books..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <button type="button" onClick={handleSearch}>
          Search
        </button>

        <button type="button" onClick={handleClearSearch}>
          Clear
        </button>
      </div>

      <form onSubmit={handleAddOrUpdateBook}>
        <input
          type="text"
          name="title"
          placeholder="Book title"
          value={formData.title}
          onChange={handleBookChange}
          required
        />

        <input
          type="text"
          name="author"
          placeholder="Author"
          value={formData.author}
          onChange={handleBookChange}
          required
        />

        <input
          type="text"
          name="image"
          placeholder="Image URL"
          value={formData.image}
          onChange={handleBookChange}
        />

        <textarea
          name="notes"
          placeholder="Notes"
          value={formData.notes}
          onChange={handleBookChange}
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleBookChange}
          required
        >
          <option value="">Select Category</option>

          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="rating"
          placeholder="Rating"
          value={formData.rating}
          onChange={handleBookChange}
        />

        <button type="submit">
          {editingBookId ? 'Update Book' : 'Add Book'}
        </button>

        {editingBookId && (
          <button
            type="button"
            onClick={() => {
              setEditingBookId(null)
              setFormData({
                title: '',
                author: '',
                image: '',
                notes: '',
                category: '',
                rating: ''
              })
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <div className="books">
        {filteredBooks.map((book) => (
          <div className="book-card" key={book._id}>
            {book.image && (
              <img src={book.image} alt={book.title} />
            )}

            <h2>{book.title}</h2>
            <p>Author: {book.author}</p>
            <p>Category: {getCategoryName(book.category)}</p>
            <p>Rating: {book.rating}</p>
            <p>{book.notes}</p>

            <button onClick={() => handleEditBook(book)}>
              Edit
            </button>

            <button onClick={() => handleDeleteBook(book._id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App