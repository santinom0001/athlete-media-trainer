import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { initTheme } from "./store";
import HomePage from "./pages/HomePage";
import InterviewPage from "./pages/InterviewPage";

export default function App() {
  useEffect(() => { initTheme(); }, []);
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/interview" component={InterviewPage} />
      <Route>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Page not found</p>
        </div>
      </Route>
    </Switch>
  );
}
