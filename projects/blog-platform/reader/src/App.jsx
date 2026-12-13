import { Link, Route, Routes } from 'react-router-dom'
import PostList from './pages/PostList.jsx'
import PostPage from './pages/PostPage.jsx'
import NotFound from './pages/NotFound.jsx'

function App() {
  return (
    <>
      <header className="site-header">
        <div className="container">
          <Link to="/" className="logo">The Blog</Link>
        </div>
      </header>

      <main className="container grid">
        <Routes>
          <Route path="/" element={<PostList />} />
          <Route path="/posts/:postId" element={<PostPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container">Written in the Blog Dashboard · Built for The Odin Project</div>
      </footer>
    </>
  )
}

export default App
