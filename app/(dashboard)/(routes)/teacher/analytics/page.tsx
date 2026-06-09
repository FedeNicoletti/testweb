import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs";

import { AnalyticsDashboard } from "./_components/analytics-dashboard";

const AnalyticsPage = async () => {
  const { userId } = auth();

  if (!userId) {
    return redirect("/");
  }

  return <AnalyticsDashboard userId={userId} />;
};

export default AnalyticsPage;
