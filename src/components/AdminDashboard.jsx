
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
} from "@tanstack/react-table";

import "../assets/css/dashboard.css";

const API = "http://localhost:3000/members";
const PLAN_API = "http://localhost:3000/plans";

const AdminDashboard = () => {
  // =========================
  // MEMBER STATES
  // =========================

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editId, setEditId] = useState(null);

  // =========================
  // PLAN STATES
  // =========================

  const [plans, setPlans] = useState([]);
  const [planLoading, setPlanLoading] = useState(false);

  const [planName, setPlanName] = useState("");
  const [category, setCategory] = useState("");
  const [color, setColor] = useState("gold");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("/ year");
  const [description, setDescription] = useState("");
  const [benefits, setBenefits] = useState("");

  const [editPlanId, setEditPlanId] = useState(null);

  // =========================
  // FETCH MEMBERS
  // =========================

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API);

      const activeMembers = response.data.filter(
        (member) => member.archived !== true
      );

      setMembers(activeMembers);
    } catch (error) {
      console.error(error);
      setError("Failed to fetch members.");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FETCH PLANS
  // =========================

  const fetchPlans = async () => {
    try {
      setPlanLoading(true);

      const response = await axios.get(PLAN_API);
      setPlans(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to fetch membership plans.");
    } finally {
      setPlanLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
    fetchPlans();
  }, []);

  // =========================
  // MEMBER FORM RESET
  // =========================

  const resetMemberForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setEditId(null);
  };

  // =========================
  // ADD / UPDATE MEMBER
  // =========================

  const handleMemberSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      alert("Please fill all member fields.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const duplicateEmail = members.some(
      (member) =>
        member.email?.toLowerCase() === normalizedEmail &&
        member.id !== editId
    );

    if (duplicateEmail) {
      alert("This email already exists.");
      return;
    }

    const memberData = {
      name: name.trim(),
      email: normalizedEmail,
      password: password.trim(),
    };

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, {
          ...memberData,
          id: editId,
          archived: false,
        });

        alert("Member updated successfully.");
      } else {
        await axios.post(API, {
          ...memberData,
          archived: false,
        });

        alert("Member added successfully.");
      }

      resetMemberForm();
      await fetchMembers();
      table.setPageIndex(0);
    } catch (error) {
      console.error(error);
      alert("Unable to save member.");
    }
  };

  // =========================
  // EDIT MEMBER
  // =========================

  const editMember = (member) => {
    setName(member.name || "");
    setEmail(member.email || "");
    setPassword(member.password || "");
    setEditId(member.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // DELETE MEMBER
  // =========================

  const deleteMember = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this member?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);

      setMembers((prev) =>
        prev.filter((member) => member.id !== id)
      );

      alert("Member deleted successfully.");
    } catch (error) {
      console.error(error);
      alert("Unable to delete member.");
    }
  };

  // =========================
  // ARCHIVE MEMBER
  // =========================

  const archiveMember = async (id) => {
    if (!window.confirm("Are you sure you want to archive this member?")) {
      return;
    }

    try {
      await axios.patch(`${API}/${id}`, {
        archived: true,
      });

      setMembers((prev) =>
        prev.filter((member) => member.id !== id)
      );

      alert("Member archived successfully.");
    } catch (error) {
      console.error(error);
      alert("Unable to archive member.");
    }
  };

  // =========================
  // SEARCH MEMBERS
  // =========================

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const memberName = member.name?.toLowerCase() || "";
      const memberEmail = member.email?.toLowerCase() || "";
      const searchValue = search.toLowerCase();

      return (
        memberName.includes(searchValue) ||
        memberEmail.includes(searchValue)
      );
    });
  }, [members, search]);

  // =========================
  // TANSTACK TABLE
  // =========================

  const columns = useMemo(
    () => [
      {
        header: "ID",
        accessorKey: "id",
      },
      {
        header: "Name",
        accessorKey: "name",
      },
      {
        header: "Email",
        accessorKey: "email",
      },
      {
        header: "Actions",
        cell: ({ row }) => {
          const member = row.original;

          return (
            <div className="member-actions">
              <button
                type="button"
                className="edit-btn"
                onClick={() => editMember(member)}
              >
                Edit
              </button>

              <button
                type="button"
                className="delete-btn"
                onClick={() => deleteMember(member.id)}
              >
                Delete
              </button>

              <button
                type="button"
                className="archive-btn"
                onClick={() => archiveMember(member.id)}
              >
                Archive
              </button>
            </div>
          );
        },
      },
    ],
    [members]
  );

  const table = useReactTable({
    data: filteredMembers,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 5,
      },
    },
  });

  // =========================
  // RESET PAGINATION ON SEARCH
  // =========================

  const handleSearch = (value) => {
    setSearch(value);
    table.setPageIndex(0);
  };

  // =========================
  // PLAN FORM RESET
  // =========================

  const resetPlanForm = () => {
    setPlanName("");
    setCategory("");
    setColor("gold");
    setPrice("");
    setDuration("/ year");
    setDescription("");
    setBenefits("");
    setEditPlanId(null);
  };

  // =========================
  // ADD / UPDATE PLAN
  // =========================

  const handlePlanSubmit = async (e) => {
    e.preventDefault();

    if (
      !planName.trim() ||
      !category.trim() ||
      !price ||
      !description.trim() ||
      !benefits.trim()
    ) {
      alert("Please fill all membership plan fields.");
      return;
    }

    if (Number(price) < 0) {
      alert("Price cannot be negative.");
      return;
    }

    const planData = {
      name: planName.trim(),
      category: category.trim().toUpperCase(),
      color,
      price: Number(price),
      duration,
      description: description.trim(),
      benefits: benefits
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      if (editPlanId) {
        await axios.put(`${PLAN_API}/${editPlanId}`, {
          ...planData,
          id: editPlanId,
        });

        alert("Membership plan updated successfully.");
      } else {
        await axios.post(PLAN_API, planData);

        alert("Membership plan added successfully.");
      }

      resetPlanForm();
      fetchPlans();
    } catch (error) {
      console.error(error);
      alert("Unable to save membership plan.");
    }
  };

  // =========================
  // EDIT PLAN
  // =========================

  const editPlan = (plan) => {
    setPlanName(plan.name || "");
    setCategory(plan.category || "");
    setColor(plan.color || "gold");
    setPrice(String(plan.price ?? ""));
    setDuration(plan.duration || "/ year");
    setDescription(plan.description || "");
    setBenefits((plan.benefits || []).join("\n"));
    setEditPlanId(plan.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // DELETE PLAN
  // =========================

  const deletePlan = async (id) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) {
      return;
    }

    try {
      await axios.delete(`${PLAN_API}/${id}`);

      setPlans((prev) =>
        prev.filter((plan) => plan.id !== id)
      );

      alert("Membership plan deleted successfully.");
    } catch (error) {
      console.error(error);
      alert("Unable to delete membership plan.");
    }
  };

  // =========================
  // JSX
  // =========================

  return (
    <div className="admin-dashboard">

      <div className="admin-dashboard-members">

        {/* DASHBOARD HEADING */}

        <div className="dashboard-top">
          <div>
            <span className="dashboard-subtitle">
              ADMIN PANEL
            </span>

            <h1>Admin Dashboard</h1>

            <h4>
              Manage your members and membership plans
            </h4>
          </div>

          <Link
            to="/admin-archive"
            className="archive-page-link"
          >
            View Archived Members
          </Link>
        </div>

        {/* MEMBER FORM */}

        <section className="member-form">

          <div className="form-heading">
            <div>
              <span className="form-subtitle">
                MEMBER MANAGEMENT
              </span>

              <h2>
                {editId ? "Update Member" : "Add New Member"}
              </h2>

              <p>
                Manage your registered member accounts
              </p>
            </div>

            <div className="form-icon">
              <span>👤</span>
            </div>
          </div>

          <form onSubmit={handleMemberSubmit}>

            <div className="form-fields">

              <div className="form-group">
                <label htmlFor="member-name">
                  Member Name
                </label>

                <input
                  id="member-name"
                  type="text"
                  placeholder="Enter member name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-email">
                  Email Address
                </label>

                <input
                  id="member-email"
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-password">
                  Password
                </label>

                <input
                  id="member-password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="submit-btn"
              >
                {editId ? "Update Member" : "Add Member"}
              </button>

              {editId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetMemberForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </section>

        {/* MEMBER LIST */}

        <section className="member-list-section">

          <div className="section-heading">
            <div>
              <span className="form-subtitle">
                REGISTERED USERS
              </span>

              <h2>All Members</h2>
            </div>

            <span className="member-count">
              {filteredMembers.length} Members
            </span>
          </div>

          <div className="search-filter">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {loading && <p>Loading members...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && filteredMembers.length === 0 && (
            <p>No members found.</p>
          )}

          {!loading && filteredMembers.length > 0 && (
            <>
              <div className="member-table-wrapper">
                <table className="member-table">
                  <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th key={header.id}>
                            {header.isPlaceholder
                              ? null
                              : typeof header.column.columnDef.header === "function"
                                ? header.column.columnDef.header(header.getContext())
                                : header.column.columnDef.header}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>

                  <tbody>
                    {table.getRowModel().rows.map((row) => (
                      <tr key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id}>
                            {cell.column.id === "Actions"
                              ? cell.column.columnDef.cell(cell.getContext())
                              : cell.renderValue()}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}

              <div className="pagination">

                <button
                  type="button"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  Previous
                </button>

                {Array.from(
                  { length: table.getPageCount() },
                  (_, index) => (
                    <button
                      type="button"
                      key={index}
                      className={
                        table.getState().pagination.pageIndex === index
                          ? "active"
                          : ""
                      }
                      onClick={() => table.setPageIndex(index)}
                    >
                      {index + 1}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  Next
                </button>

              </div>
            </>
          )}

        </section>

        {/* MEMBERSHIP PLAN FORM */}

        <section className="member-form plan-form">

          <div className="form-heading">
            <div>
              <span className="form-subtitle">
                MEMBERSHIP MANAGEMENT
              </span>

              <h2>
                {editPlanId ? "Update Membership Plan" : "Add Membership Plan"}
              </h2>

              <p>
                Create and manage membership card plans
              </p>
            </div>

            <div className="form-icon">
              <span>💳</span>
            </div>
          </div>

          <form onSubmit={handlePlanSubmit}>

            <div className="form-fields">

              <div className="form-group">
                <label htmlFor="plan-name">
                  Plan Name
                </label>

                <input
                  id="plan-name"
                  type="text"
                  placeholder="Enter plan name"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="plan-category">
                  Category
                </label>

                <input
                  id="plan-category"
                  type="text"
                  placeholder="Example: PREMIUM"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="plan-color">
                  Card Color
                </label>

                <select
                  id="plan-color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                >
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                  <option value="green">Green</option>
                  <option value="black">Black</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="plan-price">
                  Price
                </label>

                <input
                  id="plan-price"
                  type="number"
                  min="0"
                  placeholder="Enter price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="plan-duration">
                  Duration
                </label>

                <select
                  id="plan-duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  <option value="/ year">Yearly</option>
                  <option value="/ month">Monthly</option>
                  <option value="/ lifetime">Lifetime</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="plan-description">
                  Description
                </label>

                <input
                  id="plan-description"
                  type="text"
                  placeholder="Enter plan description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="plan-benefits">
                  Benefits (one per line or comma separated)
                </label>

                <textarea
                  id="plan-benefits"
                  rows="5"
                  placeholder={"Priority Support\nSpecial Discounts\nCard can be used only 3 times"}
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                />
              </div>

            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="submit-btn"
              >
                {editPlanId ? "Update Plan" : "Add Plan"}
              </button>

              {editPlanId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetPlanForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </section>

        {/* MEMBERSHIP PLANS */}

        <section className="plans-section">

          <div className="section-heading">
            <div>
              <span className="form-subtitle">
                AVAILABLE MEMBERSHIPS
              </span>

              <h2>Membership Plans</h2>
            </div>

            <span className="member-count">
              {plans.length} Plans
            </span>
          </div>

          {planLoading && <p>Loading membership plans...</p>}

          {!planLoading && plans.length === 0 && (
            <p>No membership plans available.</p>
          )}

          {!planLoading && plans.length > 0 && (
            <div className="plans-grid">

              {plans.map((plan) => (
                <div
                  className={`plan-card ${plan.color || "gold"}`}
                  key={plan.id}
                >
                  <span className="plan-category">
                    {plan.category}
                  </span>

                  <h3>{plan.name}</h3>

                  <div className="plan-price">
                    ₹{Number(plan.price).toLocaleString("en-IN")}
                    <span>{plan.duration}</span>
                  </div>

                  <p className="plan-description">
                    {plan.description}
                  </p>

                  <ul>
                    {(plan.benefits || []).map((benefit, index) => (
                      <li key={index}>{benefit}</li>
                    ))}
                  </ul>

                  <div className="plan-actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => editPlan(plan)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deletePlan(plan.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

      </div>
    </div>
  );
};

export default AdminDashboard;
