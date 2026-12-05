import { useEffect, useState } from "react";
import { getCompanyAgents } from "../services/agentService";
import { assignAgentToListingCase } from "../services/listingCaseService";
import styles from "../pages/DashboardPage.module.css";

import type { Agent } from "../types/agent";

type AssignAgentModalProps = {
  listingCaseId: string;
  assignedAgents: Agent[];
  onClose: () => void;
  onAssigned: () => void;
};

function AssignAgentModal({
  listingCaseId,
  assignedAgents,
  onClose,
  onAssigned,
}: AssignAgentModalProps) {
  const [companyAgents, setCompanyAgents] = useState<Agent[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    async function fetchCompanyAgents() {
      try {
        const data = await getCompanyAgents();
        setCompanyAgents(data);
      } catch {
        setFormError("Could not load agents.");
      }
    }

    fetchCompanyAgents();
  }, []);

  const availableAgents = companyAgents.filter(
    (agent) => !assignedAgents.some((assigned) => assigned.id === agent.id),
  );

  async function handleAssign() {
    setFormError("");

    try {
      await assignAgentToListingCase(listingCaseId, selectedAgentId);
      onAssigned();
    } catch {
      setFormError("Could not assign agent.");
    }
  }

  return (
    <div className={styles.modalOverlay}>
      <form
        className={styles.modal}
        onSubmit={(e) => {
          e.preventDefault();
          handleAssign();
        }}
      >
        <h2>Add Agent</h2>

        <label>
          <p>Select from available agents</p>
          <select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            required
          >
            <option value="">-- Select an agent --</option>
            {availableAgents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.agentFirstName} {agent.agentLastName} (
                {agent.companyName})
              </option>
            ))}
          </select>
        </label>

        {formError && <p>{formError}</p>}

        <div className={styles.modalButtons}>
          <button type="button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit">Add Agent</button>
        </div>
      </form>
    </div>
  );
}

export default AssignAgentModal;
