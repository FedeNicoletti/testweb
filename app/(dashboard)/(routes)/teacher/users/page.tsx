import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";
import { Profile } from "@prisma/client";

const ProfilePage = async () => {
  const { userId } = auth();

  if (!userId) {
    return redirect("/");
  }

  // Cambiamos la consulta para obtener todos los perfiles sin aplicar ningún filtro
  const profiles = await db.profile.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  // Pasamos las columnas y los perfiles obtenidos a DataTable
  return ( 
    <div className="p-6">
      <DataTable<Profile, any> columns={columns} data={profiles} />
    </div>
   );
}
 
export default ProfilePage;
