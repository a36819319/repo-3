import CalendarGrid from "@/components/calendar/calendar-grid";

export default function Calendar() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2">Calendar</h2>
        <p className="text-muted-foreground">View your assignments and deadlines</p>
      </div>

      <CalendarGrid />
    </div>
  );
}
