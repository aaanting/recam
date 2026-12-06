import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getListingCaseAgents } from "../services/listingCaseService";
import AssignAgentModal from "../components/AssignAgentModal";

import Breadcrumb from "../components/Breadcrumb";

import type { Agent } from "../types/agent";

function ListingCaseAgentsPage() {
  const { id } = useParams();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    async function fetchAgents() {
      try {
        const data = await getListingCaseAgents(id!);
        setAgents(data);
      } catch {
        setError("Could not load agents.");
      } finally {
        setLoading(false);
      }
    }

    fetchAgents();
  }, [id]);

  async function handleAssigned() {
    setShowModal(false);
    const data = await getListingCaseAgents(id!);
    setAgents(data);
  }

  if (loading) {
    return <main>Loading...</main>;
  }

  if (error) {
    return <main>{error}</main>;
  }

  return (
    <main>
      <Breadcrumb
        items={[
          { label: "Orders", to: "/dashboard" },
          { label: "Delivery", to: `/listing-cases/${id}/delivery` },
          { label: "Agents" },
        ]}
      />

      <h2>Agents</h2>
      <Link to={`/listing-cases/${id}/delivery`}>Back</Link>

      <div>
        <button type="button" onClick={() => setShowModal(true)}>
          + Add Agent
        </button>
      </div>

      {agents.length === 0 ? (
        <p>No agents assigned to this property</p>
      ) : (
        <ul>
          {agents.map((agent) => (
            <li key={agent.id}>
              <p>
                {agent.agentFirstName} {agent.agentLastName}
              </p>
              <p>{agent.companyName}</p>
            </li>
          ))}
        </ul>
      )}

      {showModal && (
        <AssignAgentModal
          listingCaseId={id!}
          assignedAgents={agents}
          onClose={() => setShowModal(false)}
          onAssigned={handleAssigned}
        />
      )}
    </main>
  );
}

export default ListingCaseAgentsPage;
