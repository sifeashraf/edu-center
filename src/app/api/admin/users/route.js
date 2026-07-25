import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    await requireAdmin(request);

    const body = await request.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "").toUpperCase();
    const subject = body.subject ? String(body.subject).trim() : null;
    const bio = body.bio ? String(body.bio).trim() : "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
        { status: 400 },
      );
    }

    if (!["TEACHER", "STUDENT"].includes(role)) {
      return NextResponse.json(
        { error: "Role must be TEACHER or STUDENT" },
        { status: 400 },
      );
    }

    if (role === "TEACHER" && !subject) {
      return NextResponse.json(
        { error: "Teacher subject is required" },
        { status: 400 },
      );
    }

    const newUser = await adminAuth.createUser({
      email,
      password,
      displayName: name,
    });

    try {
      await adminDb
        .collection("users")
        .doc(newUser.uid)
        .set({
          name,
          email,
          role,
          subject: role === "TEACHER" ? subject : null,
          bio: role === "TEACHER" ? bio : "",
          assignedStudents: [],
          assignedTeachers: [],
          createdAt: FieldValue.serverTimestamp(),
        });
    } catch (error) {
      await adminAuth.deleteUser(newUser.uid);
      throw error;
    }

    return NextResponse.json({ uid: newUser.uid }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Could not create user" },
      { status: 400 },
    );
  }
}
