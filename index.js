import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { db } from "./data.js";

const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    posts: [Post!]!
    comments: [Comment!]!
  }

  type Post {
    id: ID!
    title: String!
    content: String!
    userId: ID!
    user: User!
    comments: [Comment!]!
  }

  type Comment {
    id: ID!
    text: String!
    userId: ID!
    postId: ID!
    user: User!
    post: Post!
  }

  type Query {
    getAllUsers: [User!]!
    getUserById(id: ID!): User

    getAllPosts: [Post!]!
    getPostById(id: ID!): Post

    getAllComments: [Comment!]!
    getCommentById(id: ID!): Comment

    getPostsByUserId(userId: ID!): [Post!]!
    getUserByPostId(postId: ID!): User
    getCommentsByPostId(postId: ID!): [Comment!]!
    getPostByCommentId(commentId: ID!): Post
  }

  type Mutation {
    addUser(name: String!): User!
    updateUser(id: ID!, name: String!): User
    deleteUser(id: ID!): Boolean!

    addPost(title: String!, content: String!, userId: ID!): Post!
    updatePost(id: ID!, title: String, content: String, userId: ID): Post
    deletePost(id: ID!): Boolean!

    addComment(text: String!, userId: ID!, postId: ID!): Comment!
    updateComment(id: ID!, text: String, userId: ID, postId: ID): Comment
    deleteComment(id: ID!): Boolean!
  }
`;

const getNextId = (items) => String(items.length ? Math.max(...items.map((item) => Number(item.id))) + 1 : 1);

const resolvers = {
  Query: {
    getAllUsers: () => db.users,
    getUserById: (_, { id }) => db.users.find((user) => user.id === id),

    getAllPosts: () => db.posts,
    getPostById: (_, { id }) => db.posts.find((post) => post.id === id),

    getAllComments: () => db.comments,
    getCommentById: (_, { id }) => db.comments.find((comment) => comment.id === id),

    getPostsByUserId: (_, { userId }) => db.posts.filter((post) => post.userId === userId),
    getUserByPostId: (_, { postId }) => {
      const post = db.posts.find((item) => item.id === postId);
      return post ? db.users.find((user) => user.id === post.userId) : null;
    },
    getCommentsByPostId: (_, { postId }) => db.comments.filter((comment) => comment.postId === postId),
    getPostByCommentId: (_, { commentId }) => {
      const comment = db.comments.find((item) => item.id === commentId);
      return comment ? db.posts.find((post) => post.id === comment.postId) : null;
    },
  },
  Mutation: {
    addUser: (_, { name }) => {
      const user = { id: getNextId(db.users), name };
      db.users.push(user);
      return user;
    },
    updateUser: (_, { id, name }) => {
      const user = db.users.find((item) => item.id === id);
      if (!user) return null;
      user.name = name;
      return user;
    },
    deleteUser: (_, { id }) => {
      const userIndex = db.users.findIndex((item) => item.id === id);
      if (userIndex === -1) return false;
      db.users.splice(userIndex, 1);

      db.posts = db.posts.filter((post) => post.userId !== id);
      db.comments = db.comments.filter((comment) => comment.userId !== id);

      return true;
    },

    addPost: (_, { title, content, userId }) => {
      const post = { id: getNextId(db.posts), title, content, userId };
      db.posts.push(post);
      return post;
    },
    updatePost: (_, { id, title, content, userId }) => {
      const post = db.posts.find((item) => item.id === id);
      if (!post) return null;
      if (title !== undefined) post.title = title;
      if (content !== undefined) post.content = content;
      if (userId !== undefined) post.userId = userId;
      return post;
    },
    deletePost: (_, { id }) => {
      const postIndex = db.posts.findIndex((item) => item.id === id);
      if (postIndex === -1) return false;
      db.posts.splice(postIndex, 1);
      db.comments = db.comments.filter((comment) => comment.postId !== id);
      return true;
    },

    addComment: (_, { text, userId, postId }) => {
      const comment = { id: getNextId(db.comments), text, userId, postId };
      db.comments.push(comment);
      return comment;
    },
    updateComment: (_, { id, text, userId, postId }) => {
      const comment = db.comments.find((item) => item.id === id);
      if (!comment) return null;
      if (text !== undefined) comment.text = text;
      if (userId !== undefined) comment.userId = userId;
      if (postId !== undefined) comment.postId = postId;
      return comment;
    },
    deleteComment: (_, { id }) => {
      const commentIndex = db.comments.findIndex((item) => item.id === id);
      if (commentIndex === -1) return false;
      db.comments.splice(commentIndex, 1);
      return true;
    },
  },
  User: {
    posts: (parent) => db.posts.filter((post) => post.userId === parent.id),
    comments: (parent) => db.comments.filter((comment) => comment.userId === parent.id),
  },
  Post: {
    user: (parent) => db.users.find((user) => user.id === parent.userId),
    comments: (parent) => db.comments.filter((comment) => comment.postId === parent.id),
  },
  Comment: {
    user: (parent) => db.users.find((user) => user.id === parent.userId),
    post: (parent) => db.posts.find((post) => post.id === parent.postId),
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`graphql server ready at ${url}`);
