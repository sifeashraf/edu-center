"use client";
import { useState, useEffect } from "react";
import { db, auth } from "@/lib/firebase"; // تأكد من مسار الفايربيس بتاعك
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import UserHeader from "../user-header/UserHeader";
import ProtectedRoute from "../ProtectedRoute/ProtectedRoute";

// import { UserHeader } from "../user-header/page"; // تأكد من المسار

export default function Teachers() {
  const [lessons, setLessons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // States بيانات الحصة
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const lessonsRef = collection(db, "lessons");
          const q = query(lessonsRef, where("teacherId", "==", user.uid));

          const querySnapshot = await getDocs(q);
          const fetchedLessons = querySnapshot.docs
            .map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }))
            .sort((a, b) => {
              const dateA = a.createdAt?.toMillis() || 0;
              const dateB = b.createdAt?.toMillis() || 0;
              return dateB - dateA;
            });

          setLessons(fetchedLessons);
        } catch (error) {
          console.error("خطأ في جلب الحصص:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [refreshKey]);
  const handleAddLesson = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setFormError("يجب تسجيل الدخول أولاً");
      return;
    }

    setSubmitLoading(true);

    try {
      const lessonsRef = collection(db, "lessons");
      await addDoc(lessonsRef, {
        title: title.trim(),
        description: description.trim(),
        link: link.trim(),
        teacherId: currentUser.uid,
        teacherName: currentUser.displayName || "مدرس", 
        createdAt: serverTimestamp(),
      });

      setFormSuccess("تمت إضافة الحصة بنجاح!");
      setTitle("");
      setDescription("");
      setLink("");
      setShowForm(false); 
      setRefreshKey((prev) => prev + 1); 
    } catch (error) {
      setFormError(error.message || "فشل في حفظ الحصة");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["TEACHER"]}>
      <UserHeader />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              لوحة تحكم المدرس
            </h1>
            <p className="text-gray-500 mt-1">إدارة الحصص والمحتوى التعليمي</p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-violet-700 text-white font-medium rounded-lg hover:bg-violet-800 transition-colors"
          >
            {/* أيقونة + SVG */}
            <svg
              className="w-5 h-5 stroke-current"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            {showForm ? "إلغاء الإضافة" : "إضافة حصة جديدة"}
          </button>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-xl border border-violet-200 shadow-sm mb-8">
            <h3 className="text-lg font-semibold border-b-2 border-violet-100 pb-3 mb-4">
              تفاصيل الحصة الجديدة
            </h3>

            {formError && (
              <p className="text-red-500 text-sm mb-4">{formError}</p>
            )}
            {formSuccess && (
              <p className="text-green-500 text-sm mb-4">{formSuccess}</p>
            )}

            <form onSubmit={handleAddLesson} className="flex flex-col gap-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  عنوان الحصة:
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="مثال: الباب الأول - مقدمة في الفيزياء"
                  className="w-full p-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  رابط الفيديو أو الملف (اختياري):
                </label>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full p-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500 text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  وصف الحصة أو ملاحظات للطلاب:
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full p-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full md:w-auto self-end px-6 py-2.5 bg-green-500 text-white rounded-md font-bold hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {submitLoading ? "جاري الحفظ..." : "حفظ ونشر الحصة"}
              </button>
            </form>
          </div>
        )}

        {/* عرض الحصص المضافة */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">الحصص التي قمت بنشرها</h3>

          {loading ? (
            <p className="text-gray-500 text-center py-4">
              جاري تحميل الحصص...
            </p>
          ) : lessons.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <p className="text-gray-500">لم تقم بإضافة أي حصص حتى الآن.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex flex-col h-full hover:shadow-md transition-shadow"
                >
                  <div className="flex-grow">
                    <h4 className="font-bold text-lg text-gray-900 mb-2">
                      {lesson.title}
                    </h4>
                    {lesson.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                        {lesson.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2">
                    {lesson.link && (
                      <a
                        href={lesson.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-center w-full py-2 bg-blue-50 text-blue-700 font-medium rounded-md hover:bg-blue-100 transition-colors text-sm"
                      >
                        فتح الرابط
                      </a>
                    )}
                    <span className="text-[10px] text-gray-400 text-left">
                      {lesson.createdAt?.toDate().toLocaleDateString("ar-EG")}
                    </span>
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
