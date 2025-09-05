import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull(),
  credits: integer("credits").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assignments = pgTable("assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  courseId: varchar("course_id").references(() => courses.id).notNull(),
  dueDate: timestamp("due_date").notNull(),
  priority: text("priority", { enum: ["low", "medium", "high"] }).notNull().default("medium"),
  status: text("status", { enum: ["pending", "completed", "overdue"] }).notNull().default("pending"),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const weightSystems = pgTable("weight_systems", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  courseId: varchar("course_id").references(() => courses.id), // null = global system
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const weightCategories = pgTable("weight_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  weightSystemId: varchar("weight_system_id").references(() => weightSystems.id).notNull(),
  name: text("name").notNull(), // "Homework", "Tests", "Final", etc.
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull(), // percentage like 30.00 for 30%
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const grades = pgTable("grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assignmentName: text("assignment_name").notNull(),
  courseId: varchar("course_id").references(() => courses.id).notNull(),
  score: decimal("score", { precision: 5, scale: 2 }).notNull(),
  maxScore: decimal("max_score", { precision: 5, scale: 2 }).notNull().default("100"),
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull().default("1"), // kept for backward compatibility
  categoryId: varchar("category_id").references(() => weightCategories.id), // new categorized weight system
  letterGrade: text("letter_grade"),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
});

export const insertAssignmentSchema = createInsertSchema(assignments).omit({
  id: true,
  createdAt: true,
  status: true,
}).extend({
  dueDate: z.string().transform((val) => new Date(val)),
});

export const insertWeightSystemSchema = createInsertSchema(weightSystems).omit({
  id: true,
  createdAt: true,
});

export const insertWeightCategorySchema = createInsertSchema(weightCategories).omit({
  id: true,
  createdAt: true,
}).extend({
  weight: z.number().min(0).max(100),
});

export const insertGradeSchema = createInsertSchema(grades).omit({
  id: true,
  createdAt: true,
  letterGrade: true,
}).extend({
  date: z.union([z.string(), z.date()]).transform((val) => val instanceof Date ? val : new Date(val)),
  score: z.number().min(0).max(1000),
  maxScore: z.number().min(1).max(1000),
  weight: z.number().min(0).max(100),
});

export type Course = typeof courses.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;
export type Grade = typeof grades.$inferSelect;
export type WeightSystem = typeof weightSystems.$inferSelect;
export type WeightCategory = typeof weightCategories.$inferSelect;

export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type InsertGrade = z.infer<typeof insertGradeSchema>;
export type InsertWeightSystem = z.infer<typeof insertWeightSystemSchema>;
export type InsertWeightCategory = z.infer<typeof insertWeightCategorySchema>;
