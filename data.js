export const db = {
  users: [
    { id: "1", name: "islam" },
    { id: "2", name: "sobhy" },
    { id: "3", name: "yousof" },
    { id: "4", name: "mohamed" },
    { id: "5", name: "omar" },
  ],
  posts: [
    { id: "1", title: "harry potter and the tiny owl", content: "harry meets his first owl at hogwarts.", userId: "1" },
    { id: "2", title: "a simple trip to hogwarts", content: "the train ride feels magical and calm.", userId: "2" },
    { id: "3", title: "the sorting hat moment", content: "the sorting hat chooses a house for each student.", userId: "3" },
    { id: "4", title: "a look at quidditch", content: "harry watches the game and learns the rules.", userId: "4" },
    { id: "5", title: "the castle at night", content: "hogwarts looks big, warm, and full of secrets.", userId: "5" },
  ],
  comments: [
    { id: "1", text: "nice story", userId: "2", postId: "1" },
    { id: "2", text: "i like hogwarts", userId: "3", postId: "2" },
    { id: "3", text: "good post", userId: "4", postId: "3" },
    { id: "4", text: "fun idea", userId: "5", postId: "4" },
    { id: "5", text: "very simple and clear", userId: "1", postId: "5" },
  ],
};
