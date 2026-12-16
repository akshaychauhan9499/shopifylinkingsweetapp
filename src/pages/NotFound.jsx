import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="container section empty">
      <div className="empty-emoji">🍮</div>
      <h3>Page not found</h3>
      <p className="muted">This page melted away.</p>
      <Link to="/" className="btn">Go home</Link>
    </div>
  );
}
