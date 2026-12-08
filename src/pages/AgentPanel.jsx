export default function AgentPanel() {
  return (
    <section>
      <div className="page-heading">
        <span className="section-kicker">Operations</span>
        <h1>Agent panel</h1>
        <p className="muted">You are signed in with agent access.</p>
      </div>
      <div className="empty-state agent-welcome">
        <span className="empty-icon" aria-hidden="true">✓</span>
        <h2>Welcome to SwiftParcel operations</h2>
        <p className="muted">Agent tools can be added here when the backend workflow is available.</p>
      </div>
    </section>
  );
}
