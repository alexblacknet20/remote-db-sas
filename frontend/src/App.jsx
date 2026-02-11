import { useState, useEffect } from 'react'
import ToggleSwitch from './components/ToggleSwitch'
import SearchBar from './components/SearchBar'
import ProductTable from './components/ProductTable'
import Button from './components/Button'
import EditModal from './components/EditModal'
import './App.css'

function App() {
  const [marketType, setMarketType] = useState('market')
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [currentOffset, setCurrentOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [apiReady, setApiReady] = useState(false)
  const [keptProducts, setKeptProducts] = useState(new Map()) // productCode -> product data
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    const checkApi = () => {
      if (window.pywebview && window.pywebview.api) {
        setApiReady(true)
      }
    }

    checkApi()
    window.addEventListener('pywebviewready', checkApi)

    const interval = setInterval(() => {
      if (window.pywebview && window.pywebview.api) {
        setApiReady(true)
        clearInterval(interval)
      }
    }, 200)

    return () => {
      window.removeEventListener('pywebviewready', checkApi)
      clearInterval(interval)
    }
  }, [])

  const handleMarketChange = (position) => {
    setMarketType(position === 'left' ? 'market' : 'food')
    setProducts([])
    setHasSearched(false)
    setCurrentOffset(0)
    setHasMore(false)
    // Don't reset keptProducts - they persist across market type changes
  }

  const handleSearch = async (query) => {
    setIsLoading(true)
    setHasSearched(true)
    setSearchQuery(query)
    setCurrentOffset(0)
    
    try {
      if (window.pywebview && window.pywebview.api) {
        const results = await window.pywebview.api.query_in_market(marketType, query, 0)
        
        // Merge with kept products - kept products are always included
        const keptArray = Array.from(keptProducts.values())
        const newProducts = results || []
        
        // Filter out kept products from new results to avoid duplicates
        const filteredNew = newProducts.filter(p => !keptProducts.has(p.product_code))
        
        setProducts([...keptArray, ...filteredNew])
        setHasMore((results || []).length === 24)
        setCurrentOffset(24)
      } else {
        setProducts(Array.from(keptProducts.values()))
        setHasMore(false)
      }
    } catch (error) {
      console.error('Search error:', error)
      setProducts(Array.from(keptProducts.values()))
      setHasMore(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadMore = async () => {
    if (!searchQuery || isLoading) return
    
    setIsLoading(true)
    try {
      if (window.pywebview && window.pywebview.api) {
        const results = await window.pywebview.api.query_in_market(marketType, searchQuery, currentOffset)
        
        // Filter out kept products from new results
        const filteredNew = (results || []).filter(p => !keptProducts.has(p.product_code))
        
        setProducts(prev => [...prev, ...filteredNew])
        setHasMore((results || []).length === 24)
        setCurrentOffset(prev => prev + 24)
      }
    } catch (error) {
      console.error('Load more error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleKeep = (productCode) => {
    setKeptProducts(prev => {
      const newMap = new Map(prev)
      if (newMap.has(productCode)) {
        newMap.delete(productCode)
      } else {
        const product = products.find(p => p.product_code === productCode)
        if (product) {
          newMap.set(productCode, product)
        }
      }
      return newMap
    })
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
  }

  const handleSaveEdit = (productCode, updatedData) => {
    // Update the product in both products list and keptProducts
    setProducts(prev => prev.map(p => {
      if (p.product_code === productCode) {
        return { ...p, ...updatedData }
      }
      return p
    }))

    // Auto-enable keep after edit
    setKeptProducts(prev => {
      const newMap = new Map(prev)
      const product = products.find(p => p.product_code === productCode)
      if (product) {
        newMap.set(productCode, { ...product, ...updatedData })
      }
      return newMap
    })

    setEditingProduct(null)
  }

  const handleExport = async () => {
    if (products.length === 0) {
      alert('No products to export. Please search for products first.')
      return
    }

    try {
      if (window.pywebview && window.pywebview.api) {
        const jsonData = JSON.stringify(products)
        const result = await window.pywebview.api.export_to_xlsx(jsonData)
        alert(result)
        // Keep is not reset after export
      } else {
        alert('API not ready')
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export: ' + error.message)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <ToggleSwitch
          value={marketType === 'market' ? 'left' : 'right'}
          onChange={handleMarketChange}
          leftLabel="Market"
          rightLabel="Food"
        />
        <Button variant="primary" onClick={handleExport}>
          Export
        </Button>
      </header>

      <main className="app-main">
        {keptProducts.size > 0 && (
          <div className="kept-info">
            {keptProducts.size} product(s) kept
          </div>
        )}
        
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        
        {hasSearched && products.length === 0 && !isLoading && (
          <div className="empty-state">
            <p>No products found. Try a different search term.</p>
          </div>
        )}

        {products.length > 0 && (
          <ProductTable
            products={products}
            onLoadMore={handleLoadMore}
            hasMore={hasMore}
            isLoading={isLoading}
            onEdit={handleEdit}
            onToggleKeep={handleToggleKeep}
            keptProducts={keptProducts}
          />
        )}
      </main>

      {editingProduct && (
        <EditModal
          product={editingProduct}
          onSave={handleSaveEdit}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </div>
  )
}

export default App
