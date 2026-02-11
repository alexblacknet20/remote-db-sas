import './Button.css'

function Button({ children, variant = 'default', onClick, className = '', disabled = false }) {
  return (
    <button 
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export default Button
