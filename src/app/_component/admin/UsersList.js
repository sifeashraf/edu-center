"use client";
import { adminDeleteUser, removeStudentFromTeacher } from "@/lib/auth";

export default function UsersList({ teachers, students, onRefresh }) {
  const handleDeleteUser = async (uid) => {
    if (
      !window.confirm(
        "هل أنت متأكد تماماً من حذف هذا الحساب نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
      )
    ) {
      return;
    }
    try {
      await adminDeleteUser(uid);
      onRefresh();
    } catch (err) {
      alert(err.message || "فشل حذف الحساب");
    }
  };

  const handleRemoveAssign = async (teacherId, studentId) => {
    if (!window.confirm("هل أنت متأكد من فك ارتباط هذا الطالب بالمدرس؟"))
      return;
    try {
      await removeStudentFromTeacher(teacherId, studentId);
      onRefresh();
    } catch (err) {
      alert(err.message || "فشل فك الارتباط");
    }
  };

  return (
    <div className="mt-8 bg-white p-6 rounded-lg border border-gray-200">
      <h3 className="mt-0 font-semibold text-lg">
        عرض وإدارة الحسابات المسجلة بقاعدة البيانات
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-5">
        {/* جدول المدرسين */}
        <div>
          <h4 className="font-medium text-gray-800 mb-3">
            المدرسين الحاليين ({teachers.length})
          </h4>
          <ul className="pr-0 list-none">
            {teachers.map((t) => {
              const currentTeacherId = t.uid || t.id; // تأمين قراءة الـ ID
              return (
                <li
                  key={currentTeacherId}
                  className="bg-gray-100 p-3 rounded-md mb-2 flex justify-between items-center"
                >
                  <span className="text-sm">
                    <strong className="text-gray-900">{t.name}</strong> - مادة{" "}
                    {t.subject || "غير محددة"} (
                    {t.assignedStudents?.length || 0} طالب)
                  </span>
                  <button
                    onClick={() => handleDeleteUser(currentTeacherId)}
                    className="px-3 py-1.5 bg-red-500 text-white border-none rounded-md cursor-pointer text-xs font-medium hover:bg-red-600 transition-colors"
                  >
                    حذف
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* جدول الطلاب */}
        <div>
          <h4 className="font-medium text-gray-800 mb-3">
            الطلاب الحاليين ({students.length})
          </h4>
          <ul className="pr-0 list-none">
            {students.map((s) => {
              const currentStudentId = s.uid || s.id; // تأمين قراءة الـ ID للطالب
              const assignedTeachers = teachers.filter((t) =>
                t.assignedStudents?.includes(currentStudentId),
              );

              return (
                <li
                  key={currentStudentId}
                  className="bg-gray-100 p-3 rounded-md mb-2 flex flex-col gap-3"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-sm">
                      <strong className="text-gray-900">{s.name}</strong> -{" "}
                      {s.email}
                    </span>

                    <button
                      onClick={() => handleDeleteUser(currentStudentId)}
                      className="px-3 py-1.5 bg-red-500 text-white border-none rounded-md cursor-pointer text-xs font-medium hover:bg-red-600 transition-colors"
                    >
                      حذف الطالب
                    </button>
                  </div>

                  {assignedTeachers.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {assignedTeachers.map((teacher) => {
                        const linkedTeacherId = teacher.uid || teacher.id; // تأمين قراءة الـ ID للمدرس المربوط
                        const teacherFirstName = teacher.name.split(" ")[0];
                        return (
                          <div
                            key={linkedTeacherId}
                            className="flex items-center gap-2 bg-blue-100 px-2 py-1 rounded-md border border-blue-200 w-fit"
                          >
                            <span className="text-xs text-blue-800 font-medium">
                              المدرس: {teacherFirstName} ({teacher.subject})
                            </span>
                            <button
                              onClick={() =>
                                handleRemoveAssign(
                                  linkedTeacherId,
                                  currentStudentId,
                                )
                              }
                              className="px-2 py-1 bg-yellow-500 text-white border-none rounded cursor-pointer text-[10px] font-bold hover:bg-yellow-600 transition-colors"
                            >
                              فك الارتباط
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
