import { cookies } from "next/headers";
import React from "react";
import { User } from "../../../context/auth-context";
import ResidentDashboard from "./(dashboards)/ResidentDashBoard";
import StaffDashboard from "./(dashboards)/StaffDashboard";
import AdminDashboard from "./(dashboards)/AdminDasboard";
import DriverDashboard from "./(dashboards)/DriverDashboard";

export default async function DashboardPage() {
  const userString = (await cookies()).get("u")?.value;

  if (!userString) {
    return (
      <div className="p-5 rounded-lg w-ful max-w-sm mx-auto bg-red-50 text-red-500">
        <p className="text-center">Failed to read your user data</p>
      </div>
    );
  }
  const user: User = JSON.parse(userString);
  switch (user.role) {
    case "RESIDENT":
      return <ResidentDashboard />;

    case "STAFF":
    case "ADMIN":
      return <StaffDashboard role={user.role} />;

    case "DRIVER":
      return <DriverDashboard />;

    default:
      return (
        <div className="p-5 rounded-lg w-ful max-w-sm mx-auto bg-red-50 text-red-500">
          <p className="text-center">Failed to read your user data</p>
        </div>
      );
  }
}
