export default function FormErrors({ errors }) {
  if (!errors?.length) return null
  return (
    <ul className="form-errors" role="alert">
      {errors.map((msg) => (
        <li key={msg}>{msg}</li>
      ))}
    </ul>
  )
}
