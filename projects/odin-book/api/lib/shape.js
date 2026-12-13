// What the API sends about users and posts. passwordHash is never selected.

const publicUser = {
  id: true,
  username: true,
  displayName: true,
  bio: true,
  avatarColor: true,
  isGuest: true,
  createdAt: true,
};

// A short version, for post authors, commenters and lists
const userCard = { id: true, username: true, displayName: true, avatarColor: true };

// Everything needed to show a post, for the user who is looking at it
function postInclude(viewerId) {
  return {
    author: { select: userCard },
    _count: { select: { likes: true, comments: true } },
    likes: { where: { userId: viewerId }, select: { userId: true } },
  };
}

function shapePost(post) {
  return {
    id: post.id,
    text: post.text,
    imageUrl: post.imageId ? `/images/${post.imageId}` : null,
    createdAt: post.createdAt,
    author: post.author,
    likeCount: post._count.likes,
    commentCount: post._count.comments,
    likedByMe: post.likes.length > 0,
  };
}

// The colors someone can pick for their avatar circle. All have white text at 4.5:1 or more.
const AVATAR_COLORS = ['#4a6d96', '#1f6f73', '#7a2f3b', '#5f6b3a', '#6b3fa0', '#a3461f', '#2b2b2e', '#8a3b6e'];

module.exports = { publicUser, userCard, postInclude, shapePost, AVATAR_COLORS };
