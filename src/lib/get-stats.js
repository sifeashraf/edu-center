// src/lib/get-stats.js
import { db } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  getCountFromServer,
} from "firebase/firestore";

export async function getDashboardStats() {
  const usersRef = collection(db, "users");

  const studentsQuery = query(usersRef, where("role", "==", "STUDENT"));
  const teachersQuery = query(usersRef, where("role", "==", "TEACHER"));

  const [studentsSnap, teachersSnap] = await Promise.all([
    getCountFromServer(studentsQuery),
    getCountFromServer(teachersQuery),
  ]);

  return {
    studentCount: studentsSnap.data().count,
    teacherCount: teachersSnap.data().count,
  };
}
