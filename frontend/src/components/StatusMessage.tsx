type StatusMessageProps = {
  error: string;
};

// Shown while data is on its way, or when loading it failed.
export default function StatusMessage({ error }: StatusMessageProps) {
  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }
  return <p>Loading...</p>;
}
