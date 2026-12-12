import { Link, useNavigate } from 'react-router-dom'
import { createPost } from '../api.js'
import PostForm from '../components/PostForm.jsx'

const emptyPost = { title: '', body: '', published: false }

function NewPostPage() {
  const navigate = useNavigate()

  async function handleSave(values) {
    await createPost(values)
    navigate('/')
  }

  return (
    <>
      <Link to="/" className="back-link">← Your posts</Link>
      <h1 className="page-title">New post</h1>
      <PostForm post={emptyPost} onSave={handleSave} saveLabel="Create post" />
    </>
  )
}

export default NewPostPage
