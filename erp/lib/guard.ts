import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";

// Las Server Actions son endpoints públicos: cada una debe comprobar la sesión.
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
