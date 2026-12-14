import { useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'https://dummyjson.com/recipes?limit=12'

const locations = {
  'Boys Hostels': [
    'Alfred Nobel Hostel',
    'Archimedie Hostel',
    'Aristotle Hostel',
    'Armstrong Hostel',
    'Franklin Hostel'
  ],
  'Girls Hostels': [
    'PI Hostel',
    'NGH Hostel',
    'Colombus Hostel',
    'IBN Hostel'
  ],
  'Academic Blocks': [
    'Turing Block (CSE)',
    'Galileo Block',
    'Exploretorium',
    'Newton Block',
    'Sportorium'
  ]
}

const products = [
  { name: 'Classic Maggi', price: 50, emoji: '🍜', description: 'Classic masala noodles', category: 'Late Night Maggi', outlet: 'Tuck Shop' },
  { name: 'Veg Burger', price: 70, emoji: '🍔', description: 'Crispy patty with fresh veggies', category: 'Burgers & Meals', outlet: 'Punjab 13' },
  { name: 'Chicken Burger', price: 99, emoji: '🍗', description: 'Juicy grilled chicken patty', category: 'Burgers & Meals', outlet: 'Punjab 13' },
  { name: 'Chocolate Shake', price: 90, emoji: '🍫', description: 'Thick and creamy chocolate shake', category: 'Shakes & Drinks', outlet: 'Healthy Wave' },
  { name: 'Oreo Shake', price: 95, emoji: '🍪', description: 'Loaded with crushed Oreo cookies', category: 'Shakes & Drinks', outlet: 'Healthy Wave' },
  { name: 'Egg Roll', price: 60, emoji: '🥚', description: 'Spicy egg wrap with onions', category: 'Kathi Rolls', outlet: 'Healthy Wave' },
  { name: 'Notebook (200 pg)', price: 40, emoji: '📓', description: 'Ruled notebook, spiral bound', category: 'Stationery & Print', outlet: 'Tuck Shop' },
  { name: 'Xerox / Printout (per page)', price: 2, emoji: '🖨️', description: 'Black & white printout per page', category: 'Stationery & Print', outlet: 'Tuck Shop' },
  { name: 'Cheese Maggi', price: 70, emoji: '🧀', description: 'Creamy cheesy Maggi', category: 'Late Night Maggi', outlet: 'Tuck Shop' },
  { name: 'Masala Maggi', price: 60, emoji: '🍜', description: 'Spicy campus favourite', category: 'Late Night Maggi', outlet: 'Tuck Shop' },
  { name: 'Kulhad Chai', price: 30, emoji: '☕', description: 'Hot chai in a kulhad', category: 'Chai & Coffee', outlet: 'Chai Nagri' },
  { name: 'Cold Coffee', price: 80, emoji: '🥤', description: 'Chilled creamy coffee', category: 'Chai & Coffee', outlet: 'Chai Nagri' },
  { name: 'Paneer Roll', price: 90, emoji: '🌯', description: 'Spicy paneer wrap', category: 'Kathi Rolls', outlet: 'Healthy Wave' }
]

const outlets = [
  ['Punjab 13', '🍕', '15–20 min', '★ 4.6', 'North Indian, Chinese, Pastas', '₹50 minimum', 'red-bg'],
  ['Chai Nagri', '☕', '10–15 min', '★ 4.8', 'Kulhad Chai, Bun Maska, Samosa', '₹30 minimum', 'brown-bg'],
  ['Healthy Wave', '🌯', '20–25 min', '★ 4.5', 'Paneer, Egg & Chicken Rolls', '₹60 minimum', 'green-bg'],
  ['Tuck Shop', '🌙', '15 min', '★ 4.7', 'Biscuits, Chips, Midnight Maggi', 'Open till 2 AM', 'blue-bg']
]

const categories = [
  'Chai & Coffee',
  'Kathi Rolls',
  'Late Night Maggi',
  'Burgers & Meals',
  'Shakes & Drinks',
  'Stationery & Print'
]

function App() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [location, setLocation] = useState(locations['Boys Hostels'][0])
  const [category, setCategory] = useState('All')
  const [outletFilter, setOutletFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('default')
  const [selectedProduct, setSelectedProduct] = useState(null)

  const [cart, setCart] = useState(() =>
    JSON.parse(sessionStorage.getItem('chitkaraEatsCart') || '{}')
  )

  const [cartOpen, setCartOpen] = useState(false)
  const [student, setStudent] = useState(null)
  const [toast, setToast] = useState('')

  // API states
  const [apiRecipes, setApiRecipes] = useState([])
  const [apiLoading, setApiLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    const savedStudent = JSON.parse(
      sessionStorage.getItem('chitkaraEatsStudent') || 'null'
    )
    setStudent(savedStudent)
  }, [])

  useEffect(() => {
    sessionStorage.setItem('chitkaraEatsCart', JSON.stringify(cart))
  }, [cart])

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 350)

    return () => clearTimeout(timer)
  }, [search])

  // Fetch recipes from external API
  async function fetchRecipes() {
    try {
      setApiLoading(true)
      setApiError('')

      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to load recipes. Please try again.')
      }

      const data = await response.json()

      if (!Array.isArray(data.recipes)) {
        throw new Error('Invalid recipe data received.')
      }

      setApiRecipes(data.recipes)
    } catch (error) {
      setApiError(error.message || 'Something went wrong.')
    } finally {
      setApiLoading(false)
    }
  }

  useEffect(() => {
    fetchRecipes()
  }, [])

  // Filter and sort local products
  const filteredProducts = useMemo(() => {
    let result = [...products]
    const q = debouncedSearch.toLowerCase().trim()

    if (q) {
      result = result.filter(product =>
        `${product.name} ${product.description} ${product.category} ${product.outlet}`
          .toLowerCase()
          .includes(q)
      )
    }

    if (category !== 'All') {
      result = result.filter(product => product.category === category)
    }

    if (outletFilter !== 'All') {
      result = result.filter(product => product.outlet === outletFilter)
    }

    if (sortOrder === 'low') {
      result.sort((a, b) => a.price - b.price)
    } else if (sortOrder === 'high') {
      result.sort((a, b) => b.price - a.price)
    }

    return result
  }, [debouncedSearch, category, outletFilter, sortOrder])

  const cartCount = Object.values(cart).reduce(
    (sum, item) => sum + item.qty,
    0
  )

  const subtotal = Object.values(cart).reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  )

  const discount = subtotal >= 150 ? 20 : 0
  const total = subtotal - discount

  function showToast(message) {
    setToast(message)
    setTimeout(() => setToast(''), 1600)
  }

  function addToCart(name, price) {
    setCart(oldCart => ({
      ...oldCart,
      [name]: {
        price,
        qty: (oldCart[name]?.qty || 0) + 1
      }
    }))

    showToast(`${name} added to cart ✓`)
  }

  function changeQty(name, amount) {
    setCart(oldCart => {
      const item = oldCart[name]

      if (!item) return oldCart

      const qty = item.qty + amount
      const next = { ...oldCart }

      if (qty <= 0) {
        delete next[name]
      } else {
        next[name] = { ...item, qty }
      }

      return next
    })
  }

  function clearFilters() {
    setSearch('')
    setDebouncedSearch('')
    setCategory('All')
    setOutletFilter('All')
    setSortOrder('default')
  }

  function logout() {
    sessionStorage.removeItem('chitkaraEatsLoggedIn')
    sessionStorage.removeItem('chitkaraEatsStudent')
    setStudent(null)
    showToast('Logged out')
  }

  function goToCheckout() {
    if (!cartCount) {
      alert('Your cart is empty!')
      return
    }

    sessionStorage.setItem('chitkaraEatsDeliveryLocation', location)
    navigate('/checkout')
    setCartOpen(false)
  }

  return (
    <>
      {/* NAVBAR */}
      <header className="navbar">
        <div className="container nav">
          <a className="logo" href="#">
            Chitkara<span>Eats</span>
          </a>

          <div className="location">
            📍 <span>Deliver to:</span>

            <select
              value={location}
              onChange={e => {
                setLocation(e.target.value)
                showToast(`Delivery location: ${e.target.value}`)
              }}
            >
              {Object.entries(locations).map(([group, items]) => (
                <optgroup label={group} key={group}>
                  {items.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="account">
            <span>{student ? `👤 ${student.name}` : 'Student'}</span>
            <button type="button" onClick={logout}>Logout</button>
          </div>

          <div className="search">
            <span className="search-icon">⌕</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search Maggi, Coffee, Rolls..."
            />
          </div>

          <button
            className="cart"
            type="button"
            onClick={() => setCartOpen(true)}
          >
            🛒 Cart ({cartCount})
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge">
              EXCLUSIVE TO CHITKARA PUNJAB CAMPUS
            </span>

            <h1>
              Late night cravings? We deliver right to your hostel gate.
            </h1>

            <p>
              Order your favourite food, drinks and study essentials
              from campus outlets without leaving your hostel.
            </p>

            <div className="actions">
              <a className="btn primary" href="#menu">Order Now →</a>
              <a className="btn outline" href="#outlets">Explore Outlets</a>
            </div>

            <div className="stats">
              <div className="stat">
                <strong>15–20 min</strong>
                <small>Average Delivery</small>
              </div>
              <div className="stat">
                <strong>10+</strong>
                <small>Campus Outlets</small>
              </div>
              <div className="stat">
                <strong>24 Hr</strong>
                <small>Square One Open</small>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="food-circle">🍔</div>
            <div className="float f1">⚡ Fast Campus Delivery</div>
            <div className="float f2">🎓 Student Friendly Prices</div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Quick Categories</h2>
              <p>Find exactly what you are craving</p>
            </div>
            <a className="red-link" href="#menu">See All</a>
          </div>

          <div className="categories">
            {[
              ['☕', 'Chai & Coffee'],
              ['🌯', 'Kathi Rolls'],
              ['🍜', 'Late Night Maggi'],
              ['🍔', 'Burgers & Meals'],
              ['🥤', 'Shakes & Drinks'],
              ['📝', 'Stationery & Print']
            ].map(([emoji, name]) => (
              <button
                type="button"
                className="category"
                key={name}
                onClick={() => {
                  setCategory(name)
                  document.getElementById('menu')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }}
                style={{
                  border: category === name ? '2px solid #d32f2f' : '',
                  cursor: 'pointer'
                }}
              >
                <span className="emoji">{emoji}</span>
                {name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* OUTLETS */}
      <section id="outlets">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Popular Campus Spots</h2>
              <p>Student favourites around campus</p>
            </div>
            <a className="red-link" href="#menu">View Menu</a>
          </div>

          <div className="outlets">
            {outlets.map(
              ([name, emoji, time, rating, info, minimum, bg]) => (
                <article className="card" key={name}>
                  <div className={`outlet-img ${bg}`}>
                    {emoji}
                    <span className="time">{time}</span>
                  </div>

                  <div className="card-body">
                    <div className="title-row">
                      <h3>{name}</h3>
                      <span className="rating">{rating}</span>
                    </div>

                    <p className="muted info">
                      📍 Square One
                      <br />
                      {info}
                    </p>

                    <div className="card-foot">
                      <span>{minimum}</span>
                      <span className="status">
                        ● {name === 'Tuck Shop' ? 'Active' : 'Open Now'}
                      </span>
                    </div>

                    <button
                      className="menu-btn"
                      type="button"
                      onClick={() => {
                        setOutletFilter(name)
                        setCategory('All')
                        document.getElementById('menu')?.scrollIntoView({
                          behavior: 'smooth'
                        })
                      }}
                    >
                      View Menu
                    </button>
                  </div>
                </article>
              )
            )}
          </div>
        </div>
      </section>

      {/* LOCAL MENU */}
      <section id="menu">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Popular Picks</h2>
              <p>Fresh food, snacks and essentials</p>
            </div>
          </div>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '25px'
          }}>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              style={filterStyle}
            >
              <option value="All">All Categories</option>
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={outletFilter}
              onChange={e => setOutletFilter(e.target.value)}
              style={filterStyle}
            >
              <option value="All">All Outlets</option>
              {outlets.map(([name]) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value)}
              style={filterStyle}
            >
              <option value="default">Sort by Price</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              style={{
                ...filterStyle,
                background: '#d32f2f',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Clear Filters ✕
            </button>
          </div>

          <p style={{ marginBottom: '18px', color: '#777' }}>
            Showing {filteredProducts.length} products
          </p>

          <div className="products">
            {filteredProducts.map(product => (
              <article
                className="card product"
                key={product.name}
                onClick={() => setSelectedProduct(product)}
                style={{ cursor: 'pointer' }}
              >
                <div className="product-img">{product.emoji}</div>

                <div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>

                  <small style={{ color: '#777' }}>
                    {product.category} • {product.outlet}
                  </small>

                  <div className="product-bottom">
                    <span className="price">₹{product.price}</span>

                    <button
                      className="add add-btn"
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        addToCart(product.name, product.price)
                      }}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '45px 15px',
              color: '#777'
            }}>
              <h3>No products found 😕</h3>
              <p>Try another search or clear your filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="add"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* API MENU */}
      <section id="api-menu" className="why">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Explore More Food 🍽️</h2>
              <p>Recipes loaded from an external food API</p>
            </div>

            <button
              type="button"
              className="menu-btn"
              onClick={fetchRecipes}
              disabled={apiLoading}
            >
              {apiLoading ? 'Loading...' : '↻ Refresh Menu'}
            </button>
          </div>

          {apiLoading && (
            <div style={{
              textAlign: 'center',
              padding: '35px',
              color: '#777'
            }}>
              <h3>Loading delicious recipes...</h3>
              <p>Please wait while we fetch the food menu.</p>
            </div>
          )}

          {apiError && !apiLoading && (
            <div style={{
              textAlign: 'center',
              padding: '35px',
              background: '#fff0f0',
              borderRadius: '12px'
            }}>
              <h3>Unable to load menu 😕</h3>
              <p>{apiError}</p>
              <button
                type="button"
                className="add"
                onClick={fetchRecipes}
                style={{ marginTop: '12px' }}
              >
                Try Again
              </button>
            </div>
          )}

          {!apiLoading && !apiError && apiRecipes.length > 0 && (
            <>
              <p style={{ marginBottom: '20px', color: '#777' }}>
                Showing {apiRecipes.length} recipes from DummyJSON API
              </p>

              <div className="products">
                {apiRecipes.map(recipe => (
                  <article
                    className="card product"
                    key={recipe.id}
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.name}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '190px',
                        objectFit: 'cover',
                        borderRadius: '12px'
                      }}
                    />

                    <div style={{ paddingTop: '12px' }}>
                      <h3>{recipe.name}</h3>

                      <p style={{ margin: '8px 0' }}>
                        {recipe.cuisine} Cuisine
                      </p>

                      <small style={{ color: '#777' }}>
                        ⭐ {recipe.rating} • {recipe.reviewCount} reviews
                      </small>

                      <p style={{ marginTop: '8px', fontSize: '13px' }}>
                        ⏱️ Prep: {recipe.prepTimeMinutes} min
                        <br />
                        🍽️ Servings: {recipe.servings}
                        <br />
                        📊 Difficulty: {recipe.difficulty}
                      </p>

                      <details style={{ marginTop: '12px' }}>
                        <summary style={{
                          cursor: 'pointer',
                          color: '#d32f2f',
                          fontWeight: 'bold'
                        }}>
                          View Ingredients
                        </summary>

                        <ul style={{
                          paddingLeft: '20px',
                          marginTop: '10px'
                        }}>
                          {recipe.ingredients.map((ingredient, index) => (
                            <li key={index}>{ingredient}</li>
                          ))}
                        </ul>
                      </details>

                      <p style={{
                        marginTop: '12px',
                        fontSize: '12px',
                        color: '#777'
                      }}>
                        Recipe information only. Campus selling price is not
                        provided by this API.
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          style={modalOverlay}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={modalBox}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              style={closeButton}
            >
              ✕
            </button>

            <div style={{ fontSize: '85px', textAlign: 'center' }}>
              {selectedProduct.emoji}
            </div>

            <h2 style={{ textAlign: 'center', margin: '12px 0' }}>
              {selectedProduct.name}
            </h2>

            <p style={{ textAlign: 'center', color: '#777' }}>
              {selectedProduct.description}
            </p>

            <p style={{ marginTop: '15px' }}>
              <strong>Category:</strong> {selectedProduct.category}
            </p>

            <p>
              <strong>Outlet:</strong> {selectedProduct.outlet}
            </p>

            <h2 style={{
              textAlign: 'center',
              color: '#d32f2f',
              margin: '18px'
            }}>
              ₹{selectedProduct.price}
            </h2>

            <button
              type="button"
              className="add"
              style={{ width: '100%', padding: '13px' }}
              onClick={() => {
                addToCart(selectedProduct.name, selectedProduct.price)
                setSelectedProduct(null)
              }}
            >
              + Add to Cart
            </button>
          </div>
        </div>
      )}

      {/* WHY CHITKARAEATS */}
      <section className="why">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Why Students Love ChitkaraEats</h2>
              <p>Made for campus life</p>
            </div>
          </div>

          <div className="features">
            {[
              ['⚡', 'Fast Campus Delivery', 'Get your food delivered around campus in just 15–20 minutes.'],
              ['💰', 'Zero Delivery Fee', 'Student-first pricing with no unnecessary delivery charges.'],
              ['🌙', 'Late Night Food', 'Cravings after midnight? Tuck shop and night food have you covered.'],
              ['📍', 'Hostel Delivery', 'Choose your hostel or academic block for convenient delivery.'],
              ['🎓', 'Student Friendly Prices', "Affordable options designed around a student's budget."],
              ['🛍️', 'Food + Stationery', 'Order food and study essentials from one convenient platform.']
            ].map(([icon, title, text]) => (
              <div className="feature" key={title}>
                <span className="feature-icon">{icon}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>How Hostel Delivery Works</h2>
              <p>Three simple steps</p>
            </div>
          </div>

          <div className="steps">
            {[
              ['1', 'Pick Your Hostel', 'Select your hostel or campus block from the top bar.'],
              ['2', 'Order Food & Needs', 'Choose snacks, meals, drinks or stationery.'],
              ['3', 'Receive at Gate', 'Get your order delivered to your selected location.']
            ].map(([no, title, text]) => (
              <div className="step" key={no}>
                <div className="step-no">{no}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="container">
          <div className="footer-grid">
            <div>
              <h3>ChitkaraEats</h3>
              <p>
                Built by students, for students.
                Fast meals and study essentials across
                Chitkara University campus.
              </p>
            </div>

            <div>
              <h4>Hostel Zones</h4>
              <ul>
                <li>Alfred Nobel</li>
                <li>Archimedies</li>
                <li>Aristotle</li>
                <li>PI & NGH</li>
                <li>IBN</li>
              </ul>
            </div>

            <div>
              <h4>Popular Outlets</h4>
              <ul>
                <li>Square One</li>
                <li>Chai Nagri</li>
                <li>Healthy Wave</li>
                <li>Tuck Shop</li>
              </ul>
            </div>

            <div>
              <h4>Help & Support</h4>
              <ul>
                <li><a href="#">Student Support Chat</a></li>
                <li><a href="#">Become a Delivery Runner</a></li>
                <li><a href="#">Outlet Partner Login</a></li>
              </ul>
            </div>
          </div>

          <div className="copyright">
            © 2026 ChitkaraEats • Independent Student Delivery Network • Chitkara University, Punjab
          </div>
        </div>
      </footer>

      {/* CART */}
      {cartOpen && (
        <>
          <div className="cart-panel open">
            <div className="cart-head">
              <h2>Your Cart 🛒</h2>
              <button
                className="close"
                type="button"
                onClick={() => setCartOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="cart-demo">
              {!cartCount ? (
                <div className="empty-cart">
                  Your cart is empty. Add something delicious! 🍜
                </div>
              ) : (
                <>
                  {Object.entries(cart).map(([name, item]) => (
                    <div className="cart-item" key={name}>
                      <span>{name} × {item.qty}</span>
                      <strong>₹{item.price * item.qty}</strong>

                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button
                          className="qty-btn"
                          type="button"
                          onClick={() => changeQty(name, -1)}
                        >
                          −
                        </button>

                        <button
                          className="qty-btn"
                          type="button"
                          onClick={() => changeQty(name, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}

                  <br />

                  <p>
                    Subtotal
                    <strong style={{ float: 'right' }}>₹{subtotal}</strong>
                  </p>

                  <p>
                    Delivery Fee
                    <strong style={{ float: 'right', color: '#198754' }}>
                      ₹0
                    </strong>
                  </p>

                  <p>
                    Student Discount
                    <strong style={{ float: 'right', color: '#d32f2f' }}>
                      -₹{discount}
                    </strong>
                  </p>

                  <hr style={{ margin: '15px 0' }} />

                  <p style={{ fontSize: '18px' }}>
                    <strong>Total</strong>
                    <strong style={{ float: 'right' }}>₹{total}</strong>
                  </p>

                  <button
                    className="checkout"
                    type="button"
                    onClick={goToCheckout}
                  >
                    Proceed to Checkout
                  </button>
                </>
              )}
            </div>
          </div>

          <div
            className="cart-overlay open"
            onClick={() => setCartOpen(false)}
          />
        </>
      )}

      {/* TOAST */}
      {toast && (
        <div className="toast">
          {toast}
        </div>
      )}
    </>
  )
}

const filterStyle = {
  padding: '11px 14px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  fontSize: '14px',
  background: 'white'
}

const modalOverlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.65)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 9999,
  padding: '15px'
}

const modalBox = {
  position: 'relative',
  background: 'white',
  color: '#222',
  width: '100%',
  maxWidth: '420px',
  padding: '30px',
  borderRadius: '16px',
  boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
}

const closeButton = {
  position: 'absolute',
  right: '15px',
  top: '12px',
  border: 'none',
  background: 'transparent',
  fontSize: '22px',
  cursor: 'pointer'
}

export default App
