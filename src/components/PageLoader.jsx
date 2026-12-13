function PageLoader({ message = "Loading HostelCrave..." }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader__spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export default PageLoader;
