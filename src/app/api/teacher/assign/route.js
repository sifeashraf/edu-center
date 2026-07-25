import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const currentUser = await verifyRequest(request);
    const body = await request.json();

    const studentUid = String(body.studentUid || "");
    const teacherUid =
      currentUser.profile.role === "ADMIN"
        ? String(body.teacherUid || "")
        : currentUser.uid;

    if (!teacherUid || !studentUid) {
      return NextResponse.json(
        { error: "teacherUid and studentUid are required" },
        { status: 400 },
      );
    }

    const teacherRef = adminDb.collection("users").doc(teacherUid);
    const studentRef = adminDb.collection("users").doc(studentUid);

    const [teacherSnap, studentSnap] = await Promise.all([
      teacherRef.get(),
      studentRef.get(),
    ]);

    if (!teacherSnap.exists || teacherSnap.data().role !== "TEACHER") {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    if (!studentSnap.exists || studentSnap.data().role !== "STUDENT") {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    await adminDb.runTransaction(async (transaction) => {
      transaction.update(teacherRef, {
        assignedStudents: FieldValue.arrayUnion(studentUid),
      });
      transaction.update(studentRef, {
        assignedTeachers: FieldValue.arrayUnion(teacherUid),
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Could not assign student" },
      { status: 400 },
    );
  }
}

export async function DELETE(request) {
  try {
    const currentUser = await verifyRequest(request);
    const body = await request.json();

    const studentUid = String(body.studentUid || "");
    const teacherUid =
      currentUser.profile.role === "ADMIN"
        ? String(body.teacherUid || "")
        : currentUser.uid;

    if (!teacherUid || !studentUid) {
      return NextResponse.json(
        { error: "teacherUid and studentUid are required" },
        { status: 400 },
      );
    }

    const teacherRef = adminDb.collection("users").doc(teacherUid);
    const studentRef = adminDb.collection("users").doc(studentUid);

    await adminDb.runTransaction(async (transaction) => {
      transaction.update(teacherRef, {
        assignedStudents: FieldValue.arrayRemove(studentUid),
      });
      transaction.update(studentRef, {
        assignedTeachers: FieldValue.arrayRemove(teacherUid),
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Could not remove student" },
      { status: 400 },
    );
  }
}
