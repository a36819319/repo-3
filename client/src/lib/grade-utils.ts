export function calculateLetterGrade(percentage: number): string {
  if (percentage >= 97) return "A+";
  if (percentage >= 93) return "A";
  if (percentage >= 90) return "A-";
  if (percentage >= 87) return "B+";
  if (percentage >= 83) return "B";
  if (percentage >= 80) return "B-";
  if (percentage >= 77) return "C+";
  if (percentage >= 73) return "C";
  if (percentage >= 70) return "C-";
  if (percentage >= 67) return "D+";
  if (percentage >= 65) return "D";
  return "F";
}

export function calculateGPA(grades: any[], courses: any[]): number {
  let totalPoints = 0;
  let totalCredits = 0;

  for (const grade of grades) {
    const course = courses.find(c => c.id === grade.courseId);
    if (course) {
      const percentage = (Number(grade.score) / Number(grade.maxScore)) * 100;
      let points = 0;
      
      if (percentage >= 97) points = 4.0;
      else if (percentage >= 93) points = 4.0;
      else if (percentage >= 90) points = 3.7;
      else if (percentage >= 87) points = 3.3;
      else if (percentage >= 83) points = 3.0;
      else if (percentage >= 80) points = 2.7;
      else if (percentage >= 77) points = 2.3;
      else if (percentage >= 73) points = 2.0;
      else if (percentage >= 70) points = 1.7;
      else if (percentage >= 67) points = 1.3;
      else if (percentage >= 65) points = 1.0;
      else points = 0.0;

      totalPoints += points * course.credits * Number(grade.weight);
      totalCredits += course.credits * Number(grade.weight);
    }
  }

  return totalCredits > 0 ? totalPoints / totalCredits : 0;
}

export function getGradeColor(percentage: number): string {
  if (percentage >= 90) return "text-green-600";
  if (percentage >= 80) return "text-blue-600";
  if (percentage >= 70) return "text-yellow-600";
  if (percentage >= 60) return "text-orange-600";
  return "text-red-600";
}
