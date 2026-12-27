import { useState } from "react";
import type { Report } from "../types";
import styles from "./ReportTable.module.css";

type Row = {
  title: string;
  reports: number;
  people: number;
};

type Column = "title" | "reports" | "people";

const columns: { id: Column; label: string }[] = [
  { id: "title", label: "Scam type" },
  { id: "reports", label: "Reports" },
  { id: "people", label: "People" },
];

type ReportTableProps = {
  reports: Report[];
};

// Adds up the reports of each scam type.
function createRows(reports: Report[]): Row[] {
  const rows: Row[] = [];
  reports.forEach((report) => {
    const row = rows.filter((item) => item.title === report.scamTitle)[0];
    if (row) {
      row.reports += 1;
      row.people += report.receivedCount;
    } else {
      rows.push({
        title: report.scamTitle,
        reports: 1,
        people: report.receivedCount,
      });
    }
  });
  return rows;
}

// One compare function for each column.
const compare: Record<Column, (a: Row, b: Row) => number> = {
  title: (a, b) => (a.title < b.title ? -1 : 1),
  reports: (a, b) => a.reports - b.reports,
  people: (a, b) => a.people - b.people,
};

export default function ReportTable({ reports }: ReportTableProps) {
  const [sortBy, setSortBy] = useState<Column>("people");
  const [isAscending, setIsAscending] = useState(false);

  const rows = createRows(reports).sort(compare[sortBy]);
  if (!isAscending) {
    rows.reverse();
  }

  // A second click on the same header turns the order around.
  const handleSort = (column: Column) => {
    setIsAscending(column === sortBy ? !isAscending : column === "title");
    setSortBy(column);
  };

  const getArrow = (column: Column) => {
    if (column !== sortBy) return "";
    return isAscending ? "▲" : "▼";
  };

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption>Click a header to sort</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.id} scope="col">
                <button type="button" onClick={() => handleSort(column.id)}>
                  {column.label} {getArrow(column.id)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.title}>
              <td>{row.title}</td>
              <td>{row.reports}</td>
              <td>{row.people}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
