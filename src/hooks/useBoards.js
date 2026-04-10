import { useState, useEffect } from "react";
import { collection, onSnapshot, writeBatch, doc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { SEEDS } from "../utils/constants";

export const useBoards = () => {
  const [markers, setMarkers] = useState([]);
  const [pendingBoards, setPendingBoards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for accepted/live boards
    const unsubMarkers = onSnapshot(collection(db, "markers"), (snap) => {
      const arr = [];
      snap.forEach((d) => arr.push({ ...d.data(), _firestoreId: d.id }));
      setMarkers(arr);
      setLoading(false);
    });

    // Listen for pending (unapproved) boards
    const unsubPendingBoards = onSnapshot(collection(db, "pendingBoards"), (snap) => {
      const arr = [];
      snap.forEach((d) => arr.push({ ...d.data(), id: d.id }));
      setPendingBoards(arr);
    });

    return () => {
      unsubMarkers();
      unsubPendingBoards();
    };
  }, []);

  return { markers, pendingBoards, loading };
};
