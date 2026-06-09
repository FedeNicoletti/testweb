import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ActiveStudentsCardProps {
  data: {
    courseTitle: string;
    count: number;
  }[];
}

export const ActiveStudentsCard = ({ data }: ActiveStudentsCardProps) => {
  const totalActive = data.reduce((sum, item) => sum + item.count, 0);

  if (data.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Students</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-4">{totalActive} total</div>
        <div className="space-y-2">
          {data.map((item) => (
            <div
              key={item.courseTitle}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-slate-600">{item.courseTitle}</span>
              <span className="font-medium">{item.count}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
