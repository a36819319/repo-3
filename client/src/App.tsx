import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import { motion, AnimatePresence } from "framer-motion";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Courses from "@/pages/courses";
import Assignments from "@/pages/assignments";
import Grades from "@/pages/grades";
import Calendar from "@/pages/calendar";
import Sidebar from "@/components/layout/sidebar";
import MobileHeader from "@/components/layout/mobile-header";
import NotificationBanner from "@/components/notifications/notification-banner";

const pageVariants = {
  initial: {
    opacity: 0,
    x: 20,
    scale: 0.98
  },
  in: {
    opacity: 1,
    x: 0,
    scale: 1
  },
  out: {
    opacity: 0,
    x: -20,
    scale: 0.98
  }
};

const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.3
};

function AnimatedRoute({ component: Component, ...props }: any) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="w-full h-full"
    >
      <Component {...props} />
    </motion.div>
  );
}

function Router() {
  const [location] = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Switch location={location} key={location}>
        <Route path="/" component={(props) => <AnimatedRoute component={Dashboard} {...props} />} />
        <Route path="/courses" component={(props) => <AnimatedRoute component={Courses} {...props} />} />
        <Route path="/assignments" component={(props) => <AnimatedRoute component={Assignments} {...props} />} />
        <Route path="/grades" component={(props) => <AnimatedRoute component={Grades} {...props} />} />
        <Route path="/calendar" component={(props) => <AnimatedRoute component={Calendar} {...props} />} />
        <Route component={(props) => <AnimatedRoute component={NotFound} {...props} />} />
      </Switch>
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="academic-tracker-theme">
        <TooltipProvider>
          <div className="flex flex-col min-h-screen lg:flex-row">
            <MobileHeader />
            <Sidebar />
            <main className="flex-1 min-h-screen pt-16 lg:pt-0 relative overflow-hidden">
              <Router />
            </main>
          </div>
          <NotificationBanner />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
