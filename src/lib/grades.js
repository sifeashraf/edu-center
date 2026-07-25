import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

export async function addGrade(
  teacherId,
  studentId,
  subject,
  score,
  note = "",
) {
  const numericScore = Number(score);
  if (!Number.isFinite(numericScore)) {
    throw new Error("Score must be a number");
  }

  return addDoc(collection(db, "grades"), {
    teacherId,
    studentId,
    subject,
    score: numericScore,
    note,
    status: "ACTIVE",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getGradesByTeacher(teacherId) {
  const q = query(
    collection(db, "grades"),
    where("teacherId", "==", teacherId),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function getGradesByStudent(studentId) {
  const q = query(
    collection(db, "grades"),
    where("studentId", "==", studentId),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function cancelGrade(gradeId) {
  return updateDoc(doc(db, "grades", gradeId), {
    status: "CANCELLED",
    updatedAt: serverTimestamp(),
  });
}

export async function deleteGrade(gradeId) {
  return deleteDoc(doc(db, "grades", gradeId));
}
