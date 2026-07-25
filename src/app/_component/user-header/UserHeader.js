"use client";
import { useState, useRef, useEffect } from "react";
import { AiOutlineUser, AiOutlineLogout, AiOutlineDown } from "react-icons/ai";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import image from "../../../assets/maybelast.webp";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function UserHeader() {
  const { profile, loading } = useAuth();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("خطأ في تسجيل الخروج:", error);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="user-header flex justify-between items-center py-4">
      <div className="w-[120px] overflow-hidden flex items-center font-bold">
        <Image src={image} alt="Logo" className="w-full" />
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1">
            {loading ? (
              ""
            ) : (
              <span className="p-2 bg-violet-800 rounded-full">
                <AiOutlineUser color="white" />
              </span>
            )}
            <h1 className="font-medium text-gray-800">
              {loading ? "..." : profile?.name}
            </h1>
          </div>

          {!loading && (
            <AiOutlineDown
              size={14}
              className={`text-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          )}
        </button>

        {isOpen && (
          <div className="absolute left-0 mt-2 w-full min-w-[160px] bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors"
            >
              <AiOutlineLogout size={18} />
              <span className="text-sm font-bold">تسجيل الخروج</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
