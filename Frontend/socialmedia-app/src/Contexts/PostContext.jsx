import { createContext, useState } from "react";

export const PostContext = createContext();

export const PostProvider = ({ children, value }) => {
  const [posts, setPosts] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  return (
    <PostContext.Provider
      value={value || { posts, setPosts, isLoaded, setIsLoaded }}
    >
      {children}
    </PostContext.Provider>
  );
};
