import { redirect } from "next/navigation";

// Legacy route — redirect to learner home
export default function OverviewRedirect() {
  redirect("/home");
}
