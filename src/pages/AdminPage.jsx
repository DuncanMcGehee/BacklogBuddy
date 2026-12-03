import { Link } from 'react-router-dom';
import { useBacklog } from '../context/BacklogContext';
import { STATUSES } from '../utils/statuses';

// Only reachable through <ProtectedRoute adminOnly> in App.jsx
function AdminPage() {
  const { allBacklogs } = useBacklog();
  const usernames = Object.keys(allBacklogs);

  return (
    <div>
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <p>View every user&apos;s backlog</p>
      </div>

      {usernames.length === 0 ? (
        <p className="message">No users have saved any games yet.</p>
      ) : (
        <div className="admin-users">
          {usernames.map(username => {
            const userEntries = allBacklogs[username];
            const summary = STATUSES.map(
              status =>
                `${status}: ${userEntries.filter(entry => entry.status === status).length}`
            ).join(' · ');

            return (
              <div key={username} className="admin-user-card">
                <div className="admin-user-header">
                  <h3>{username}</h3>
                  <span className="admin-count">{userEntries.length} games</span>
                </div>
                <p className="game-meta">{summary}</p>

                {userEntries.length > 0 && (
                  <ul className="admin-game-list">
                    {userEntries.map(entry => (
                      <li key={entry.id}>
                        <Link to={`/games/${entry.id}`}>{entry.name}</Link>
                        <span className="admin-status">{entry.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminPage;