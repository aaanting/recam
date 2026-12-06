import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCompanyAgents } from "../services/agentService";
import type { Agent } from "../types/agent";
import searchIcon from "../assets/search.svg";
import actionIcon from "../assets/action-icon.svg";
import styles from "./DashboardPage.module.css";

function AgentsPage() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAgents() {
      try {
        const data = await getCompanyAgents();
        setAgents(data);
      } catch {
        setError("Could not load agents.");
      } finally {
        setLoading(false);
      }
    }

    fetchAgents();
  }, []);

  function toggleMenu(id: string) {
    setOpenMenuId(openMenuId === id ? null : id);
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Hi, Welcome!</h1>

      <div className={styles.toolbar}>
        <label className={styles.searchBar}>
          <img src={searchIcon} alt="" width={20} height={20} />

          <input
            className={styles.search}
            type="search"
            placeholder="Search agents..."
          />
        </label>

        <button
          className={styles.primaryButton}
          type="button"
          onClick={() => navigate("/clients/new")}
        >
          + Add New Agent
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Agent Name</th>
              <th scope="col">Company</th>
              <th scope="col">Number</th>
              <th scope="col">Email</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={5}>Loading agents...</td>
              </tr>
            )}

            {error && (
              <tr>
                <td colSpan={5}>{error}</td>
              </tr>
            )}

            {!loading && !error && agents.length === 0 && (
              <tr>
                <td colSpan={5}>No agents found</td>
              </tr>
            )}

            {agents.map((agent) => (
              <tr key={agent.id}>
                <td>
                  {agent.agentFirstName} {agent.agentLastName}
                </td>
                <td>{agent.companyName || "—"}</td>
                <td>{agent.phoneNumber || "—"}</td>
                <td>{agent.email || "—"}</td>
                <td className={styles.actions}>
                  <div className={styles.menuWrapper}>
                    <button
                      type="button"
                      className={styles.moreButton}
                      onClick={() => toggleMenu(agent.id)}
                    >
                      <img src={actionIcon} alt="Actions" width={16} height={4} />
                    </button>

                    {openMenuId === agent.id && (
                      <div className={styles.menu}>
                        <button type="button" onClick={() => setOpenMenuId(null)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => setOpenMenuId(null)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export default AgentsPage;
