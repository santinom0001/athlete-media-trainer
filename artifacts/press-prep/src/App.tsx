import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { initTheme, loadSettings } from "./store";
import HomePage from "./pages/HomePage";
import InterviewPage from "./pages/InterviewPage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
  useEffect(() => { loadSettings(); initTheme(); }, []);
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/interview" component={InterviewPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Page not found</p>
        </div>
      </Route>
    </Switch>
  );
}
