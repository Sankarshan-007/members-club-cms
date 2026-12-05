
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";

import "../assets/css/dashboard.css";

const MEMBER_API = "http://localhost:3000/members";
const PLAN_API = "http://localhost:3000/plans";
const PAGE_API = "http://localhost:3000/pages";
const SETTINGS_API = "http://localhost:3000/siteSettings";

const defaultSiteSettings = {
  logoUrl: "",
  brandName: "Member",
  brandHighlight: "Club",
  footerDescription:
    "More than just a club. Discover exciting events, great music and unforgettable experiences with us.",
  quickLinks: [
    { label: "Home", url: "/" },
    { label: "About Us", url: "/about" },
    { label: "Shopping Cart", url: "/cart" },
    { label: "Become a Member", url: "/register" },
    { label: "Login", url: "/login" },
  ],
  contactEmail: "hello@memberclub.demo",
  contactPhone: "+91 98765 43210",
  contactAddress: "Kolkata, West Bengal, India",
  copyrightText: "All Rights Reserved.",
};

const defaultHomeContent = {
  slug: "home",
  heroTag: "WELCOME TO MEMBERCLUB",
  heroTitle: "Experience The Night.",
  heroHighlight: " Live The Moment.",
  heroDescription:
    "Discover amazing nightlife, exclusive club events, premium memberships and unforgettable experiences. Your next great night starts with MemberClub.",
  heroImage:
    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2000&q=85",
  introImage:
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85",
  introTag: "MORE THAN JUST A CLUB",
  introTitle: "Be Part Of Something",
  introHighlight: " Extraordinary.",
  introDescription:
    "MemberClub brings people together through music, exciting events and exclusive membership experiences. Whether you love energetic DJ nights or connecting with new people, there's always something waiting for you here.",
  introSecondDescription:
    "Discover our story and find out what makes MemberClub a special place to belong.",
  ctaTag: "YOUR NIGHT STARTS HERE",
  ctaTitle: "Don't Just Hear About It.",
  ctaHighlight: " Be A Part Of It.",
  ctaDescription:
    "Join MemberClub today and unlock access to exclusive membership plans, special benefits and exciting experiences. Already a member? Sign in and continue your journey.",
};

const defaultAboutContent = {
  slug: "about",

  // Hero Section
  heroTag: "WELCOME TO MEMBERCLUB",
  heroTitle: "Where The Night",
  heroHighlight: " Comes Alive.",
  heroDescription:
    "More than just a club. It's a community where music, energy and unforgettable experiences come together.",
  heroButtonText: "Discover Our Story",
  heroButtonLink: "#about-story",
  heroImage:
    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3",
  heroImageTag: "FEEL THE ENERGY",
  heroImageTitle: "Make Every Night Count.",

  // Story Section
  storyImage:
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819",
  storyTag: "WHO WE ARE",
  storyTitle: "Not Just A Club. It's A",
  storyHighlight: " Feeling.",
  storyDescription:
    "MemberClub is built for people who love music, nightlife and connecting with others. We bring people together through exciting events, exclusive experiences and unforgettable memories.",
  storySecondDescription:
    "From energetic DJ nights to special member events, there's always something happening at MemberClub.",

  // Features Section
  featureTag: "THE MEMBERCLUB EXPERIENCE",
  featureTitle: "More Than You",
  featureHighlight: " Expect.",
  features: [
    {
      number: "01",
      title: "Exclusive Events",
      description:
        "Enjoy special parties, live performances and member-only events.",
    },
    {
      number: "02",
      title: "Great Music",
      description:
        "Experience unforgettable nights with amazing music and DJs.",
    },
    {
      number: "03",
      title: "Our Community",
      description:
        "Connect with people, make friends and become part of something special.",
    },
  ],

  // CTA Section
  ctaTitle: "Ready To Join The",
  ctaHighlight: " Experience?",
  ctaDescription: "Your next unforgettable night starts here.",
  ctaButtonText: "Become A Member",
  ctaButtonLink: "/register",
};

