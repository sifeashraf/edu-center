"use client";
import { useEffect, useState } from "react";
import { getUsersByRole } from "@/lib/auth";
import UserHeader from "../_component/user-header/UserHeader";
import { Overview } from "../_component/admin/OverView";

import AddUserForm from "../_component/admin/AddUserForm";
import UsersList from "../_component/admin/UsersList";

export default function AdminDashboard() {
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  useEffect(() => {
    async function fetchData() {
      try {
        const [teachersData, studentsData] = await Promise.all([
          getUsersByRole("TEACHER"),
          getUsersByRole("STUDENT"),
        ]);
        setTeachers(teachersData);
        setStudents(studentsData);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    }
    fetchData();
  }, [refreshKey]);

  return (
    <>
      <UserHeader />
      <div className="px-4">
        <Overview />
        <AddUserForm
          teachers={teachers}
          students={students}
          onRefresh={triggerRefresh}
        />
        <UsersList
          teachers={teachers}
          students={students}
          onRefresh={triggerRefresh}
        />
      </div>
    </>
  );
}
