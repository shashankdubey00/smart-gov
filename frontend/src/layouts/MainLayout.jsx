const MainLayout = ({ children }) => {
  return (
    <div>
      <nav className="nav">
        <a href="/dashboard">Dashboard</a>
        <a href="/submit">Submit Application</a>
        <a href="/track">Track Application</a>
        <a href="/my-apps">My Applications</a>
      </nav>

      <div className="page-container">{children}</div>
    </div>
  );
};

export default MainLayout;
