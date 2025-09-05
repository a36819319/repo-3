export function checkUpcomingAssignments(assignments: any[]): any[] {
  const now = new Date();
  const twoDaysFromNow = new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000));

  return assignments.filter(assignment => {
    const dueDate = new Date(assignment.dueDate);
    return !assignment.completed && 
           dueDate <= twoDaysFromNow && 
           dueDate > now &&
           assignment.status !== "overdue";
  });
}

export function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!("Notification" in window)) {
    return Promise.resolve("denied");
  }

  if (Notification.permission === "granted") {
    return Promise.resolve("granted");
  }

  if (Notification.permission !== "denied") {
    return Notification.requestPermission();
  }

  return Promise.resolve("denied");
}

export function showBrowserNotification(title: string, body: string, icon?: string) {
  if (Notification.permission === "granted") {
    new Notification(title, {
      body,
      icon: icon || "/favicon.ico",
      tag: "assignment-reminder",
    });
  }
}

export function getDaysUntilDue(dueDate: string): number {
  const now = new Date();
  const due = new Date(dueDate);
  const diffTime = due.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function formatDueDateMessage(assignment: any): string {
  const daysLeft = getDaysUntilDue(assignment.dueDate);
  
  if (daysLeft < 0) {
    return "Overdue";
  } else if (daysLeft === 0) {
    return "Due today";
  } else if (daysLeft === 1) {
    return "Due tomorrow";
  } else {
    return `${daysLeft} days left`;
  }
}
