import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

// Log in
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Fetch user profile from Firestore to get role
    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      return { ...user, ...userDoc.data() };
    } else {
      // Fallback if no user document exists
      return { ...user, role: "customer", name: user.email.split('@')[0] };
    }
  } catch (error) {
    throw error;
  }
};

// Sign up
export const registerUser = async (email, password, role = "customer", name = "", phone = "") => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const userData = {
      email,
      role,
      name,
      phone,
      createdAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, "users", user.uid), userData);
    
    return { ...user, ...userData };
  } catch (error) {
    throw error;
  }
};

// Log out
export const logoutUser = () => {
  return firebaseSignOut(auth);
};
