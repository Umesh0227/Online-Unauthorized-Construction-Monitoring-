import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function MainLayout({ children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--gw-bg-primary)" }}>
      <Sidebar />

      <div className="gw-content">
        <Navbar />
        <main className="gw-page animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}