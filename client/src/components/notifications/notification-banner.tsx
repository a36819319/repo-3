import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X, Bell } from "lucide-react";
import { checkUpcomingAssignments, formatDueDateMessage, requestNotificationPermission } from "@/lib/notification-utils";
import type { Assignment, Course } from "@shared/schema";

export default function NotificationBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentNotification, setCurrentNotification] = useState<any>(null);

  const { data: assignments = [] } = useQuery<Assignment[]>({
    queryKey: ["/api/assignments"],
    refetchInterval: 60000, // Check every minute
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  useEffect(() => {
    const upcomingAssignments = checkUpcomingAssignments(assignments);
    
    if (upcomingAssignments.length > 0) {
      const assignment = upcomingAssignments[0];
      const course = courses.find(c => c.id === assignment.courseId);
      
      setCurrentNotification({
        assignment,
        course,
        message: formatDueDateMessage(assignment),
      });
      setIsVisible(true);

      // Request notification permission and show browser notification
      requestNotificationPermission().then(permission => {
        if (permission === "granted") {
          new Notification("Assignment Due Soon!", {
            body: `${assignment.title} is due soon in ${course?.name || 'your course'}`,
            icon: "/favicon.ico",
            tag: "assignment-reminder",
          });
        }
      });

      // Auto-hide after 10 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [assignments, courses]);

  if (!isVisible || !currentNotification) {
    return null;
  }

  return (
    <div 
      data-testid="notification-banner"
      className="fixed top-4 right-4 z-40 max-w-sm"
    >
      <div className="bg-amber-100 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bell className="w-4 h-4 mr-2" />
            <div>
              <p className="font-medium text-sm" data-testid="notification-title">
                Assignment Due Soon!
              </p>
              <p className="text-xs" data-testid="notification-message">
                {currentNotification.assignment.title} in {currentNotification.course?.name} - {currentNotification.message}
              </p>
            </div>
          </div>
          <button 
            data-testid="button-close-notification"
            onClick={() => setIsVisible(false)}
            className="text-amber-600 hover:text-amber-800 ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
