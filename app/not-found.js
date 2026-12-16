export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="lost">
      <img loading="lazy" src="/img/hero-shanti.webp" alt="Treatment room at Jaens Spa Shanti" />
      <div>
        <h1>This room is empty</h1>
        <p>The page you are looking for has moved.</p>
        <a className="btn lamp" href="/">Back to home</a>
      </div>
    </main>
  );
}
