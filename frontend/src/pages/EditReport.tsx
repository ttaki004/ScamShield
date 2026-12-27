import { useContext } from "react";
import { useNavigate, useParams } from "react-router";
import type { Report, ReportInput, Scam } from "../types";
import UserContext from "../contexts/UserContext";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import { updateReport } from "../utils/api";
import LoginRequired from "../components/LoginRequired";
import ReportForm from "../components/ReportForm";
import StatusMessage from "../components/StatusMessage";

// A separate component, so the report is loaded after the login and the
// server can say whether it belongs to this user.
function EditReportForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, endSession } = useContext(UserContext);
  const { data: scams, error: scamsError } = useFetch<Scam[]>("/api/scams");
  const { data: report, error: reportError } = useFetch<Report>(
    `/api/reports/${id}`
  );

  if (!scams || !report) {
    return <StatusMessage error={reportError || scamsError} />;
  }
  if (!report.isMine && !isAdmin) {
    return <p className="error">You can only edit your own reports.</p>;
  }

  const handleSave = async (input: ReportInput) => {
    const result = await updateReport(report.id, input);
    if (result.status === "error") {
      if (result.code === 401) endSession();
      return result.message;
    }
    navigate("/reports");
    return "";
  };

  return (
    <ReportForm
      scams={scams}
      initialValues={report}
      buttonLabel="Save changes"
      onSave={handleSave}
    />
  );
}

export default function EditReport() {
  usePageTitle("Edit report");

  return (
    <>
      <h1>Edit report</h1>
      <LoginRequired reason="Log in first.">
        <EditReportForm />
      </LoginRequired>
    </>
  );
}
