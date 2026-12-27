import { Link } from "react-router";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFound() {
  usePageTitle("Page not found");

  return (
    <>
      <h1>This page does not exist</h1>
      <Link to="/" className="button">
        Go to the home page
      </Link>
    </>
  );
}
