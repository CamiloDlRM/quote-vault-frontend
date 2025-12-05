import { useState, useEffect } from 'react'
import { Heart, Plus, X, TrendingUp, BookOpen, Sparkles, RefreshCw, Filter } from 'lucide-react'

// Get API URL from environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function App() {
  const [quotes, setQuotes] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [filterCategory, setFilterCategory] = useState('')
  const [sortBy, setSortBy] = useState('recent')

  const [newQuote, setNewQuote] = useState({
    text: '',
    author: '',
    category: 'Inspiration'
  })

  // Fetch quotes
  const fetchQuotes = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filterCategory) params.append('category', filterCategory)
      if (sortBy) params.append('sortBy', sortBy)

      const response = await fetch(`${API_URL}/api/quotes?${params}`)
      const data = await response.json()

      if (data.success) {
        setQuotes(data.data)
        setError('')
      } else {
        setError('Failed to fetch quotes')
      }
    } catch (err) {
      setError('Error connecting to API: ' + err.message)
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/stats`)
      const data = await response.json()
      if (data.success) {
        setStats(data.data)
      }
    } catch (err) {
      console.error('Stats fetch error:', err)
    }
  }

  useEffect(() => {
    fetchQuotes()
    fetchStats()
  }, [filterCategory, sortBy])

  // Add quote
  const handleAddQuote = async (e) => {
    e.preventDefault()

    if (!newQuote.text || !newQuote.author) {
      setError('Text and author are required')
      return
    }

    try {
      const response = await fetch(`${API_URL}/api/quotes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newQuote)
      })

      const data = await response.json()

      if (data.success) {
        setQuotes([data.data, ...quotes])
        setNewQuote({ text: '', author: '', category: 'Inspiration' })
        setShowAddForm(false)
        setError('')
        fetchStats()
      } else {
        setError(data.error || 'Failed to add quote')
      }
    } catch (err) {
      setError('Error adding quote: ' + err.message)
    }
  }

  // Like quote
  const handleLike = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/quotes/${id}/like`, {
        method: 'PUT'
      })

      const data = await response.json()

      if (data.success) {
        setQuotes(quotes.map(q => q.id === id ? data.data : q))
        fetchStats()
      }
    } catch (err) {
      console.error('Like error:', err)
    }
  }

  // Delete quote
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this quote?')) return

    try {
      const response = await fetch(`${API_URL}/api/quotes/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (data.success) {
        setQuotes(quotes.filter(q => q.id !== id))
        fetchStats()
      }
    } catch (err) {
      console.error('Delete error:', err)
    }
  }

  const categories = stats?.categories || ['Inspiration', 'Life', 'Motivation', 'Success']

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="w-12 h-12 text-purple-600" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Quote Vault
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Your collection of motivational quotes
          </p>
          <p className="text-sm text-gray-500 mt-2">
            API: {API_URL}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-2 text-purple-600 mb-1">
                <BookOpen className="w-5 h-5" />
                <span className="text-sm font-medium">Total Quotes</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalQuotes}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-2 text-pink-600 mb-1">
                <Heart className="w-5 h-5" />
                <span className="text-sm font-medium">Total Likes</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalLikes}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <Sparkles className="w-5 h-5" />
                <span className="text-sm font-medium">Categories</span>
              </div>
              <p className="text-3xl font-bold">{stats.categories.length}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="flex items-center gap-2 text-orange-600 mb-1">
                <TrendingUp className="w-5 h-5" />
                <span className="text-sm font-medium">Most Liked</span>
              </div>
              <p className="text-xl font-bold truncate">{stats.mostLiked?.likes || 0}</p>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-md"
          >
            <Plus className="w-5 h-5" />
            Add Quote
          </button>

          <button
            onClick={() => { fetchQuotes(); fetchStats(); }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-md"
          >
            <RefreshCw className="w-5 h-5" />
            Refresh
          </button>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-600" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="recent">Most Recent</option>
            <option value="likes">Most Liked</option>
          </select>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Add New Quote</h2>
            <form onSubmit={handleAddQuote} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Quote Text *</label>
                <textarea
                  value={newQuote.text}
                  onChange={(e) => setNewQuote({ ...newQuote, text: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  rows="3"
                  placeholder="Enter the quote..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Author *</label>
                <input
                  type="text"
                  value={newQuote.author}
                  onChange={(e) => setNewQuote({ ...newQuote, author: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  placeholder="Author name..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={newQuote.category}
                  onChange={(e) => setNewQuote({ ...newQuote, category: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Add Quote
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <RefreshCw className="w-12 h-12 animate-spin mx-auto text-purple-600" />
            <p className="text-gray-600 mt-4">Loading quotes...</p>
          </div>
        )}

        {/* Quotes Grid */}
        {!loading && quotes.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">No quotes found</p>
            <p className="text-gray-500">Add your first quote to get started!</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {quotes.map((quote) => (
            <div
              key={quote.id}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow relative"
            >
              <button
                onClick={() => handleDelete(quote.id)}
                className="absolute top-4 right-4 text-gray-400 hover:text-red-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-4">
                <span className="inline-block bg-purple-100 text-purple-700 text-xs px-3 py-1 rounded-full font-medium">
                  {quote.category}
                </span>
              </div>

              <blockquote className="text-gray-800 text-lg mb-4 italic">
                "{quote.text}"
              </blockquote>

              <p className="text-gray-600 font-medium mb-4">
                — {quote.author}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleLike(quote.id)}
                  className="flex items-center gap-2 text-pink-600 hover:text-pink-700 transition-colors"
                >
                  <Heart className="w-5 h-5 fill-current" />
                  <span className="font-medium">{quote.likes}</span>
                </button>
                <span className="text-xs text-gray-400">
                  {new Date(quote.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
