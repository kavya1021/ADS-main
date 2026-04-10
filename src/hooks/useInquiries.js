import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebaseConfig";

export const useInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Inquiries Listener
    const unsubInquiries = onSnapshot(collection(db, "inquiries"), (snap) => {
      const arr = [];
      snap.forEach((d) => arr.push({ ...d.data(), _firestoreId: d.id }));
      // latest first
      arr.sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0));
      setInquiries(arr);
    });

    // Bookings Listener
    const unsubBookings = onSnapshot(collection(db, "bookings"), (snap) => {
      const arr = [];
      snap.forEach((d) => arr.push({ ...d.data(), _firestoreId: d.id }));
      setBookings(arr);
    });

    // Notifications Listener
    const unsubNotifications = onSnapshot(collection(db, "notifications"), (snap) => {
      const arr = [];
      snap.forEach((docSnap) => {
        const notifData = docSnap.data();
        arr.push({ id: docSnap.id, ...notifData });
      });
      arr.sort((a, b) => b.ts - a.ts);
      setNotifications(arr);
      setLoading(false);
    });

    return () => {
      unsubInquiries();
      unsubBookings();
      unsubNotifications();
    };
  }, []);

  return { inquiries, bookings, notifications, loading };
};
