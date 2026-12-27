import { useContext, useState } from "react";
import { Link } from "react-router";
import type { Report } from "../types";
import UserContext from "../contexts/UserContext";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import { deleteReport } from "../utils/api";
import FilterButtons from "../components/FilterButtons";
import type { ChannelFilter } from "../components/FilterButtons";
import ReportItem from "../components/ReportItem";
import StatusMessage from "../components/StatusMessage";

type SortOrder = "newest" | "people";

const compare: Record<SortOrder, (a: Report, b: Report) => number> = {
  newest: (a, b) =>
    new Date(b.receivedOn).getTime() - new Date(a.receivedOn).getTime(),
  people: (a, b) => b.receivedCount - a.receivedCount,
};

export default function Reports() {
  usePageTitle("Reports");
  const { endSession } = useContext(UserContext);
  const {
    data: reports,
    setData: setReports,
    error,
  } = useFetch<Report[]>("/api/reports");
  const [filter, setFilter] = useState<ChannelFilter>("All");
  const [order, setOrder] = useState<SortOrder>("newest");
  const [deleteError, setDeleteError] = useState("");

  if (!reports) return <StatusMessage error={error} />;

  // filter() returns a new array, so sort() does not change the state.
  const visibleReports = reports
    .filter((report) => filter === "All" || report.channel === filter)
    .sort(compare[order]);

  const handleChange = (changed: Report) => {
    setReports(
      reports.map((report) => (report.id === changed.id ? changed : report))
    );
  };

  const handleDelete = async (report: Report) => {
    if (!confirm("Delete this report? This cannot be undone.")) return;
    const result = await deleteReport(report.id);
    if (result.status === "error") {
      setDeleteError(result.message);
      if (result.code === 401) endSession();
      return;
    }
    setDeleteError("");
    setReports(reports.filter((item) => item.id !== report.id));
  };

  return (
    <>
      <h1>Reports</h1>
      <p>
        Shared to warn others. Never open the links.
      </p>
      <Link to="/report" className="button">
        Report a scam
      </Link>
      <FilterButtons
        itemChannels={reports.map((report) => report.channel)}
        selected={filter}
        onSelect={setFilter}
      />
      <p>
        <label htmlFor="order">Sort: </label>
        <select
          id="order"
          value={order}
          onChange={(e) =>
            setOrder(e.target.value === "people" ? "people" : "newest")
          }
        >
          <option value="newest">Newest</option>
          <option value="people">Most people</option>
        </select>
      </p>
      {deleteError ? (
        <p className="error" role="alert">
          {deleteError}
        </p>
      ) : null}
      {visibleReports.length === 0 ? (
        <p>No reports here yet.</p>
      ) : (
        visibleReports.map((report) => (
          <ReportItem
            key={report.id}
            report={report}
            onChange={handleChange}
            onDelete={handleDelete}
          />
        ))
      )}
    </>
  );
}
