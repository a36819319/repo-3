import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCourseSchema, 
  insertAssignmentSchema, 
  insertGradeSchema,
  insertWeightSystemSchema,
  insertWeightCategorySchema
} from "@shared/schema";
import cron from "node-cron";

export async function registerRoutes(app: Express): Promise<Server> {
  // Keepalive/Health check endpoint for external pingers
  app.get("/ping", (req, res) => {
    res.json({ 
      status: "alive", 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  app.get("/health", (req, res) => {
    res.json({ 
      status: "healthy", 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage()
    });
  });

  // Course routes
  app.get("/api/courses", async (req, res) => {
    try {
      const courses = await storage.getCourses();
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.post("/api/courses", async (req, res) => {
    try {
      const validatedData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error) {
      res.status(400).json({ message: "Invalid course data", error });
    }
  });

  app.put("/api/courses/:id", async (req, res) => {
    try {
      const validatedData = insertCourseSchema.partial().parse(req.body);
      const course = await storage.updateCourse(req.params.id, validatedData);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      res.status(400).json({ message: "Invalid course data", error });
    }
  });

  app.delete("/api/courses/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCourse(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  // Assignment routes
  app.get("/api/assignments", async (req, res) => {
    try {
      const assignments = await storage.getAssignments();
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.get("/api/assignments/:id", async (req, res) => {
    try {
      const assignment = await storage.getAssignment(req.params.id);
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }
      res.json(assignment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assignment" });
    }
  });

  app.post("/api/assignments", async (req, res) => {
    try {
      const validatedData = insertAssignmentSchema.parse(req.body);
      const assignment = await storage.createAssignment(validatedData);
      res.status(201).json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid assignment data", error });
    }
  });

  app.put("/api/assignments/:id", async (req, res) => {
    try {
      const assignment = await storage.updateAssignment(req.params.id, req.body);
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }
      res.json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid assignment data", error });
    }
  });

  app.delete("/api/assignments/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAssignment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Assignment not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete assignment" });
    }
  });

  // Grade routes
  app.get("/api/grades", async (req, res) => {
    try {
      const grades = await storage.getGrades();
      res.json(grades);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grades" });
    }
  });

  app.get("/api/grades/:id", async (req, res) => {
    try {
      const grade = await storage.getGrade(req.params.id);
      if (!grade) {
        return res.status(404).json({ message: "Grade not found" });
      }
      res.json(grade);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grade" });
    }
  });

  app.post("/api/grades", async (req, res) => {
    try {
      const validatedData = insertGradeSchema.parse(req.body);
      const grade = await storage.createGrade(validatedData);
      res.status(201).json(grade);
    } catch (error) {
      res.status(400).json({ message: "Invalid grade data", error });
    }
  });

  app.put("/api/grades/:id", async (req, res) => {
    try {
      const validatedData = insertGradeSchema.partial().parse(req.body);
      const grade = await storage.updateGrade(req.params.id, validatedData);
      if (!grade) {
        return res.status(404).json({ message: "Grade not found" });
      }
      res.json(grade);
    } catch (error) {
      res.status(400).json({ message: "Invalid grade data", error });
    }
  });

  app.delete("/api/grades/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteGrade(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Grade not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete grade" });
    }
  });

  // Statistics endpoints
  app.get("/api/stats", async (req, res) => {
    try {
      const assignments = await storage.getAssignments();
      const grades = await storage.getGrades();
      const courses = await storage.getCourses();

      const pendingAssignments = assignments.filter(a => a.status === "pending").length;
      const overdueAssignments = assignments.filter(a => a.status === "overdue").length;
      const completedThisWeek = assignments.filter(a => {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return a.status === "completed" && new Date(a.createdAt) >= oneWeekAgo;
      }).length;

      // Calculate GPA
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

      const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00";

      res.json({
        gpa,
        pendingAssignments,
        overdueAssignments,
        completedThisWeek,
        totalCourses: courses.length,
        totalGrades: grades.length,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Weight System routes
  app.get("/api/weight-systems", async (req, res) => {
    try {
      const weightSystems = await storage.getWeightSystems();
      res.json(weightSystems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weight systems" });
    }
  });

  app.get("/api/weight-systems/:id", async (req, res) => {
    try {
      const weightSystem = await storage.getWeightSystem(req.params.id);
      if (!weightSystem) {
        return res.status(404).json({ message: "Weight system not found" });
      }
      res.json(weightSystem);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weight system" });
    }
  });

  app.post("/api/weight-systems", async (req, res) => {
    try {
      const validatedData = insertWeightSystemSchema.parse(req.body);
      const weightSystem = await storage.createWeightSystem(validatedData);
      res.status(201).json(weightSystem);
    } catch (error) {
      res.status(400).json({ message: "Invalid weight system data", error });
    }
  });

  app.put("/api/weight-systems/:id", async (req, res) => {
    try {
      const validatedData = insertWeightSystemSchema.partial().parse(req.body);
      const weightSystem = await storage.updateWeightSystem(req.params.id, validatedData);
      if (!weightSystem) {
        return res.status(404).json({ message: "Weight system not found" });
      }
      res.json(weightSystem);
    } catch (error) {
      res.status(400).json({ message: "Invalid weight system data", error });
    }
  });

  app.delete("/api/weight-systems/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWeightSystem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Weight system not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete weight system" });
    }
  });

  // Weight Category routes
  app.get("/api/weight-categories", async (req, res) => {
    try {
      const weightCategories = await storage.getWeightCategories();
      res.json(weightCategories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weight categories" });
    }
  });

  app.post("/api/weight-categories", async (req, res) => {
    try {
      const validatedData = insertWeightCategorySchema.parse(req.body);
      const weightCategory = await storage.createWeightCategory(validatedData);
      res.status(201).json(weightCategory);
    } catch (error) {
      res.status(400).json({ message: "Invalid weight category data", error });
    }
  });

  app.put("/api/weight-categories/:id", async (req, res) => {
    try {
      const validatedData = insertWeightCategorySchema.partial().parse(req.body);
      const weightCategory = await storage.updateWeightCategory(req.params.id, validatedData);
      if (!weightCategory) {
        return res.status(404).json({ message: "Weight category not found" });
      }
      res.json(weightCategory);
    } catch (error) {
      res.status(400).json({ message: "Invalid weight category data", error });
    }
  });

  app.delete("/api/weight-categories/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWeightCategory(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Weight category not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete weight category" });
    }
  });

  // Set up cron job for assignment reminders (runs every hour)
  cron.schedule('0 * * * *', async () => {
    try {
      const assignments = await storage.getAssignments();
      const now = new Date();
      const twoDaysFromNow = new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000));

      assignments.forEach(assignment => {
        const dueDate = new Date(assignment.dueDate);
        if (!assignment.completed && dueDate <= twoDaysFromNow && dueDate > now) {
          // In a real app, this would send push notifications or emails
          console.log(`Reminder: Assignment "${assignment.title}" is due in 2 days or less`);
        }
      });
    } catch (error) {
      console.error('Error running assignment reminder job:', error);
    }
  });

  // Keep-alive self-ping (runs every 10 minutes to prevent idle)
  cron.schedule('*/10 * * * *', async () => {
    try {
      const response = await fetch('http://localhost:5000/ping');
      if (response.ok) {
        console.log(`Keep-alive ping successful at ${new Date().toISOString()}`);
      }
    } catch (error) {
      console.log(`Keep-alive ping failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
