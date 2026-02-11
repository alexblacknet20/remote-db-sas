import { useState } from 'react'
import './EditModal.css'

function EditModal({ product, onSave, onClose }) {
  const [formData, setFormData] = useState({
    product_name: product.product_name || '',
    product_name_en: product.product_name_en || '',
    product_code: product.product_code || '',
    price: product.price || '',
  })

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    onSave(product.product_code, formData)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Product</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              value={formData.product_name}
              onChange={e => handleChange('product_name', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Product Name EN</label>
            <input
              type="text"
              value={formData.product_name_en}
              onChange={e => handleChange('product_name_en', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Product Code</label>
            <input
              type="text"
              value={formData.product_code}
              onChange={e => handleChange('product_code', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Price</label>
            <input
              type="text"
              value={formData.price}
              onChange={e => handleChange('price', e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  )
}

export default EditModal
