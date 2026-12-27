import { Routes, Route } from "react-router";
import NotificationsContext from "./contexts/NotificationsContext";
import SettingsContext from "./contexts/SettingsContext";
import UserContext from "./contexts/UserContext";
import useNotifications from "./hooks/useNotifications";
import useSession from "./hooks/useSession";
import useSettings from "./hooks/useSettings";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ScamLibrary from "./pages/ScamLibrary";
import ScamDetails from "./pages/ScamDetails";
import MessageChecker from "./pages/MessageChecker";
import Reports from "./pages/Reports";
import NewReport from "./pages/NewReport";
import EditReport from "./pages/EditReport";
import Quiz from "./pages/Quiz";
import Help from "./pages/Help";
import Account from "./pages/Account";
import Notifications from "./pages/Notifications";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

export default function App() {
  const settings = useSettings();
  const session = useSession();
  const notifications = useNotifications(session.username);

  return (
    <SettingsContext value={settings}>
      <UserContext value={session}>
        <NotificationsContext value={notifications}>
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/check" element={<MessageChecker />} />
              <Route path="/scams" element={<ScamLibrary />} />
              <Route path="/scams/:id" element={<ScamDetails />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/report" element={<NewReport />} />
              <Route path="/edit/:id" element={<EditReport />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/help" element={<Help />} />
              <Route path="/account" element={<Account />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/:page" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </NotificationsContext>
      </UserContext>
    </SettingsContext>
  );
}
