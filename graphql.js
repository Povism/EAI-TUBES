const express = require("express");
const { createHandler } = require('graphql-http/lib/use/express');
const { buildSchema } = require("graphql");
const { ruruHTML } = require("ruru/server");
const Database = require("better-sqlite3");

const app = express();

// Connect to database
const db = new Database("./database.sqlite");
console.log("Connected to SQLite");

// 1. Define your GraphQL Schema
const schema = buildSchema(`
  type Game {
    id: String!
    title: String!
    thumb: String
    cheapestPrice: Float
  }

  type Deal {
    store: String!
    price: Float!
    savings: String
  }

  type Review {
    id: Int!
    gameID: String!
    username: String!
    rating: Int!
    comment: String
  }

  type Query {
    searchGames(title: String!): [Game]
    getGameDeals(gameID: String!): [Deal]
    getWishlist: [Game]
    getReviews(gameID: String!): [Review]
  }
`);

// 2. Define your Resolvers Map (Connecting GraphQL fields to SQLite queries)
const root = {
  searchGames: ({ title }) => {
    // Searches titles matching the input text
    const stmt = db.prepare("SELECT * FROM games WHERE title LIKE ?");
    return stmt.all(`%${title}%`);
  },
  
  getGameDeals: ({ gameID }) => {
    // Grabs active pricing deals associated with a gameID
    const stmt = db.prepare("SELECT * FROM deals WHERE gameID = ?");
    return stmt.all(gameID);
  },
  
  getWishlist: () => {
    // Pulls all tracking records stored in your wishlist
    return db.prepare("SELECT * FROM wishlist").all();
  },

  getReviews: ({ gameID }) => {
    // Pulls user reviews for a game
    return db.prepare("SELECT * FROM reviews WHERE gameID = ?").all();
  }
};

// 3. GraphQL UI Server (Ruru)
// Visiting http://localhost:4000 will serve the UI console panel
app.get("/", (req, res) => {
  res.type("html");
  res.end(ruruHTML({ endpoint: "/graphql" }));
});

// GraphQL API Processing Endpoint
app.all('/graphql', createHandler({
  schema: schema,
  rootValue: root
}));

// Run Server
app.listen(4000, () => {
  console.log("🚀 Server running!");
  console.log("💻 UI Playground available at: http://localhost:4000");
  console.log("📡 API Processing Point at: http://localhost:4000/graphql");
});