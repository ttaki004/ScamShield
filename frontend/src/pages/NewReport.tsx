import { useContext } from "react";
import { useNavigate } from "react-router";
import type { ReportInput, Scam } from "../types";
import UserContext from "../contexts/UserContext";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import { createReport } from "../utils/api";
import { checkMessage } from "../utils/checkMessage";
import { getToday } from "../utils/date";
import LoginRequired from "../components/LoginRequired";
import ReportForm from "../components/ReportForm";
import StatusMessage from "../components/StatusMessage";

// Starts with the message from the checker, if there is one.
function getInitialValues(): ReportInput {
  const message = sessionStorage.getItem("draftMessage") ?? "";
  return {
    scamId: null,
    channel: "SMS",
    message,
    receivedOn: getToday(),
    redFlags: checkMessage(message).foundRules.map((rule) => rule.flag),
  };
}

export default function NewReport() {
  usePageTitle("Report a scam");
  const navigate = useNavigate();
  const { endSession } = useContext(UserContext);
  const { data: scams, error } = useFetch<Scam[]>("/api/scams");

  const handleSave = async (input: ReportInput) => {
    const result = await createReport(input);
    if (result.status === "error") {
      if (result.code === 401) {
        // The login expired. Keep the text, so it is still here after login.
        sessionStorage.setItem("draftMessage", input.message);
        endSession();
      }
      return result.message;
    }
    sessionStorage.setItem("draftMessage", "");
    navigate("/reports");
    return "";
  };

  return (
    <>
      <h1>Report a scam</h1>
      <p>Warn the next person. Nobody sees your username.</p>
      <LoginRequired reason="Log in first.">
        {scams ? (
          <ReportForm
            scams={scams}
            initialValues={getInitialValues()}
            buttonLabel="Publish report"
            onSave={handleSave}
          />
        ) : (
          <StatusMessage error={error} />
        )}
      </LoginRequired>
    </>
  );
}