const AdminDashboard = () => {
  // Dashboard navigation
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Members
  const [members, setMembers] = useState([]);
  const [memberLoading, setMemberLoading] = useState(true);
  const [memberError, setMemberError] = useState("");
  const [memberSearch, setMemberSearch] = useState("");

  const [memberForm, setMemberForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [editMemberId, setEditMemberId] = useState(null);

  // Plans
  const [plans, setPlans] = useState([]);
  const [planLoading, setPlanLoading] = useState(true);
  const [planError, setPlanError] = useState("");

  const emptyPlan = {
    name: "",
    category: "",
    color: "gold",
    price: "",
    duration: "/ year",
    description: "",
    benefits: "",
  };

  const [planForm, setPlanForm] = useState(emptyPlan);
  const [editPlanId, setEditPlanId] = useState(null);

  // Page content
  const [homeContent, setHomeContent] = useState(defaultHomeContent);
  const [aboutContent, setAboutContent] = useState(defaultAboutContent);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageSaving, setPageSaving] = useState(false);

  // Website logo and footer settings
  const [siteSettings, setSiteSettings] = useState(defaultSiteSettings);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsSaving, setSettingsSaving] = useState(false);

  // General messages
  const [message, setMessage] = useState("");

  // Fetch members
  const fetchMembers = async () => {
    try {
      setMemberLoading(true);
      setMemberError("");

      const response = await axios.get(MEMBER_API);
      setMembers(response.data);
    } catch (error) {
      console.error(error);
      setMemberError("Unable to load members.");
    } finally {
      setMemberLoading(false);
    }
  };

  // Fetch plans
  const fetchPlans = async () => {
    try {
      setPlanLoading(true);
      setPlanError("");

      const response = await axios.get(PLAN_API);
      setPlans(response.data);
    } catch (error) {
      console.error(error);
      setPlanError("Unable to load membership plans.");
    } finally {
      setPlanLoading(false);
    }
  };

  // Fetch website logo and footer settings
  const fetchSiteSettings = async () => {
    try {
      setSettingsLoading(true);
      const response = await axios.get(SETTINGS_API);
      const savedSettings = response.data[0];

      setSiteSettings({
        ...defaultSiteSettings,
        ...(savedSettings || {}),
        quickLinks: Array.isArray(savedSettings?.quickLinks)
          ? savedSettings.quickLinks
          : defaultSiteSettings.quickLinks,
      });
    } catch (error) {
      console.error(error);
      setMessage("Unable to load website settings. Check your db.json.");
    } finally {
      setSettingsLoading(false);
    }
  };

  // Fetch Home and About content
  const fetchPages = async () => {
    try {
      setPageLoading(true);

      const response = await axios.get(PAGE_API);
      const pages = response.data;

      const homePage = pages.find((page) => page.slug === "home");
      const aboutPage = pages.find((page) => page.slug === "about");

      setHomeContent({
        ...defaultHomeContent,
        ...(homePage || {}),
      });

      setAboutContent({
        ...defaultAboutContent,
        ...(aboutPage || {}),
      });
    } catch (error) {
      console.error(error);
      setMessage("Unable to load page content. Check your db.json.");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
    fetchPlans();
    fetchPages();
    fetchSiteSettings();
  }, []);

  // Active and archived members
  const activeMembers = useMemo(
    () => members.filter((member) => member.archived !== true),
    [members]
  );

  const archivedMembers = useMemo(
    () => members.filter((member) => member.archived === true),
    [members]
  );

  // Member form input
  const handleMemberChange = (event) => {
    const { name, value } = event.target;

    setMemberForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update member
  const handleMemberSubmit = async (event) => {
    event.preventDefault();

    try {
      const memberData = {
        ...memberForm,
        email: memberForm.email.trim().toLowerCase(),
      };

      if (editMemberId) {
        const existingMember = members.find(
          (member) => String(member.id) === String(editMemberId)
        );

        const updatedData = {
          ...existingMember,
          ...memberData,
        };

        if (!memberData.password) {
          updatedData.password = existingMember.password;
        }

        await axios.put(`${MEMBER_API}/${editMemberId}`, updatedData);
        setMessage("Member updated successfully.");
      } else {
        await axios.post(MEMBER_API, {
          ...memberData,
          archived: false,
        });

        setMessage("Member added successfully.");
      }

      setMemberForm({ name: "", email: "", password: "" });
      setEditMemberId(null);
      fetchMembers();
    } catch (error) {
      console.error(error);
      setMessage("Unable to save member.");
    }
  };

  // Edit member
  const handleEditMember = (member) => {
    setMemberForm({
      name: member.name || "",
      email: member.email || "",
      password: "",
    });

    setEditMemberId(member.id);
    setActiveTab("members");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete member permanently
  const handleDeleteMember = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this member?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${MEMBER_API}/${id}`);
      setMessage("Member deleted successfully.");
      fetchMembers();
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete member.");
    }
  };

  // Archive member
  const handleArchiveMember = async (member) => {
    const confirmArchive = window.confirm(
      `Move ${member.name} to the archive?`
    );

    if (!confirmArchive) return;

    try {
      await axios.patch(`${MEMBER_API}/${member.id}`, {
        archived: true,
      });

      setMessage("Member archived successfully.");
      fetchMembers();
    } catch (error) {
      console.error(error);
      setMessage("Unable to archive member.");
    }
  };

  // Restore member
  const handleRestoreMember = async (member) => {
    try {
      await axios.patch(`${MEMBER_API}/${member.id}`, {
        archived: false,
      });

      setMessage("Member restored successfully.");
      fetchMembers();
    } catch (error) {
      console.error(error);
      setMessage("Unable to restore member.");
    }
  };

  const clearMemberForm = () => {
    setMemberForm({ name: "", email: "", password: "" });
    setEditMemberId(null);
  };

  // TanStack member table columns
  const memberColumns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "ID",
      },
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="table-actions">
            <button
              type="button"
              className="action-btn edit-btn"
              onClick={() => handleEditMember(row.original)}
            >
              Edit
            </button>

            <button
              type="button"
              className="action-btn archive-btn"
              onClick={() => handleArchiveMember(row.original)}
            >
              Archive
            </button>

            <button
              type="button"
              className="action-btn delete-btn"
              onClick={() => handleDeleteMember(row.original.id)}
            >
              Delete
            </button>
          </div>
        ),
      },
    ],
    [members]
  );

  const memberTable = useReactTable({
    data: activeMembers,
    columns: memberColumns,
    state: {
      globalFilter: memberSearch,
    },
    onGlobalFilterChange: setMemberSearch,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 5,
      },
    },
  });

  // Plan form input
  const handlePlanChange = (event) => {
    const { name, value } = event.target;

    setPlanForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update plan
  const handlePlanSubmit = async (event) => {
    event.preventDefault();

    try {
      const planData = {
        ...planForm,
        price: Number(planForm.price),
        benefits: planForm.benefits
          .split("\n")
          .map((benefit) => benefit.trim())
          .filter(Boolean),
      };

      if (editPlanId) {
        await axios.put(`${PLAN_API}/${editPlanId}`, {
          ...planData,
          id: editPlanId,
        });

        setMessage("Membership plan updated successfully.");
      } else {
        await axios.post(PLAN_API, planData);
        setMessage("Membership plan added successfully.");
      }

      setPlanForm(emptyPlan);
      setEditPlanId(null);
      fetchPlans();
    } catch (error) {
      console.error(error);
      setMessage("Unable to save membership plan.");
    }
  };

  // Edit plan
  const handleEditPlan = (plan) => {
    setPlanForm({
      name: plan.name || "",
      category: plan.category || "",
      color: plan.color || "gold",
      price: plan.price ?? "",
      duration: plan.duration || "/ year",
      description: plan.description || "",
      benefits: Array.isArray(plan.benefits)
        ? plan.benefits.join("\n")
        : "",
    });

    setEditPlanId(plan.id);
    setActiveTab("plans");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete plan
  const handleDeletePlan = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this membership plan?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${PLAN_API}/${id}`);
      setMessage("Membership plan deleted successfully.");
      fetchPlans();
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete membership plan.");
    }
  };

  // Save page content
  const savePageContent = async (content, setContent) => {
    try {
      setPageSaving(true);

      const existingId = content.id;
      let response;

      if (existingId) {
        response = await axios.put(
          `${PAGE_API}/${existingId}`,
          content
        );
      } else {
        response = await axios.post(PAGE_API, content);
      }

      setContent(response.data);
      setMessage(`${content.slug} page content saved successfully.`);
    } catch (error) {
      console.error(error);
      setMessage("Unable to save page content.");
    } finally {
      setPageSaving(false);
    }
  };

  // Update a general website setting
  const handleSettingsChange = (event) => {
    const { name, value } = event.target;
    setSiteSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update one footer quick link
  const handleQuickLinkChange = (index, field, value) => {
    setSiteSettings((previous) => ({
      ...previous,
      quickLinks: (previous.quickLinks || []).map((link, linkIndex) =>
        linkIndex === index ? { ...link, [field]: value } : link
      ),
    }));
  };

  // Add a footer quick link
  const addQuickLink = () => {
    setSiteSettings((previous) => ({
      ...previous,
      quickLinks: [
        ...(previous.quickLinks || []),
        { label: "", url: "" },
      ],
    }));
  };

  // Remove a footer quick link
  const removeQuickLink = (index) => {
    setSiteSettings((previous) => ({
      ...previous,
      quickLinks: (previous.quickLinks || []).filter(
        (_, linkIndex) => linkIndex !== index
      ),
    }));
  };

  // Save website logo and footer settings
  const saveSiteSettings = async (event) => {
    event.preventDefault();

    try {
      setSettingsSaving(true);
      const settingsData = {
        ...siteSettings,
        id: siteSettings.id || "1",
        quickLinks: (siteSettings.quickLinks || []).filter(
          (link) => link.label.trim() && link.url.trim()
        ),
      };

      let response;
      if (siteSettings.id) {
        response = await axios.put(
          `${SETTINGS_API}/${siteSettings.id}`,
          settingsData
        );
      } else {
        response = await axios.post(SETTINGS_API, settingsData);
      }

      setSiteSettings({
        ...defaultSiteSettings,
        ...response.data,
        quickLinks: response.data.quickLinks || [],
      });
      setMessage("Website settings saved successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Unable to save website settings.");
    } finally {
      setSettingsSaving(false);
    }
  };

  const updateContentField = (setContent, field, value) => {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Update an individual About feature card
  const updateAboutFeature = (index, field, value) => {
    setAboutContent((previous) => ({
      ...previous,
      features: (previous.features || []).map((feature, featureIndex) =>
        featureIndex === index
          ? { ...feature, [field]: value }
          : feature
      ),
    }));
  };

  // Add a new About feature card
  const addAboutFeature = () => {
    setAboutContent((previous) => {
      const currentFeatures = previous.features || [];

      return {
        ...previous,
        features: [
          ...currentFeatures,
          {
            number: String(currentFeatures.length + 1).padStart(2, "0"),
            title: "",
            description: "",
          },
        ],
      };
    });
  };

  // Remove an About feature card
  const removeAboutFeature = (index) => {
    setAboutContent((previous) => ({
      ...previous,
      features: (previous.features || [])
        .filter((_, featureIndex) => featureIndex !== index)
        .map((feature, featureIndex) => ({
          ...feature,
          number: String(featureIndex + 1).padStart(2, "0"),
        })),
    }));
  };

  // Sidebar navigation items
  const navigationItems = [
    { id: "overview", label: "Overview", icon: "▦" },
    { id: "members", label: "Members", icon: "♙" },
    { id: "archive", label: "Archive", icon: "▤" },
    { id: "plans", label: "Membership Plans", icon: "◇" },
    { id: "home-content", label: "Home Content", icon: "⌂" },
    { id: "about-content", label: "About Content", icon: "ⓘ" },
    { id: "site-settings", label: "Website Settings", icon: "⚙" },
  ];

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setMessage("");
  };

  const pageField = (label, field, content, setContent, multiline = false) => (
    <div className="dashboard-field" key={field}>
      <label htmlFor={field}>{label}</label>

      {multiline ? (
        <textarea
          id={field}
          value={content[field] || ""}
          onChange={(event) =>
            updateContentField(setContent, field, event.target.value)
          }
          rows={4}
        />
      ) : (
        <input
          id={field}
          type="text"
          value={content[field] || ""}
          onChange={(event) =>
            updateContentField(setContent, field, event.target.value)
          }
        />
      )}
    </div>
  );

  
return (
  <div className="admin-dashboard">
    {/* Dashboard Layout */}
    <div className="dashboard-layout">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-brand">
          <div className="brand-logo">M</div>

          <div>
            <h2>MemberClub</h2>
            <span>Admin Panel</span>
          </div>
        </div>

        <div className="sidebar-menu">
          <span className="sidebar-menu-title">MAIN MENU</span>

          {navigationItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`sidebar-link ${
                activeTab === item.id ? "active" : ""
              }`}
              onClick={() => changeTab(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>

              {item.id === "archive" && archivedMembers.length > 0 && (
                <span className="sidebar-count">
                  {archivedMembers.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <span className="admin-avatar">A</span>

          <div>
            <strong>Administrator</strong>
            <span>Manage your website</span>
          </div>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="dashboard-main">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle dashboard menu"
            >
              ☰
            </button>

            <div>
              <span className="header-small-text">
                MEMBERCLUB MANAGEMENT
              </span>

              <h1>
                {navigationItems.find(
                  (item) => item.id === activeTab
                )?.label}
              </h1>
            </div>
          </div>

          <div className="header-right">
            <span className="admin-status-dot" />
            <span>Admin</span>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="dashboard-content">
          {message && (
            <div className="dashboard-message">
              <span>{message}</span>

              <button
                type="button"
                onClick={() => setMessage("")}
              >
                ×
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>Dashboard Overview</h2>
                  <p>
                    Here's what's happening with your MemberClub website.
                  </p>
                </div>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => {
                    fetchMembers();
                    fetchPlans();
                    fetchPages();
                    fetchSiteSettings();
                  }}
                >
                  Refresh Data
                </button>
              </div>

              <div className="overview-cards">
                <div className="overview-card">
                  <div className="overview-card-icon">♙</div>
                  <span>Total Members</span>
                  <h3>{activeMembers.length}</h3>
                  <small>Active registered members</small>
                </div>

                <div className="overview-card">
                  <div className="overview-card-icon">◇</div>
                  <span>Membership Plans</span>
                  <h3>{plans.length}</h3>
                  <small>Available membership plans</small>
                </div>

                <div className="overview-card">
                  <div className="overview-card-icon">▤</div>
                  <span>Archived Members</span>
                  <h3>{archivedMembers.length}</h3>
                  <small>Members in archive</small>
                </div>

                <div className="overview-card">
                  <div className="overview-card-icon">▣</div>
                  <span>Website Pages</span>
                  <h3>2</h3>
                  <small>Home and About content</small>
                </div>
              </div>

              <div className="overview-bottom">
                <div className="overview-panel">
                  <h3>Quick Actions</h3>
                  <p>Choose a section to manage your website.</p>

                  <div className="quick-actions">
                    <button onClick={() => changeTab("members")}>
                      Manage Members
                    </button>
                    <button onClick={() => changeTab("plans")}>
                      Manage Plans
                    </button>
                    <button onClick={() => changeTab("home-content")}>
                      Edit Home Page
                    </button>
                    <button onClick={() => changeTab("about-content")}>
                      Edit About Page
                    </button>
                  </div>
                </div>

                <div className="overview-panel">
                  <h3>System Status</h3>

                  <div className="status-row">
                    <span>Members API</span>
                    <strong className={memberError ? "status-error" : ""}>
                      {memberLoading
                        ? "Loading"
                        : memberError
                        ? "Error"
                        : "Connected"}
                    </strong>
                  </div>

                  <div className="status-row">
                    <span>Plans API</span>
                    <strong className={planError ? "status-error" : ""}>
                      {planLoading
                        ? "Loading"
                        : planError
                        ? "Error"
                        : "Connected"}
                    </strong>
                  </div>

                  <div className="status-row">
                    <span>Page Content API</span>
                    <strong>
                      {pageLoading ? "Loading" : "Checked"}
                    </strong>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* MEMBERS */}
          {activeTab === "members" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>Member Management</h2>
                  <p>
                    Add, update, search and manage registered members.
                  </p>
                </div>
              </div>

              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>
                      {editMemberId ? "Update Member" : "Add New Member"}
                    </h3>
                    <p>Enter the member information below.</p>
                  </div>
                </div>

                <form
                  className="dashboard-form"
                  onSubmit={handleMemberSubmit}
                >
                  <div className="form-grid">
                    <div className="dashboard-field">
                      <label htmlFor="member-name">Full Name</label>
                      <input
                        id="member-name"
                        type="text"
                        name="name"
                        value={memberForm.name}
                        onChange={handleMemberChange}
                        placeholder="Enter full name"
                        required
                      />
                    </div>

                    <div className="dashboard-field">
                      <label htmlFor="member-email">Email Address</label>
                      <input
                        id="member-email"
                        type="email"
                        name="email"
                        value={memberForm.email}
                        onChange={handleMemberChange}
                        placeholder="Enter email address"
                        required
                      />
                    </div>

                    <div className="dashboard-field">
                      <label htmlFor="member-password">
                        Password{" "}
                        {editMemberId &&
                          "(Leave blank to keep current password)"}
                      </label>
                      <input
                        id="member-password"
                        type="password"
                        name="password"
                        value={memberForm.password}
                        onChange={handleMemberChange}
                        placeholder="Enter password"
                        required={!editMemberId}
                      />
                    </div>
                  </div>

                  <div className="form-buttons">
                    <button type="submit" className="primary-btn">
                      {editMemberId ? "Update Member" : "Add Member"}
                    </button>

                    {editMemberId && (
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={clearMemberForm}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="dashboard-panel">
                <div className="panel-heading panel-heading-responsive">
                  <div>
                    <h3>All Members</h3>
                    <p>{activeMembers.length} active members</p>
                  </div>

                  <input
                    className="table-search"
                    type="search"
                    value={memberSearch}
                    onChange={(event) => {
                      setMemberSearch(event.target.value);
                      memberTable.setPageIndex(0);
                    }}
                    placeholder="Search members..."
                  />
                </div>

                {memberLoading ? (
                  <p className="table-message">Loading members...</p>
                ) : memberError ? (
                  <div className="table-message">
                    <p>{memberError}</p>
                    <button className="primary-btn" onClick={fetchMembers}>
                      Try Again
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="table-wrapper">
                      <table className="dashboard-table">
                        <thead>
                          {memberTable.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                              {headerGroup.headers.map((header) => (
                                <th key={header.id}>
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                                </th>
                              ))}
                            </tr>
                          ))}
                        </thead>

                        <tbody>
                          {memberTable.getRowModel().rows.length > 0 ? (
                            memberTable.getRowModel().rows.map((row) => (
                              <tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                  <td key={cell.id}>
                                    {flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext()
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={memberColumns.length}>
                                No members found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="table-pagination">
                      <span>
                        Page{" "}
                        {memberTable.getState().pagination.pageIndex + 1} of{" "}
                        {Math.max(memberTable.getPageCount(), 1)}
                      </span>

                      <div>
                        <button
                          type="button"
                          onClick={() => memberTable.previousPage()}
                          disabled={!memberTable.getCanPreviousPage()}
                        >
                          Previous
                        </button>

                        {Array.from(
                          { length: memberTable.getPageCount() },
                          (_, index) => (
                            <button
                              type="button"
                              key={index}
                              className={
                                memberTable.getState().pagination.pageIndex === index
                                  ? "current-page"
                                  : ""
                              }
                              onClick={() => memberTable.setPageIndex(index)}
                            >
                              {index + 1}
                            </button>
                          )
                        )}

                        <button
                          type="button"
                          onClick={() => memberTable.nextPage()}
                          disabled={!memberTable.getCanNextPage()}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {/* ARCHIVE */}
          {activeTab === "archive" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>Archived Members</h2>
                  <p>Restore members or permanently remove them.</p>
                </div>
              </div>

              <div className="dashboard-panel">
                {archivedMembers.length === 0 ? (
                  <p className="table-message">
                    No archived members found.
                  </p>
                ) : (
                  <div className="table-wrapper">
                    <table className="dashboard-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {archivedMembers.map((member) => (
                          <tr key={member.id}>
                            <td>{member.id}</td>
                            <td>{member.name}</td>
                            <td>{member.email}</td>
                            <td>
                              <div className="table-actions">
                                <button
                                  className="action-btn restore-btn"
                                  onClick={() => handleRestoreMember(member)}
                                >
                                  Restore
                                </button>

                                <button
                                  className="action-btn delete-btn"
                                  onClick={() => handleDeleteMember(member.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* PLANS */}
          {activeTab === "plans" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>Membership Plans</h2>
                  <p>Create and manage your available membership plans.</p>
                </div>
              </div>

              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>
                      {editPlanId ? "Update Plan" : "Create New Plan"}
                    </h3>
                    <p>Enter the membership plan details.</p>
                  </div>
                </div>

                <form className="dashboard-form" onSubmit={handlePlanSubmit}>
                  <div className="form-grid">
                    <div className="dashboard-field">
                      <label htmlFor="plan-name">Plan Name</label>
                      <input
                        id="plan-name"
                        name="name"
                        value={planForm.name}
                        onChange={handlePlanChange}
                        placeholder="Enter plan name"
                        required
                      />
                    </div>

                    <div className="dashboard-field">
                      <label htmlFor="plan-category">Category</label>
                      <input
                        id="plan-category"
                        name="category"
                        value={planForm.category}
                        onChange={handlePlanChange}
                        placeholder="e.g. PREMIUM"
                        required
                      />
                    </div>

                    <div className="dashboard-field">
                      <label htmlFor="plan-price">Price (₹)</label>
                      <input
                        id="plan-price"
                        type="number"
                        min="0"
                        name="price"
                        value={planForm.price}
                        onChange={handlePlanChange}
                        placeholder="Enter price"
                        required
                      />
                    </div>

                    <div className="dashboard-field">
                      <label htmlFor="plan-duration">Duration</label>
                      <input
                        id="plan-duration"
                        name="duration"
                        value={planForm.duration}
                        onChange={handlePlanChange}
                        placeholder="/ year"
                      />
                    </div>

                    <div className="dashboard-field">
                      <label htmlFor="plan-color">Plan Color</label>
                      <select
                        id="plan-color"
                        name="color"
                        value={planForm.color}
                        onChange={handlePlanChange}
                      >
                        <option value="gold">Gold</option>
                        <option value="silver">Silver</option>
                        <option value="green">Green</option>
                      </select>
                    </div>

                    <div className="dashboard-field field-full">
                      <label htmlFor="plan-description">Description</label>
                      <textarea
                        id="plan-description"
                        name="description"
                        value={planForm.description}
                        onChange={handlePlanChange}
                        rows={3}
                        placeholder="Write a short description"
                        required
                      />
                    </div>

                    <div className="dashboard-field field-full">
                      <label htmlFor="plan-benefits">
                        Benefits (Enter one benefit per line)
                      </label>
                      <textarea
                        id="plan-benefits"
                        name="benefits"
                        value={planForm.benefits}
                        onChange={handlePlanChange}
                        rows={5}
                        placeholder={"Exclusive events\nPriority entry\nSpecial discounts"}
                      />
                    </div>
                  </div>

                  <div className="form-buttons">
                    <button type="submit" className="primary-btn">
                      {editPlanId ? "Update Plan" : "Add Plan"}
                    </button>

                    {editPlanId && (
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => {
                          setPlanForm(emptyPlan);
                          setEditPlanId(null);
                        }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="panel-heading plans-list-heading">
                <div>
                  <h3>Available Plans</h3>
                  <p>{plans.length} membership plans</p>
                </div>
              </div>

              {planLoading ? (
                <p className="table-message">Loading plans...</p>
              ) : planError ? (
                <p className="table-message">{planError}</p>
              ) : plans.length === 0 ? (
                <p className="table-message">No plans available.</p>
              ) : (
                <div className="plans-grid">
                  {plans.map((plan) => (
                    <article
                      className={`dashboard-plan-card ${plan.color || ""}`}
                      key={plan.id}
                    >
                      <div className="plan-card-top">
                        <span>{plan.category}</span>
                        <span className="plan-card-symbol">
                          {plan.color === "gold"
                            ? "🏆"
                            : plan.color === "silver"
                            ? "💎"
                            : "🌿"}
                        </span>
                      </div>

                      <h3>{plan.name}</h3>
                      <p>{plan.description}</p>

                      <div className="plan-card-price">
                        ₹{Number(plan.price).toLocaleString("en-IN")}
                        <small>{plan.duration || "/ year"}</small>
                      </div>

                      <div className="plan-benefits-list">
                        <strong>Plan Benefits</strong>
                        <ul>
                          {(plan.benefits || []).map((benefit, index) => (
                            <li key={`${plan.id}-${index}`}>{benefit}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="plan-card-actions">
                        <button
                          className="action-btn edit-btn"
                          onClick={() => handleEditPlan(plan)}
                        >
                          Edit
                        </button>

                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDeletePlan(plan.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* HOME CONTENT */}
          {activeTab === "home-content" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>Home Page Content</h2>
                  <p>Edit the text and images displayed on your Home page.</p>
                </div>
              </div>

              {pageLoading ? (
                <p className="table-message">Loading page content...</p>
              ) : (
                <>
                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Hero Section</h3>
                        <p>Main banner content at the top of the Home page.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Hero Tag", "heroTag", homeContent, setHomeContent)}
                      {pageField("Hero Image URL", "heroImage", homeContent, setHomeContent)}
                      {pageField("Main Heading", "heroTitle", homeContent, setHomeContent)}
                      {pageField("Highlighted Heading", "heroHighlight", homeContent, setHomeContent)}
                      {pageField("Hero Description", "heroDescription", homeContent, setHomeContent, true)}
                    </div>

                    {homeContent.heroImage && (
                      <img
                        className="content-image-preview"
                        src={homeContent.heroImage}
                        alt="Home hero preview"
                      />
                    )}
                  </div>

                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Introduction Section</h3>
                        <p>Content displayed below the hero banner.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Section Tag", "introTag", homeContent, setHomeContent)}
                      {pageField("Image URL", "introImage", homeContent, setHomeContent)}
                      {pageField("Main Heading", "introTitle", homeContent, setHomeContent)}
                      {pageField("Highlighted Heading", "introHighlight", homeContent, setHomeContent)}
                      {pageField("First Paragraph", "introDescription", homeContent, setHomeContent, true)}
                      {pageField("Second Paragraph", "introSecondDescription", homeContent, setHomeContent, true)}
                    </div>

                    {homeContent.introImage && (
                      <img
                        className="content-image-preview"
                        src={homeContent.introImage}
                        alt="Introduction preview"
                      />
                    )}
                  </div>

                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Call To Action Section</h3>
                        <p>Final promotional section on the Home page.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Section Tag", "ctaTag", homeContent, setHomeContent)}
                      {pageField("Main Heading", "ctaTitle", homeContent, setHomeContent)}
                      {pageField("Highlighted Heading", "ctaHighlight", homeContent, setHomeContent)}
                      {pageField("Description", "ctaDescription", homeContent, setHomeContent, true)}
                    </div>
                  </div>

                  <div className="content-save-row">
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={pageSaving}
                      onClick={() =>
                        savePageContent(homeContent, setHomeContent)
                      }
                    >
                      {pageSaving ? "Saving..." : "Save Home Content"}
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ABOUT CONTENT */}
          {activeTab === "about-content" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>About Page Content</h2>
                  <p>Edit all sections displayed on your About page.</p>
                </div>
              </div>

              {pageLoading ? (
                <p className="table-message">Loading page content...</p>
              ) : (
                <>
                  {/* HERO SECTION */}
                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Hero Section</h3>
                        <p>Edit the main banner of the About page.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Hero Tag", "heroTag", aboutContent, setAboutContent)}
                      {pageField("Main Heading", "heroTitle", aboutContent, setAboutContent)}
                      {pageField("Highlighted Heading", "heroHighlight", aboutContent, setAboutContent)}
                      {pageField("Hero Image URL", "heroImage", aboutContent, setAboutContent)}
                      {pageField("Image Tag", "heroImageTag", aboutContent, setAboutContent)}
                      {pageField("Image Caption", "heroImageTitle", aboutContent, setAboutContent)}
                      {pageField("Button Text", "heroButtonText", aboutContent, setAboutContent)}
                      {pageField("Button Link", "heroButtonLink", aboutContent, setAboutContent)}
                      {pageField("Hero Description", "heroDescription", aboutContent, setAboutContent, true)}
                    </div>

                    {aboutContent.heroImage && (
                      <img
                        className="content-image-preview"
                        src={aboutContent.heroImage}
                        alt="About hero preview"
                      />
                    )}
                  </div>

                  {/* STORY SECTION */}
                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Story Section</h3>
                        <p>Edit the About story and its image.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Section Tag", "storyTag", aboutContent, setAboutContent)}
                      {pageField("Main Heading", "storyTitle", aboutContent, setAboutContent)}
                      {pageField("Highlighted Heading", "storyHighlight", aboutContent, setAboutContent)}
                      {pageField("Image URL", "storyImage", aboutContent, setAboutContent)}
                      {pageField("First Paragraph", "storyDescription", aboutContent, setAboutContent, true)}
                      {pageField("Second Paragraph", "storySecondDescription", aboutContent, setAboutContent, true)}
                    </div>

                    {aboutContent.storyImage && (
                      <img
                        className="content-image-preview"
                        src={aboutContent.storyImage}
                        alt="About story preview"
                      />
                    )}
                  </div>

                  {/* FEATURES SECTION */}
                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Features Section</h3>
                        <p>Edit the section heading and individual feature cards.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Section Tag", "featureTag", aboutContent, setAboutContent)}
                      {pageField("Main Heading", "featureTitle", aboutContent, setAboutContent)}
                      {pageField("Highlighted Heading", "featureHighlight", aboutContent, setAboutContent)}
                    </div>

                    <div className="panel-heading">
                      <div>
                        <h3>Feature Cards</h3>
                        <p>Add, edit or remove feature cards.</p>
                      </div>
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={addAboutFeature}
                      >
                        Add Feature
                      </button>
                    </div>

                    <div className="form-grid">
                      {(aboutContent.features || []).map((feature, index) => (
                        <div className="dashboard-panel" key={index}>
                          <div className="panel-heading">
                            <div>
                              <h3>Feature {index + 1}</h3>
                            </div>
                            <button
                              type="button"
                              className="action-btn delete-btn"
                              onClick={() => removeAboutFeature(index)}
                            >
                              Remove
                            </button>
                          </div>

                          <div className="dashboard-field">
                            <label htmlFor={`about-feature-number-${index}`}>
                              Feature Number
                            </label>
                            <input
                              id={`about-feature-number-${index}`}
                              type="text"
                              value={feature.number || ""}
                              onChange={(event) =>
                                updateAboutFeature(index, "number", event.target.value)
                              }
                            />
                          </div>

                          <div className="dashboard-field">
                            <label htmlFor={`about-feature-title-${index}`}>
                              Feature Title
                            </label>
                            <input
                              id={`about-feature-title-${index}`}
                              type="text"
                              value={feature.title || ""}
                              onChange={(event) =>
                                updateAboutFeature(index, "title", event.target.value)
                              }
                            />
                          </div>

                          <div className="dashboard-field">
                            <label htmlFor={`about-feature-description-${index}`}>
                              Feature Description
                            </label>
                            <textarea
                              id={`about-feature-description-${index}`}
                              rows={3}
                              value={feature.description || ""}
                              onChange={(event) =>
                                updateAboutFeature(index, "description", event.target.value)
                              }
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA SECTION */}
                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Call To Action Section</h3>
                        <p>Edit the final promotional section.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      {pageField("Main Heading", "ctaTitle", aboutContent, setAboutContent)}
                      {pageField("Highlighted Heading", "ctaHighlight", aboutContent, setAboutContent)}
                      {pageField("Description", "ctaDescription", aboutContent, setAboutContent, true)}
                      {pageField("Button Text", "ctaButtonText", aboutContent, setAboutContent)}
                      {pageField("Button Link", "ctaButtonLink", aboutContent, setAboutContent)}
                    </div>
                  </div>

                  {/* SAVE ABOUT CONTENT */}
                  <div className="content-save-row">
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={pageSaving}
                      onClick={() => savePageContent(aboutContent, setAboutContent)}
                    >
                      {pageSaving ? "Saving..." : "Save About Content"}
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {/* WEBSITE SETTINGS */}
          {activeTab === "site-settings" && (
            <section className="dashboard-section">
              <div className="section-intro">
                <div>
                  <h2>Website Settings</h2>
                  <p>Manage the header logo, brand name and footer information.</p>
                </div>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={fetchSiteSettings}
                  disabled={settingsLoading}
                >
                  {settingsLoading ? "Loading..." : "Reload Settings"}
                </button>
              </div>

              {settingsLoading ? (
                <p className="table-message">Loading website settings...</p>
              ) : (
                <form onSubmit={saveSiteSettings}>
                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Header Logo & Brand</h3>
                        <p>Enter an image URL to replace the text logo. Leave it empty to show the brand name.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="dashboard-field">
                        <label htmlFor="settings-logo-url">Logo Image URL</label>
                        <input
                          id="settings-logo-url"
                          type="url"
                          name="logoUrl"
                          value={siteSettings.logoUrl || ""}
                          onChange={handleSettingsChange}
                          placeholder="https://example.com/logo.png"
                        />
                      </div>
                      <div className="dashboard-field">
                        <label htmlFor="settings-brand-name">Brand Name</label>
                        <input
                          id="settings-brand-name"
                          type="text"
                          name="brandName"
                          value={siteSettings.brandName || ""}
                          onChange={handleSettingsChange}
                        />
                      </div>
                      <div className="dashboard-field">
                        <label htmlFor="settings-brand-highlight">Brand Highlight</label>
                        <input
                          id="settings-brand-highlight"
                          type="text"
                          name="brandHighlight"
                          value={siteSettings.brandHighlight || ""}
                          onChange={handleSettingsChange}
                        />
                      </div>
                    </div>

                    <div className="logo-preview">
                      <span>Header Logo Preview</span>
                      {siteSettings.logoUrl ? (
                        <img
                          className="header-logo-image"
                          src={siteSettings.logoUrl}
                          alt="Website logo preview"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <h2 className="logo-text-preview">
                          {siteSettings.brandName}
                          <span>{siteSettings.brandHighlight}</span>
                        </h2>
                      )}
                    </div>
                  </div>

                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Footer Description</h3>
                        <p>Update the short description displayed under the footer brand.</p>
                      </div>
                    </div>
                    <div className="dashboard-field">
                      <label htmlFor="footer-description">Description</label>
                      <textarea
                        id="footer-description"
                        name="footerDescription"
                        rows={4}
                        value={siteSettings.footerDescription || ""}
                        onChange={handleSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Footer Quick Links</h3>
                        <p>Add, edit or remove the links displayed in the footer.</p>
                      </div>
                      <button type="button" className="primary-btn" onClick={addQuickLink}>
                        Add Quick Link
                      </button>
                    </div>

                    {(siteSettings.quickLinks || []).length === 0 ? (
                      <p className="table-message">No quick links added yet.</p>
                    ) : (
                      <div className="form-grid">
                        {(siteSettings.quickLinks || []).map((link, index) => (
                          <div className="dashboard-panel" key={`quick-link-${index}`}>
                            <div className="panel-heading">
                              <h3>Quick Link {index + 1}</h3>
                              <button
                                type="button"
                                className="action-btn delete-btn"
                                onClick={() => removeQuickLink(index)}
                              >
                                Remove
                              </button>
                            </div>
                            <div className="dashboard-field">
                              <label htmlFor={`quick-link-label-${index}`}>Link Label</label>
                              <input
                                id={`quick-link-label-${index}`}
                                type="text"
                                value={link.label || ""}
                                onChange={(event) =>
                                  handleQuickLinkChange(index, "label", event.target.value)
                                }
                              />
                            </div>
                            <div className="dashboard-field">
                              <label htmlFor={`quick-link-url-${index}`}>Link URL</label>
                              <input
                                id={`quick-link-url-${index}`}
                                type="text"
                                value={link.url || ""}
                                onChange={(event) =>
                                  handleQuickLinkChange(index, "url", event.target.value)
                                }
                                placeholder="/about"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Footer Contact Details</h3>
                        <p>Update the contact information shown in the footer.</p>
                      </div>
                    </div>
                    <div className="form-grid">
                      <div className="dashboard-field">
                        <label htmlFor="footer-email">Contact Email</label>
                        <input
                          id="footer-email"
                          type="email"
                          name="contactEmail"
                          value={siteSettings.contactEmail || ""}
                          onChange={handleSettingsChange}
                        />
                      </div>
                      <div className="dashboard-field">
                        <label htmlFor="footer-phone">Contact Phone</label>
                        <input
                          id="footer-phone"
                          type="text"
                          name="contactPhone"
                          value={siteSettings.contactPhone || ""}
                          onChange={handleSettingsChange}
                        />
                      </div>
                      <div className="dashboard-field">
                        <label htmlFor="footer-address">Contact Address</label>
                        <input
                          id="footer-address"
                          type="text"
                          name="contactAddress"
                          value={siteSettings.contactAddress || ""}
                          onChange={handleSettingsChange}
                        />
                      </div>
                      <div className="dashboard-field">
                        <label htmlFor="footer-copyright">Copyright Text</label>
                        <input
                          id="footer-copyright"
                          type="text"
                          name="copyrightText"
                          value={siteSettings.copyrightText || ""}
                          onChange={handleSettingsChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="content-save-row">
                    <button type="submit" className="primary-btn" disabled={settingsSaving}>
                      {settingsSaving ? "Saving..." : "Save Website Settings"}
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  </div>
);

};

export default AdminDashboard;
