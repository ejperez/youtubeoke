import { useState, useEffect } from "react";

const KEY = "faves";

export default function useRemoteFaves() {
  const [faves, setFaves] = useState(() =>
    JSON.parse(localStorage.getItem(KEY) || "[]"),
  );
  const currentFaveIds = faves.map((item) => item.id);

  useEffect(() => {
    faves.sort((a, b) => a.title.localeCompare(b.title));
    localStorage.setItem(KEY, JSON.stringify(faves));
  }, [faves]);

  const addFave = (item) => {
    if (currentFaveIds.includes(item.id)) {
      return faves;
    }

    setFaves((currentFaves) => [...currentFaves, item]);
  };

  const isInFaves = (id) => {
    return currentFaveIds.includes(id);
  };

  const removeFromFaves = (id) => {
    setFaves((currentFaves) => currentFaves.filter((item) => item.id !== id));
  };

  return { faves, addFave, isInFaves, removeFromFaves };
}
