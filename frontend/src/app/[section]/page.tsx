import Hub from "@/hub/Hub";
import {notFound} from "next/navigation";
const sections = "courses articles read games opportunities contributors author contribute about mission contact privacy terms notifications submissions write badges manage".split(" ");
export default async function Section({params}:{params:Promise<{section:string}>}){
  if (process.env.NODE_ENV==="development" && (await params).section==="design-system") return <Hub/>;
  if (!sections.includes((await params).section)) notFound();
  return <Hub/>;
}
