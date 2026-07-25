"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
export default function ProtectedRoute({ children, allowedRoles }) {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // لو لسه بيحمل بيانات الفايربيس، منعملش حاجة ونستنى
    if (loading) return;

    // لو مفيش مستخدم مسجل دخول أصلاً، نرجعه لصفحة تسجيل الدخول
    if (!profile) {
      router.push("/");
      return;
    }

    // لو المستخدم مسجل بس الـ role بتاعه مش ضمن المسموح بيهم للصفحة دي
    if (allowedRoles && !allowedRoles.includes(profile.role)) {
      // نوجهه للصفحة الخاصة بيه إجبارياً
      if (profile.role === "ADMIN") {
        router.push("/dashboard");
      } else if (profile.role === "TEACHER") {
        router.push("/teacher");
      } else if (profile.role === "STUDENT") {
        router.push("/student");
      } else {
        router.push("/");
      }
    }
  }, [profile, loading, router, allowedRoles]);

  // أثناء التحميل، نعرض شاشة بيضاء أو علامة تحميل عشان نمنع المستخدم يشوف محتوى الصفحة بالغلط
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <p className="text-violet-700 font-bold animate-pulse">
          جاري التحقق من الصلاحيات...
        </p>
      </div>
    );
  }

  // لو مفيش بروفايل أو الصلاحية مرفوضة، بنرجع null عشان الصفحة الأساسية متعملش Render نهائياً
  if (!profile || (allowedRoles && !allowedRoles.includes(profile.role))) {
    return null;
  }

  // لو كل حاجة تمام والصلاحية مطابقة، بنعرض محتوى الصفحة الأصلي
  return <>{children}</>;
}
