import styles from './GreenButton.module.css'

function GreenButton({ children, type = 'button', fullWidth = false, ...props }) {
  const classes = [styles.button, fullWidth ? styles.fullWidth : ''].join(' ')

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}

export default GreenButton
