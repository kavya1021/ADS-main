import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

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
const db = getFirestore(app);

async function run() {
  console.log("Fetching users...");
  const snap = await getDocs(collection(db, "users"));
  let deleted = 0;
  for (const [index, userDoc] of snap.docs.entries()) {
    const data = userDoc.data();
    if (data.role === "vendor" || data.role === "pending_vendor" || data.role === "admin") {
        if(data.role === "admin") {
            // Keep the admin but let's see if there are vendors to delete
            continue;
        }
      console.log(`Deleting vendor: ${data.email} (${data.role})`);
      await deleteDoc(doc(db, "users", userDoc.id));
      deleted++;
    }
  }
  console.log(`Deleted ${deleted} previous vendors.`);
  process.exit(0);
}

run().catch(console.error);
