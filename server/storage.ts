import { 
  courses, 
  assignments, 
  grades, 
  weightSystems, 
  weightCategories,
  type Course, 
  type Assignment, 
  type Grade, 
  type WeightSystem,
  type WeightCategory,
  type InsertCourse, 
  type InsertAssignment, 
  type InsertGrade,
  type InsertWeightSystem,
  type InsertWeightCategory
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Courses
  getCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course | undefined>;
  deleteCourse(id: string): Promise<boolean>;

  // Assignments
  getAssignments(): Promise<Assignment[]>;
  getAssignment(id: string): Promise<Assignment | undefined>;
  getAssignmentsByCourse(courseId: string): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  updateAssignment(id: string, assignment: Partial<Assignment>): Promise<Assignment | undefined>;
  deleteAssignment(id: string): Promise<boolean>;

  // Grades
  getGrades(): Promise<Grade[]>;
  getGrade(id: string): Promise<Grade | undefined>;
  getGradesByCourse(courseId: string): Promise<Grade[]>;
  createGrade(grade: InsertGrade): Promise<Grade>;
  updateGrade(id: string, grade: Partial<InsertGrade>): Promise<Grade | undefined>;
  deleteGrade(id: string): Promise<boolean>;

  // Weight Systems
  getWeightSystems(): Promise<(WeightSystem & { categories: WeightCategory[] })[]>;
  getWeightSystem(id: string): Promise<(WeightSystem & { categories: WeightCategory[] }) | undefined>;
  createWeightSystem(weightSystem: InsertWeightSystem): Promise<WeightSystem>;
  updateWeightSystem(id: string, weightSystem: Partial<InsertWeightSystem>): Promise<WeightSystem | undefined>;
  deleteWeightSystem(id: string): Promise<boolean>;

  // Weight Categories
  getWeightCategories(): Promise<WeightCategory[]>;
  getWeightCategoriesBySystem(weightSystemId: string): Promise<WeightCategory[]>;
  createWeightCategory(weightCategory: InsertWeightCategory): Promise<WeightCategory>;
  updateWeightCategory(id: string, weightCategory: Partial<InsertWeightCategory>): Promise<WeightCategory | undefined>;
  deleteWeightCategory(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private courses: Map<string, Course>;
  private assignments: Map<string, Assignment>;
  private grades: Map<string, Grade>;

  constructor() {
    this.courses = new Map();
    this.assignments = new Map();
    this.grades = new Map();
    
    // Initialize with some default courses
    this.initializeDefaultCourses();
  }

  private initializeDefaultCourses() {
    const defaultCourses = [
      { name: "Calculus II", code: "MATH 152", credits: 4 },
      { name: "English Literature", code: "ENGL 201", credits: 3 },
      { name: "Chemistry 201", code: "CHEM 201", credits: 4 },
      { name: "History 101", code: "HIST 101", credits: 3 },
      { name: "Physics 101", code: "PHYS 101", credits: 4 },
      { name: "Philosophy 205", code: "PHIL 205", credits: 3 },
    ];

    defaultCourses.forEach(courseData => {
      const id = randomUUID();
      const course: Course = {
        id,
        name: courseData.name,
        code: courseData.code,
        credits: courseData.credits,
        createdAt: new Date(),
      };
      this.courses.set(id, course);
    });
  }

  private calculateLetterGrade(percentage: number): string {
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

  private updateAssignmentStatus(assignment: Assignment): Assignment {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    
    if (assignment.completed) {
      assignment.status = "completed";
    } else if (dueDate < now) {
      assignment.status = "overdue";
    } else {
      assignment.status = "pending";
    }
    
    return assignment;
  }

  // Course methods
  async getCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async getCourse(id: string): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = {
      ...insertCourse,
      credits: insertCourse.credits || 3,
      id,
      createdAt: new Date(),
    };
    this.courses.set(id, course);
    return course;
  }

  async updateCourse(id: string, courseData: Partial<InsertCourse>): Promise<Course | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;

    const updatedCourse = { ...course, ...courseData };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  async deleteCourse(id: string): Promise<boolean> {
    return this.courses.delete(id);
  }

  // Assignment methods
  async getAssignments(): Promise<Assignment[]> {
    const assignments = Array.from(this.assignments.values());
    return assignments.map(assignment => this.updateAssignmentStatus(assignment));
  }

  async getAssignment(id: string): Promise<Assignment | undefined> {
    const assignment = this.assignments.get(id);
    return assignment ? this.updateAssignmentStatus(assignment) : undefined;
  }

  async getAssignmentsByCourse(courseId: string): Promise<Assignment[]> {
    const assignments = Array.from(this.assignments.values())
      .filter(assignment => assignment.courseId === courseId);
    return assignments.map(assignment => this.updateAssignmentStatus(assignment));
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const id = randomUUID();
    const assignment: Assignment = {
      id,
      title: insertAssignment.title,
      description: insertAssignment.description || null,
      courseId: insertAssignment.courseId,
      dueDate: insertAssignment.dueDate,
      priority: insertAssignment.priority || "medium",
      status: "pending",
      completed: false,
      createdAt: new Date(),
    };
    
    const updatedAssignment = this.updateAssignmentStatus(assignment);
    this.assignments.set(id, updatedAssignment);
    return updatedAssignment;
  }

  async updateAssignment(id: string, assignmentData: Partial<Assignment>): Promise<Assignment | undefined> {
    const assignment = this.assignments.get(id);
    if (!assignment) return undefined;

    const updatedAssignment = { ...assignment, ...assignmentData };
    const finalAssignment = this.updateAssignmentStatus(updatedAssignment);
    this.assignments.set(id, finalAssignment);
    return finalAssignment;
  }

  async deleteAssignment(id: string): Promise<boolean> {
    return this.assignments.delete(id);
  }

  // Grade methods
  async getGrades(): Promise<Grade[]> {
    return Array.from(this.grades.values());
  }

  async getGrade(id: string): Promise<Grade | undefined> {
    return this.grades.get(id);
  }

  async getGradesByCourse(courseId: string): Promise<Grade[]> {
    return Array.from(this.grades.values())
      .filter(grade => grade.courseId === courseId);
  }

  async createGrade(insertGrade: InsertGrade): Promise<Grade> {
    const id = randomUUID();
    const percentage = (Number(insertGrade.score) / Number(insertGrade.maxScore)) * 100;
    const letterGrade = this.calculateLetterGrade(percentage);
    
    const grade: Grade = {
      id,
      assignmentName: insertGrade.assignmentName,
      courseId: insertGrade.courseId,
      score: insertGrade.score.toString(),
      maxScore: (insertGrade.maxScore || 100).toString(),
      weight: (insertGrade.weight || 1).toString(),
      categoryId: insertGrade.categoryId || null,
      letterGrade,
      date: insertGrade.date,
      createdAt: new Date(),
    };
    
    this.grades.set(id, grade);
    return grade;
  }

  async updateGrade(id: string, gradeData: Partial<InsertGrade>): Promise<Grade | undefined> {
    const grade = this.grades.get(id);
    if (!grade) return undefined;

    const updatedGrade = { 
      ...grade, 
      assignmentName: gradeData.assignmentName || grade.assignmentName,
      courseId: gradeData.courseId || grade.courseId,
      score: gradeData.score?.toString() || grade.score,
      maxScore: gradeData.maxScore?.toString() || grade.maxScore,
      weight: gradeData.weight?.toString() || grade.weight,
      date: gradeData.date || grade.date
    };
    
    if (gradeData.score !== undefined) {
      const percentage = (Number(gradeData.score) / Number(updatedGrade.maxScore)) * 100;
      updatedGrade.letterGrade = this.calculateLetterGrade(percentage);
    }
    
    this.grades.set(id, updatedGrade);
    return updatedGrade;
  }

  async deleteGrade(id: string): Promise<boolean> {
    return this.grades.delete(id);
  }

  // Weight System methods (placeholder for MemStorage)
  async getWeightSystems(): Promise<(WeightSystem & { categories: WeightCategory[] })[]> {
    return [];
  }

  async getWeightSystem(id: string): Promise<(WeightSystem & { categories: WeightCategory[] }) | undefined> {
    return undefined;
  }

  async createWeightSystem(weightSystem: InsertWeightSystem): Promise<WeightSystem> {
    throw new Error("Weight systems not implemented in MemStorage");
  }

  async updateWeightSystem(id: string, weightSystem: Partial<InsertWeightSystem>): Promise<WeightSystem | undefined> {
    return undefined;
  }

  async deleteWeightSystem(id: string): Promise<boolean> {
    return false;
  }

  async getWeightCategories(): Promise<WeightCategory[]> {
    return [];
  }

  async getWeightCategoriesBySystem(weightSystemId: string): Promise<WeightCategory[]> {
    return [];
  }

  async createWeightCategory(weightCategory: InsertWeightCategory): Promise<WeightCategory> {
    throw new Error("Weight categories not implemented in MemStorage");
  }

  async updateWeightCategory(id: string, weightCategory: Partial<InsertWeightCategory>): Promise<WeightCategory | undefined> {
    return undefined;
  }

  async deleteWeightCategory(id: string): Promise<boolean> {
    return false;
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  private calculateLetterGrade(percentage: number): string {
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

  private updateAssignmentStatus(assignment: Assignment): Assignment {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    
    if (assignment.completed) {
      assignment.status = "completed";
    } else if (dueDate < now) {
      assignment.status = "overdue";
    } else {
      assignment.status = "pending";
    }
    
    return assignment;
  }

  // Course methods
  async getCourses(): Promise<Course[]> {
    try {
      return await db.select().from(courses);
    } catch (error) {
      console.error('Database error in getCourses:', error);
      throw error;
    }
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const [course] = await db
      .insert(courses)
      .values(insertCourse)
      .returning();
    return course;
  }

  async updateCourse(id: string, courseData: Partial<InsertCourse>): Promise<Course | undefined> {
    const [course] = await db
      .update(courses)
      .set(courseData)
      .where(eq(courses.id, id))
      .returning();
    return course || undefined;
  }

  async deleteCourse(id: string): Promise<boolean> {
    const result = await db.delete(courses).where(eq(courses.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Assignment methods
  async getAssignments(): Promise<Assignment[]> {
    const allAssignments = await db.select().from(assignments);
    return allAssignments.map(assignment => this.updateAssignmentStatus(assignment));
  }

  async getAssignment(id: string): Promise<Assignment | undefined> {
    const [assignment] = await db.select().from(assignments).where(eq(assignments.id, id));
    return assignment ? this.updateAssignmentStatus(assignment) : undefined;
  }

  async getAssignmentsByCourse(courseId: string): Promise<Assignment[]> {
    const courseAssignments = await db.select().from(assignments).where(eq(assignments.courseId, courseId));
    return courseAssignments.map(assignment => this.updateAssignmentStatus(assignment));
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db
      .insert(assignments)
      .values(insertAssignment)
      .returning();
    return this.updateAssignmentStatus(assignment);
  }

  async updateAssignment(id: string, assignmentData: Partial<Assignment>): Promise<Assignment | undefined> {
    const [assignment] = await db
      .update(assignments)
      .set(assignmentData)
      .where(eq(assignments.id, id))
      .returning();
    return assignment ? this.updateAssignmentStatus(assignment) : undefined;
  }

  async deleteAssignment(id: string): Promise<boolean> {
    const result = await db.delete(assignments).where(eq(assignments.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Grade methods
  async getGrades(): Promise<Grade[]> {
    return await db.select().from(grades);
  }

  async getGrade(id: string): Promise<Grade | undefined> {
    const [grade] = await db.select().from(grades).where(eq(grades.id, id));
    return grade || undefined;
  }

  async getGradesByCourse(courseId: string): Promise<Grade[]> {
    return await db.select().from(grades).where(eq(grades.courseId, courseId));
  }

  async createGrade(insertGrade: InsertGrade): Promise<Grade> {
    const percentage = (Number(insertGrade.score) / Number(insertGrade.maxScore || 100)) * 100;
    const letterGrade = this.calculateLetterGrade(percentage);
    
    const gradeData = {
      ...insertGrade,
      letterGrade,
      maxScore: (insertGrade.maxScore || 100).toString(),
      weight: (insertGrade.weight || 1).toString(),
      score: insertGrade.score.toString(),
    };
    
    const [grade] = await db
      .insert(grades)
      .values(gradeData)
      .returning();
    return grade;
  }

  async updateGrade(id: string, gradeData: Partial<InsertGrade>): Promise<Grade | undefined> {
    let updateData: any = { ...gradeData };
    
    if (gradeData.score !== undefined) {
      const currentGrade = await this.getGrade(id);
      if (currentGrade) {
        const percentage = (Number(gradeData.score) / Number(gradeData.maxScore || currentGrade.maxScore)) * 100;
        updateData.letterGrade = this.calculateLetterGrade(percentage);
      }
      updateData.score = gradeData.score.toString();
    }
    if (gradeData.maxScore !== undefined) {
      updateData.maxScore = gradeData.maxScore.toString();
    }
    if (gradeData.weight !== undefined) {
      updateData.weight = gradeData.weight.toString();
    }
    
    const [grade] = await db
      .update(grades)
      .set(updateData)
      .where(eq(grades.id, id))
      .returning();
    return grade || undefined;
  }

  async deleteGrade(id: string): Promise<boolean> {
    const result = await db.delete(grades).where(eq(grades.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Initialize default data if database is empty
  async initializeDefaultData(): Promise<void> {
    try {
      const existingCourses = await this.getCourses();
      console.log(`Found ${existingCourses.length} existing courses`);
      
      if (existingCourses.length === 0) {
        console.log('Initializing default courses...');
        const defaultCourses = [
          { name: "Calculus II", code: "MATH 152", credits: 4 },
          { name: "English Literature", code: "ENGL 201", credits: 3 },
          { name: "Chemistry 201", code: "CHEM 201", credits: 4 },
          { name: "History 101", code: "HIST 101", credits: 3 },
          { name: "Physics 101", code: "PHYS 101", credits: 4 },
          { name: "Philosophy 205", code: "PHIL 205", credits: 3 },
        ];

        for (const courseData of defaultCourses) {
          const course = await this.createCourse(courseData);
          console.log(`Created course: ${course.name} (${course.code})`);
        }
        console.log('Default courses initialized successfully');
      }
    } catch (error) {
      console.error('Error initializing default data:', error);
    }
  }

  // Weight System methods
  async getWeightSystems(): Promise<(WeightSystem & { categories: WeightCategory[] })[]> {
    const systems = await db.select().from(weightSystems);
    const categories = await db.select().from(weightCategories);
    
    return systems.map(system => ({
      ...system,
      categories: categories.filter(cat => cat.weightSystemId === system.id)
    }));
  }

  async getWeightSystem(id: string): Promise<(WeightSystem & { categories: WeightCategory[] }) | undefined> {
    const [system] = await db.select().from(weightSystems).where(eq(weightSystems.id, id));
    if (!system) return undefined;
    
    const categories = await db.select().from(weightCategories).where(eq(weightCategories.weightSystemId, id));
    
    return {
      ...system,
      categories
    };
  }

  async createWeightSystem(weightSystem: InsertWeightSystem): Promise<WeightSystem> {
    const [system] = await db.insert(weightSystems).values(weightSystem).returning();
    return system;
  }

  async updateWeightSystem(id: string, weightSystem: Partial<InsertWeightSystem>): Promise<WeightSystem | undefined> {
    const [updatedSystem] = await db
      .update(weightSystems)
      .set(weightSystem)
      .where(eq(weightSystems.id, id))
      .returning();
    return updatedSystem || undefined;
  }

  async deleteWeightSystem(id: string): Promise<boolean> {
    // Delete categories first due to foreign key constraint
    await db.delete(weightCategories).where(eq(weightCategories.weightSystemId, id));
    const result = await db.delete(weightSystems).where(eq(weightSystems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Weight Category methods
  async getWeightCategories(): Promise<WeightCategory[]> {
    return await db.select().from(weightCategories);
  }

  async getWeightCategoriesBySystem(weightSystemId: string): Promise<WeightCategory[]> {
    return await db.select().from(weightCategories).where(eq(weightCategories.weightSystemId, weightSystemId));
  }

  async createWeightCategory(weightCategory: InsertWeightCategory): Promise<WeightCategory> {
    const categoryData = {
      ...weightCategory,
      weight: weightCategory.weight.toString(),
    };
    const [category] = await db.insert(weightCategories).values(categoryData).returning();
    return category;
  }

  async updateWeightCategory(id: string, weightCategory: Partial<InsertWeightCategory>): Promise<WeightCategory | undefined> {
    let updateData: any = { ...weightCategory };
    if (weightCategory.weight !== undefined) {
      updateData.weight = weightCategory.weight.toString();
    }
    
    const [updatedCategory] = await db
      .update(weightCategories)
      .set(updateData)
      .where(eq(weightCategories.id, id))
      .returning();
    return updatedCategory || undefined;
  }

  async deleteWeightCategory(id: string): Promise<boolean> {
    const result = await db.delete(weightCategories).where(eq(weightCategories.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

// Create storage instance
let _storage: DatabaseStorage | null = null;

export const getStorage = async (): Promise<DatabaseStorage> => {
  if (!_storage) {
    _storage = new DatabaseStorage();
    await _storage.initializeDefaultData();
  }
  return _storage;
};

export const storage = {
  getCourses: async () => (await getStorage()).getCourses(),
  getCourse: async (id: string) => (await getStorage()).getCourse(id),
  createCourse: async (course: InsertCourse) => (await getStorage()).createCourse(course),
  updateCourse: async (id: string, course: Partial<InsertCourse>) => (await getStorage()).updateCourse(id, course),
  deleteCourse: async (id: string) => (await getStorage()).deleteCourse(id),
  getAssignments: async () => (await getStorage()).getAssignments(),
  getAssignment: async (id: string) => (await getStorage()).getAssignment(id),
  getAssignmentsByCourse: async (courseId: string) => (await getStorage()).getAssignmentsByCourse(courseId),
  createAssignment: async (assignment: InsertAssignment) => (await getStorage()).createAssignment(assignment),
  updateAssignment: async (id: string, assignment: Partial<Assignment>) => (await getStorage()).updateAssignment(id, assignment),
  deleteAssignment: async (id: string) => (await getStorage()).deleteAssignment(id),
  getGrades: async () => (await getStorage()).getGrades(),
  getGrade: async (id: string) => (await getStorage()).getGrade(id),
  getGradesByCourse: async (courseId: string) => (await getStorage()).getGradesByCourse(courseId),
  createGrade: async (grade: InsertGrade) => (await getStorage()).createGrade(grade),
  updateGrade: async (id: string, grade: Partial<InsertGrade>) => (await getStorage()).updateGrade(id, grade),
  deleteGrade: async (id: string) => (await getStorage()).deleteGrade(id),
  getWeightSystems: async () => (await getStorage()).getWeightSystems(),
  getWeightSystem: async (id: string) => (await getStorage()).getWeightSystem(id),
  createWeightSystem: async (weightSystem: InsertWeightSystem) => (await getStorage()).createWeightSystem(weightSystem),
  updateWeightSystem: async (id: string, weightSystem: Partial<InsertWeightSystem>) => (await getStorage()).updateWeightSystem(id, weightSystem),
  deleteWeightSystem: async (id: string) => (await getStorage()).deleteWeightSystem(id),
  getWeightCategories: async () => (await getStorage()).getWeightCategories(),
  getWeightCategoriesBySystem: async (weightSystemId: string) => (await getStorage()).getWeightCategoriesBySystem(weightSystemId),
  createWeightCategory: async (weightCategory: InsertWeightCategory) => (await getStorage()).createWeightCategory(weightCategory),
  updateWeightCategory: async (id: string, weightCategory: Partial<InsertWeightCategory>) => (await getStorage()).updateWeightCategory(id, weightCategory),
  deleteWeightCategory: async (id: string) => (await getStorage()).deleteWeightCategory(id)
};
