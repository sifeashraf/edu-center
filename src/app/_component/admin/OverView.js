"use client";
import { FaGraduationCap } from "react-icons/fa";
import { FaUserGraduate } from "react-icons/fa";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  getCountFromServer,
} from "firebase/firestore";

export function Overview() {
  const [studentCount, setStudentCount] = useState(0);
  const [teacherCount, setTeacherCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  useEffect(() => {
    async function fetchCounts() {
      try {
        const usersRef = collection(db, "users");
        const studentsQuery = query(usersRef, where("role", "==", "STUDENT"));
        const teachersQuery = query(usersRef, where("role", "==", "TEACHER"));

        const [studentsSnap, teachersSnap] = await Promise.all([
          getCountFromServer(studentsQuery),
          getCountFromServer(teachersQuery),
        ]);

        setStudentCount(studentsSnap.data().count);
        setTeacherCount(teachersSnap.data().count);
      } catch (error) {
        console.error("خطأ في جلب الأعداد:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCounts();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="top-part flex justify-between items-center">
        <h2 className="font-bold text-2xl p-4">مرحبا بك في لوحة تحكم</h2>
        <div className="px-3 py-1.5 bg-violet-200 text-violet-900 rounded-lg text-center font-medium">
          {`اليوم ${day} - الشهر ${month} - السنة ${year}`}
        </div>
      </div>

      <div className="overview flex flex-wrap gap-4 mb-4">
        <div className="card p-4 rounded-xl border border-gray-200 bg-white shadow-sm flex items-center gap-3 flex-1 min-w-[220px]">
          <div className="icon bg-violet-100 p-3 rounded-full flex items-center justify-center text-violet-800">
            <FaGraduationCap size={21} />
          </div>
          <div className="card-data flex flex-col">
            <p className="text-sm text-gray-500 font-medium">إجمالي الطلاب</p>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? "..." : studentCount}
            </p>
          </div>
        </div>

        <div className="card p-4 rounded-xl border border-gray-200 bg-white shadow-sm flex items-center gap-3 flex-1 min-w-[220px]">
          <div className="icon bg-violet-100 p-3 rounded-full flex items-center justify-center text-violet-700">
            <FaUserGraduate size={21} />
          </div>
          <div className="card-data flex flex-col">
            <p className="text-sm text-gray-500 font-medium">إجمالي المعلمين</p>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? "..." : teacherCount}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
