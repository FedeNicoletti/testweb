"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { Power, PowerOff, Undo2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { isTeacher } from "@/lib/teacher";

import { SearchInput } from "./search-input";

export const NavbarRoutes = () => {
  const { userId } = useAuth();
  const pathname = usePathname();

  const isTeacherPage = pathname?.startsWith("/teacher");
  const isCoursePage = pathname?.includes("/teacher/courses/");
  const isSearchPage = pathname === "/search";
  return (
    <>
      {isSearchPage && (
        <div className="hidden md:block">
          <SearchInput />
        </div>
      )}
      <div className="flex gap-x-2 ml-auto">
        {isTeacherPage ? (
          <Link href="/">
            <Button size="sm" variant="ghost">
              <PowerOff className="h-4 w-4 mr-2" />
              Teacher Mode
            </Button>
          </Link>
        ) : (
          <>
            {isCoursePage ? (
              <Link href="/teacher/courses">
                <Button size="sm" variant="ghost">
                  <Undo2 className="h-4 w-4 mr-2" />
                  Back to courses
                </Button>
              </Link>
            ) : isTeacher(userId) ? (
              <Link href="/teacher/courses">
                <Button size="sm" variant="ghost">
                  <Power className="h-4 w-4 mr-2" />
                  Teacher mode
                </Button>
              </Link>
            ) : null}
            <UserButton afterSignOutUrl="/" />
          </>
        )}
      </div>
    </>
  );
};
