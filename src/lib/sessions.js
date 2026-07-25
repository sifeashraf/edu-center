import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  orderBy,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

export async function addSession(teacherId, data) {
  const startValue = data.startAt || `${data.date}T${data.time}`;
  const startAt = new Date(startValue);

  if (Number.isNaN(startAt.getTime())) {
    throw new Error("Invalid session date");
  }

  return addDoc(collection(db, "sessions"), {
    teacherId,
    title: data.title,
    description: data.description || "",
    startAt: Timestamp.fromDate(startAt),
    durationMinutes: Number(data.durationMinutes || 60),
    status: "SCHEDULED",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getSessionsByTeacher(teacherId) {
  const q = query(
    collection(db, "sessions"),
    where("teacherId", "==", teacherId),
    orderBy("startAt", "asc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function getSessionsByTeachers(teacherIds) {
  if (!teacherIds?.length) {
    return [];
  }

  const results = await Promise.all(
    teacherIds.map((teacherId) => getSessionsByTeacher(teacherId)),
  );

  return results.flat().sort((a, b) => {
    const first = a.startAt?.toMillis?.() || 0;
    const second = b.startAt?.toMillis?.() || 0;
    return first - second;
  });
}

export async function cancelSession(sessionId) {
  return updateDoc(doc(db, "sessions", sessionId), {
    status: "CANCELLED",
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSession(sessionId) {
  return deleteDoc(doc(db, "sessions", sessionId));
}
