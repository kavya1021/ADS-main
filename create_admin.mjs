import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCIF9ZiU2rYbM8hyN0AqtYgq4_i8qYS1WU",
  authDomain: "minsl-1c3aa.firebaseapp.com",
  projectId: "minsl-1c3aa",
  storageBucket: "minsl-1c3aa.firebasestorage.app",
  messagingSenderId: "6994410026",
  appId: "1:6994410026:web:049fb17d1ca75e5b74e153",
  measurementId: "G-WFP9N27R0H"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function run() {
  try {
    const email = "admin2@minsl.com";
    const password = "password"; // Use 'password' to match the 8 dots in the screenshot
    console.log(`Creating admin user: ${email}...`);
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log("Setting user role to admin in Firestore...");
    await setDoc(doc(db, "users", user.uid), {
      email: email,
      role: "admin",
      name: "Admin User",
      createdAt: new Date().toISOString()
    });
    
    console.log("Admin user created successfully!");
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
  } catch (error) {
    console.error("Error creating user:", error);
  }
  process.exit(0);
}

run();
