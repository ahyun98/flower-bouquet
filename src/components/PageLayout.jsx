import './PageLayout.css';

export default function PageLayout({ children, variant = 'default' }) {
  return (
    <div className={`page page--${variant}`}>
      <main className="page__inner">{children}</main>
    </div>
  );
}
