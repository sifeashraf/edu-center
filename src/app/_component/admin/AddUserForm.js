"use client";
import { useState } from "react";
import { adminCreateUser, assignStudentToTeacher } from "@/lib/auth";
import ProtectedRoute from "../ProtectedRoute/ProtectedRoute";

export default function AddUserForm({ teachers, students, onRefresh }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("TEACHER");
  const [subject, setSubject] = useState("");
  const [bio, setBio] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [createLoading, setCreateLoading] = useState(false);

  const [targetTeacher, setTargetTeacher] = useState("");
  const [targetStudent, setTargetStudent] = useState("");
  const [assignError, setAssignError] = useState("");
  const [assignSuccess, setAssignSuccess] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setCreateLoading(true);

    try {
      const profileData = {
        name: name.trim(),
        role: role,
        subject: role === "TEACHER" ? subject.trim() : null,
        bio: role === "TEACHER" ? bio.trim() : "",
      };

      await adminCreateUser(email, password, profileData);
      setFormSuccess(
        `تم إنشاء حساب ${role === "TEACHER" ? "المدرس" : "الطالب"} بنجاح!`,
      );

      setName("");
      setEmail("");
      setPassword("");
      setSubject("");
      setBio("");
      onRefresh(); 
    } catch (err) {
      setFormError(err.message || "فشلت عملية إنشاء الحساب");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setAssignError("");
    setAssignSuccess("");
    if (!targetTeacher || !targetStudent) {
      setAssignError("برجاء اختيار المدرس والطالب أولاً");
      return;
    }
    setAssignLoading(true);

    try {
      await assignStudentToTeacher(targetTeacher, targetStudent);
      setAssignSuccess("تم ربط الطالب بالمدرس وتحديث الصلاحيات بنجاح!");
      setTargetStudent("");
      onRefresh();
    } catch (err) {
      setAssignError(err.message || "فشلت عملية الربط");
    } finally {
      setAssignLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="mt-0 border-b-2 border-violet-600 pb-2.5 font-semibold text-lg">
            إضافة حساب جديد (مدرس / طالب)
          </h3>
          {formError && (
            <p className="text-red-500 text-sm mt-2">{formError}</p>
          )}
          {formSuccess && (
            <p className="text-green-500 text-sm mt-2">{formSuccess}</p>
          )}
          <form
            onSubmit={handleCreateUser}
            className="flex flex-col gap-4 mt-4"
          >
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                الاسم بالكامل:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                البريد الإلكتروني:
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full p-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                كلمة المرور الإفتراضية:
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full p-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                نوع الحساب الصلاحية:
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="TEACHER">مدرس (Teacher)</option>
                <option value="STUDENT">طالب (Student)</option>
              </select>
            </div>
            {role === "TEACHER" && (
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  المادة الدراسية للمدرس:
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  className="w-full p-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="مثال: فيزياء، رياضيات"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={createLoading}
              className="w-full p-2.5 bg-violet-800 text-white rounded-md cursor-pointer font-bold transition-colors disabled:opacity-50"
            >
              {createLoading
                ? "جاري حفظ الحساب..."
                : "تسجيل الحساب للمستخدم"}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="mt-0 border-b-2 border-violet-500 pb-2.5 font-semibold text-lg">
          </h3>
          {assignError && (
            <p className="text-red-500 text-sm mt-2">{assignError}</p>
          )}
          {assignSuccess && (
            <p className="text-green-500 text-sm mt-2">{assignSuccess}</p>
          )}
          <form onSubmit={handleAssign} className="flex flex-col gap-4 mt-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                اختر المدرس المستهدف:
              </label>
              <select
                value={targetTeacher}
                onChange={(e) => setTargetTeacher(e.target.value)}
                className="w-full p-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">-- اختر من قائمة المدرسين --</option>
                {teachers.map((t) => (
                  <option key={t.uid} value={t.uid}>
                    {t.name} ({t.subject})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                اختر الطالب المطلوب ربطه:
              </label>
              <select
                value={targetStudent}
                onChange={(e) => setTargetStudent(e.target.value)}
                className="w-full p-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">-- اختر من قائمة الطلاب --</option>
                {students.map((s) => (
                  <option key={s.uid} value={s.uid}>
                    {s.name} - {s.email}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={assignLoading}
              className="w-full p-2.5 bg-violet-800 text-white rounded-md cursor-pointer font-bold transition-colors disabled:opacity-50 mt-auto"
            >
              {assignLoading ? "جاري المعالجة..." : "اعتماد ربط الطالب بالمدرس"}
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
