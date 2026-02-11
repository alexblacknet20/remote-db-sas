import './ToggleSwitch.css'

function ToggleSwitch({ value, onChange, leftLabel, rightLabel }) {
  return (
    <div className="toggle-container">
      <span 
        className={`toggle-label ${value === 'left' ? 'active' : ''}`}
        onClick={() => onChange('left')}
      >
        {leftLabel}
      </span>
      <div 
        className="toggle-switch"
        onClick={() => onChange(value === 'left' ? 'right' : 'left')}
      >
        <div className={`toggle-slider ${value === 'right' ? 'right' : ''}`}></div>
      </div>
      <span 
        className={`toggle-label ${value === 'right' ? 'active' : ''}`}
        onClick={() => onChange('right')}
      >
        {rightLabel}
      </span>
    </div>
  )
}

export default ToggleSwitch
