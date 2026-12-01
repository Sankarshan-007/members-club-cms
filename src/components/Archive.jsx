
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import "../assets/css/dashboard.css";

const Archive = () => {
  const API = "http://localhost:3000/members";

  const [archivedMembers, setArchivedMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Fetch archived members
  const fetchArchivedMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API);

      const archived = response.data.filter(
        (member) => member.archived === true
      );

      setArchivedMembers(archived);
    } catch (error) {
      console.error(error);
      setError("Unable to load archived members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchivedMembers();
  }, []);

  // Search archived members
  const filteredMembers = useMemo(() => {
    return archivedMembers.filter((member) => {
      const searchValue = search.toLowerCase();

      return (
        member.name?.toLowerCase().includes(searchValue) ||
        member.email?.toLowerCase().includes(searchValue) ||
        String(member.id).toLowerCase().includes(searchValue)
      );
    });
  }, [archivedMembers, search]);

  // Restore member
  const restoreMember = async (id) => {
    if (!window.confirm("Do you want to restore this member?")) {
      return;
    }

    try {
      await axios.patch(`${API}/${id}`, {
        archived: false,
      });

      setArchivedMembers((prev) =>
        prev.filter((member) => member.id !== id)
      );

      alert("Member restored successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to restore member.");
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-members archive-page">

        {/* Archive Header */}
        <div className="archive-heading">
          <div className="archive-heading-content">
            <span className="archive-eyebrow">
              MEMBER MANAGEMENT
            </span>

            <h1>Archived Members</h1>

            <p>
              Manage your archived accounts and restore members
              whenever they are ready to return.
            </p>
          </div>

          <Link
            to="/admin-dashboard"
            className="back-dashboard"
          >
            <span>←</span> Back to Dashboard
          </Link>
        </div>

        {/* Archive Summary */}
        <div className="archive-summary">
          <div className="archive-summary-icon">
            <span>▤</span>
          </div>

          <div>
            <p>Total Archived Members</p>
            <h2>{archivedMembers.length}</h2>
          </div>
        </div>

        {/* Search Section */}
        <div className="archive-toolbar">
          <div className="archive-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by name, email or member ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <span className="archive-result-count">
            Showing {filteredMembers.length} of {archivedMembers.length}
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="archive-message">
            <div className="archive-loader"></div>
            <p>Loading archived members...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="archive-error">
            <h3>Something went wrong!</h3>
            <p>{error}</p>

            <button type="button" onClick={fetchArchivedMembers}>
              Try Again
            </button>
          </div>
        )}

        {/* Empty Archive */}
        {!loading && !error && archivedMembers.length === 0 && (
          <div className="empty-archive">
            <div className="empty-archive-icon">▤</div>

            <h3>No Archived Members</h3>

            <p>
              There are currently no archived members.
              Members you archive will appear here.
            </p>

            <Link to="/admin-dashboard">
              Go to Dashboard
            </Link>
          </div>
        )}

        {/* No Search Results */}
        {!loading &&
          !error &&
          archivedMembers.length > 0 &&
          filteredMembers.length === 0 && (
            <div className="empty-archive">
              <div className="empty-archive-icon">⌕</div>

              <h3>No Members Found</h3>

              <p>
                We couldn't find any archived members matching
                "{search}".
              </p>

              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear Search
              </button>
            </div>
          )}

        {/* Member Cards */}
        {!loading && !error && filteredMembers.length > 0 && (
          <div className="archive-members-grid">
            {filteredMembers.map((member) => (
              <div className="archive-member-card" key={member.id}>

                <div className="archive-card-top">
                  <div className="archive-avatar">
                    {member.name?.charAt(0).toUpperCase() || "M"}
                  </div>

                  <span className="archive-status">
                    <span></span>
                    Archived
                  </span>
                </div>

                <div className="archive-member-details">
                  <h3>{member.name}</h3>

                  <p>{member.email}</p>
                </div>

                <div className="archive-member-id">
                  <span>Member ID</span>
                  <strong>#{member.id}</strong>
                </div>

                <div className="archive-actions">
                  <button
                    type="button"
                    onClick={() => restoreMember(member.id)}
                  >
                    <span>↻</span> Restore Member
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Archive;
