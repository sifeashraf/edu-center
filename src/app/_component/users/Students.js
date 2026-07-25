"use client";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";
import UserHeader from "../user-header/UserHeader";
import ProtectedRoute from "../ProtectedRoute/ProtectedRoute";

export default function StudentDashboard() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const studentDocRef = doc(db, "users", user.uid);
          const studentDocSnap = await getDoc(studentDocRef);
          const studentData = studentDocSnap.exists()
            ? studentDocSnap.data()
            : {};

          const teachersRef = collection(db, "users");
          const teachersQuery = query(
            teachersRef,
            where("role", "==", "TEACHER"),
          );
          const teachersSnap = await getDocs(teachersQuery);

          const matchedTeacherIds = new Set();

          teachersSnap.docs.forEach((docSnap) => {
            const teacherData = docSnap.data();
            const teacherId = docSnap.id;

            const isStudentInTeacherList =
              teacherData.assignedStudents &&
              teacherData.assignedStudents.includes(user.uid);

            const isTeacherInStudentList =
              (studentData.assignedTeachers &&
                studentData.assignedTeachers.includes(teacherId)) ||
              studentData.teacherId === teacherId;

            if (isStudentInTeacherList || isTeacherInStudentList) {
              matchedTeacherIds.add(teacherId);
            }
          });

          if (matchedTeacherIds.size === 0) {
            setLessons([]);
            setLoading(false);
            return;
          }

          let allLessons = [];
          const lessonsRef = collection(db, "lessons");

          for (const teacherId of matchedTeacherIds) {
            const lessonQuery = query(
              lessonsRef,
              where("teacherId", "==", teacherId),
            );
            const lessonSnap = await getDocs(lessonQuery);

            lessonSnap.forEach((doc) => {
              allLessons.push({ id: doc.id, ...doc.data() });
            });
          }

          allLessons.sort((a, b) => {
            const dateA = a.createdAt?.toMillis() || 0;
            const dateB = b.createdAt?.toMillis() || 0;
            return dateB - dateA;
          });

          setLessons(allLessons);
        } catch (error) {
          console.error("خطأ في جلب بيانات الطالب:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <UserHeader />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">لوحة تحكم الطالب</h1>
          <p className="text-gray-500 mt-1">
            تابع أحدث الحصص والمحتوى من مدرسيك
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 border-b-2 border-violet-100 pb-2 w-fit">
            الدروس المتاحة لك
          </h3>

          {loading ? (
            <div className="text-center py-10">
              <p className="text-gray-500 font-medium animate-pulse">
                جاري تحميل الحصص...
              </p>
            </div>
          ) : lessons.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <p className="text-gray-500">لا توجد حصص متاحة لك حالياً.</p>
              <p className="text-sm text-gray-400 mt-1">
                إذا كنت تعتقد أن هذا خطأ، يرجى مراجعة الإدارة للتأكد من ربط
                حسابك بمدرس.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex flex-col h-full hover:shadow-md transition-shadow relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-1 h-full bg-violet-500"></div>

                  <div className="flex-grow pl-2">
                    <span className="inline-block px-2 py-1 bg-violet-50 text-violet-700 text-[10px] font-bold rounded mb-2">
                      أ. {lesson.teacherName || "مدرس"}
                    </span>

                    <h4 className="font-bold text-lg text-gray-900 mb-2 leading-tight">
                      {lesson.title}
                    </h4>

                    {lesson.description && (
                      <p className="text-sm text-gray-600 mb-4 whitespace-pre-wrap">
                        {lesson.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col gap-2">
                    {lesson.link && (
                      <a
                        href={lesson.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-center w-full py-2 bg-violet-600 text-white font-medium rounded-md hover:bg-violet-700 transition-colors text-sm shadow-sm"
                      >
                        فتح الدرس / المرفق
                      </a>
                    )}
                    <div className="text-[10px] text-gray-400 text-left mt-1">
                      {lesson.createdAt?.toDate
                        ? lesson.createdAt
                            .toDate()
                            .toLocaleDateString("ar-EG", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                        : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
