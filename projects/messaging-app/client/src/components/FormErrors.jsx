// A red box listing what's wrong with a form
function FormErrors({ errors }) {
  if (errors.length === 0) return null
  return (
    <ul className="form-errors" role="alert">
      {errors.map((msg) => <li key={msg}>{msg}</li>)}
    </ul>
  )
}

export default FormErrors
