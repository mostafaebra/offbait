export default function PolicyText({ title, text }) {
  return (
    <div className="container narrow stack" style={{ paddingBlock: '24px 64px' }}>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  )
}
