import { useState, useEffect } from "react";
import { auth, db } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Get the custom user document (for role, name, vendorId, etc)
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        
        let userData = { email: user.email, uid: user.uid };
        if (docSnap.exists()) {
          userData = { ...userData, ...docSnap.data() };
        } else {
          // If no doc is found, default to customer
          userData = { ...userData, role: "customer", name: "User" };
        }
        
        setCurrentUser(userData);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { currentUser, loading };
};
