import Button from './Button'
import './ProductTable.css'

function ProductTable({ products, onLoadMore, hasMore, isLoading, onEdit, onToggleKeep, keptProducts }) {
  if (!products || products.length === 0) {
    return null
  }

  const isKept = (productCode) => {
    return keptProducts.has(productCode)
  }

  return (
    <div className="product-table">
      <div className="table-header">
        <div className="header-cell keep-cell">Keep</div>
        <div className="header-cell code-cell">Code</div>
        <div className="header-cell name-cell">Name</div>
        <div className="header-cell name-en-cell">Name EN</div>
        <div className="header-cell price-cell">Price</div>
        <div className="header-cell picture-cell">Picture</div>
        <div className="header-cell actions-cell">Actions</div>
      </div>
      <div className="table-body">
        {products.map((product, index) => (
          <div key={product.product_code || index} className={`table-row ${isKept(product.product_code) ? 'kept-row' : ''}`}>
            <div className="table-cell keep-cell">
              <label className="keep-checkbox">
                <input
                  type="checkbox"
                  checked={isKept(product.product_code)}
                  onChange={() => onToggleKeep(product.product_code)}
                />
                <span className="checkmark"></span>
              </label>
            </div>
            <div className="table-cell code-cell">{product.product_code}</div>
            <div className="table-cell name-cell">{product.product_name}</div>
            <div className="table-cell name-en-cell">{product.product_name_en}</div>
            <div className="table-cell price-cell">{product.price}</div>
            <div className="table-cell picture-cell">
              {product.icon ? (
                <img 
                  src={product.icon} 
                  alt={product.product_name} 
                  className="product-image"
                />
              ) : (
                <div className="image-placeholder"></div>
              )}
            </div>
            <div className="table-cell actions-cell">
              <div className="action-buttons">
                <Button variant="small" onClick={() => onEdit(product)}>Edit</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {hasMore && (
        <div className="load-more-container">
          <Button variant="primary" onClick={onLoadMore} disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Load more'}
          </Button>
        </div>
      )}
    </div>
  )
}

export default ProductTable
