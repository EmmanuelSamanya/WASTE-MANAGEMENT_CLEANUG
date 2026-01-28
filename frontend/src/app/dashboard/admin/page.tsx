import { cookies } from "next/headers";
import { User } from "../../../../context/auth-context";
import { notFound } from "next/navigation";
import AdminDashboard from "../(dashboards)/AdminDasboard";

export default async function DashboardPage() {
  const userString = (await cookies()).get("u")?.value;

  if (!userString) {
    return notFound()
  }
  const user: User = JSON.parse(userString);
  // console.log(user.role);
  if(user.role === "ADMIN"){
    return <AdminDashboard role={user.role}/>
  }

  return notFound()
  
}