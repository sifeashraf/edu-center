import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function DELETE(request, { params }) {
  try {
    const admin = await requireAdmin(request);

    // الحل هنا: عملنا await للـ params قبل ما نسحب منها الـ uid
    const resolvedParams = await params;
    const uid = resolvedParams.uid;

    if (!uid) {
      return NextResponse.json(
        { error: "رقم تعريف المستخدم (uid) مفقود" },
        { status: 400 },
      );
    }

    if (admin.uid === uid) {
      return NextResponse.json(
        { error: "لا يمكنك حذف حساب الإدارة الخاص بك" },
        { status: 400 },
      );
    }

    await adminAuth.deleteUser(uid);
    await adminDb.collection("users").doc(uid).delete();

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "فشل في حذف المستخدم" },
      { status: 400 },
    );
  }
}
