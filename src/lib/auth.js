import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { updateDoc, arrayRemove } from "firebase/firestore";
import { auth, db } from "./firebase";

import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
} from "firebase/firestore";

export async function login(email, password) {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password,
  );
  return result.user;
}

export async function logout() {
  await signOut(auth);
}

export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) {
    return null;
  }
  return {
    uid,
    ...snapshot.data(),
  };
}

async function authenticatedFetch(url, options = {}) {
  if (!auth.currentUser) {
    throw new Error("You must be logged in");
  }

  const token = await auth.currentUser.getIdToken();

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export async function adminCreateUser(email, password, profileData) {
  const result = await authenticatedFetch("/api/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      ...profileData,
    }),
  });
  return result.uid;
}

export async function adminDeleteUser(uid) {
  return authenticatedFetch(`/api/admin/users/${uid}`, {
    method: "DELETE",
  });
}

export async function getUsersByRole(role) {
  const q = query(collection(db, "users"), where("role", "==", role));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    uid: item.id,
    ...item.data(),
  }));
}

export async function assignStudentToTeacher(teacherUid, studentUid) {
  return authenticatedFetch("/api/teacher/assign", {
    method: "POST",
    body: JSON.stringify({
      teacherUid,
      studentUid,
    }),
  });
}

// Displays only the students assigned to a specific teacher
export async function getStudentsForTeacher(teacherId) {
  const q = query(
    collection(db, "users"),
    where("role", "==", "STUDENT"),
    where("assignedTeachers", "array-contains", teacherId),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    uid: item.id,
    ...item.data(),
  }));
}

// Prefix search by name for Admin or Teacher
export async function searchUsersByName(searchQuery, roleFilter = null) {
  let constraints = [
    where("name", ">=", searchQuery),
    where("name", "<=", searchQuery + "\uf8ff"),
  ];

  if (roleFilter) {
    constraints.push(where("role", "==", roleFilter));
  }

  const q = query(collection(db, "users"), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    uid: item.id,
    ...item.data(),
  }));
}

export async function removeStudentFromTeacher(teacherId, studentId) {
  try {
    const teacherRef = doc(db, "users", teacherId);
    await updateDoc(teacherRef, {
      assignedStudents: arrayRemove(studentId),
    });

    const studentRef = doc(db, "users", studentId);
    await updateDoc(studentRef, {
      teacherId: null,
    });

    return true;
  } catch (error) {
    throw new Error("حدث خطأ أثناء فك الارتباط");
  }
}
