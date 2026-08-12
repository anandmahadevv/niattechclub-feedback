import { useState, useEffect, useRef, Fragment } from "react";
import { Link } from "react-router-dom";
import { useAdminData } from "../hooks/useAdminData";
import { useAuth } from "../components/AuthContext";
import { supabase } from "../lib/supabase";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Scanner } from '@yudiel/react-qr-scanner';

const exportCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]).join(',');
  const csvRows = data.map(row => 
    Object.values(row).map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
  );
  const csvContent = [headers, ...csvRows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `${filename}.csv`);
  a.click();
};

export default function Admin() {
  const { user, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAdminState, setIsAdminState] = useState<boolean | null>(null);

  const ADMIN_EMAILS = [
    "anandgowda82961@gmail.com",
    "dineshyr2904@gmail.com",
    "dshenoyh@gmail.com"
  ];

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdminState(false);
        return;
      }
      
      const isHardcodedAdmin = ADMIN_EMAILS.includes(user.email);
      if (isHardcodedAdmin) {
        setIsAdminState(true);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from("admin_emails")
          .select("email");
        
        if (data && !error) {
          const fetchedEmails = data.map(d => d.email);
          const isDbAdmin = fetchedEmails.includes(user.email);
          setIsAdminState(isDbAdmin);
        } else {
          setIsAdminState(false);
        }
      } catch (err) {
        console.error("Failed to check admin status:", err);
        setIsAdminState(false);
      }
    };
    
    checkAdminStatus();
  }, [user]);

  if (loading || isAdminState === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 w-full px-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut();
  };

  if (!isAdminState) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 w-full px-4">
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 max-w-md w-full animate-in fade-in zoom-in-95 duration-300">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              <i className="fas fa-lock"></i>
            </div>
            <h2 className="text-2xl font-black text-gray-900">Admin Access Required</h2>
            <p className="text-sm text-gray-500 mt-2">
              {user ? "You do not have permission to access the admin dashboard." : "Please log in with an admin account to access the dashboard."}
            </p>
          </div>
          
          <div className="space-y-4">
            {!user ? (
              <Link 
                to="/login" 
                className="flex justify-center w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 rounded-xl transition-colors shadow-sm"
              >
                Go to Login
              </Link>
            ) : (
              <Link 
                to="/" 
                className="flex justify-center w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 rounded-xl transition-colors shadow-sm"
              >
                Return Home
              </Link>
            )}
            <div className="text-center pt-4">
              <Link to="/" className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
                &larr; Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden text-gray-900">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-20 md:hidden backdrop-blur-sm" 
          onClick={() => setIsSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-30 shadow-2xl md:shadow-sm transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-red-800">
            Admin Panel
          </h2>
          <button 
            className="md:hidden text-gray-400 hover:text-gray-600"
            onClick={() => setIsSidebarOpen(false)}
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <SidebarButton 
            active={activeTab === "overview"} 
            onClick={() => { setActiveTab("overview"); setIsSidebarOpen(false); }}
            icon="fa-chart-pie"
            label="Overview"
          />
          <SidebarButton 
            active={activeTab === "events"} 
            onClick={() => { setActiveTab("events"); setIsSidebarOpen(false); }}
            icon="fa-calendar-alt"
            label="Events"
          />
          <SidebarButton 
            active={activeTab === "scanner"} 
            onClick={() => { setActiveTab("scanner"); setIsSidebarOpen(false); }}
            icon="fa-qrcode"
            label="Scanner"
          />
          <SidebarButton 
            active={activeTab === "ideas"} 
            onClick={() => { setActiveTab("ideas"); setIsSidebarOpen(false); }}
            icon="fa-lightbulb"
            label="Ideas"
          />
          <SidebarButton 
            active={activeTab === "projects"} 
            onClick={() => { setActiveTab("projects"); setIsSidebarOpen(false); }}
            icon="fa-laptop-code"
            label="Projects"
          />
          <SidebarButton 
            active={activeTab === "members"} 
            onClick={() => { setActiveTab("members"); setIsSidebarOpen(false); }}
            icon="fa-users"
            label="Members"
          />
          <SidebarButton 
            active={activeTab === "communications"} 
            onClick={() => { setActiveTab("communications"); setIsSidebarOpen(false); }}
            icon="fa-envelope"
            label="Communications"
          />
          <SidebarButton 
            active={activeTab === "resources"} 
            onClick={() => { setActiveTab("resources"); setIsSidebarOpen(false); }}
            icon="fa-folder-open"
            label="Resources"
          />
          <SidebarButton 
            active={activeTab === "activity"} 
            onClick={() => { setActiveTab("activity"); setIsSidebarOpen(false); }}
            icon="fa-history"
            label="Activity & Logs"
          />
        </nav>

        <div className="p-4 border-t border-gray-100 bg-white">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold rounded-xl text-red-600 hover:bg-red-50 transition-colors"
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
          <Link 
            to="/"
            className="flex items-center gap-3 w-full px-4 py-3 mt-1 text-sm font-semibold rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <i className="fas fa-home"></i> Back to Site
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-full overflow-y-auto relative bg-gray-50/50 w-full">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-red-800">
            Dashboard
          </h2>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <i className="fas fa-bars text-xl"></i>
          </button>
        </div>
        
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {activeTab === "overview" && <OverviewTab />}
          {activeTab === "events" && <EventsTab />}
          {activeTab === "scanner" && <ScannerTab />}
          {activeTab === "ideas" && <IdeasTab />}
          {activeTab === "projects" && <ProjectsTab />}
          {activeTab === "members" && <MembersTab />}
          {activeTab === "communications" && <CommunicationsTab />}
          {activeTab === "resources" && <ResourcesTab />}
          {activeTab === "activity" && <ActivityTab />}
        </div>
      </main>
    </div>
  );
}

function SidebarButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
        active 
          ? "bg-red-50 text-red-700 shadow-sm border border-red-100" 
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent"
      }`}
    >
      <i className={`fas ${icon} ${active ? "text-red-500" : "text-gray-400"}`}></i> {label}
    </button>
  );
}

function OverviewTab() {
  const { ideas, projects, rsvps, events, loading } = useAdminData();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading analytics...</div>;

  // Prepare data for BarChart (RSVPs per Event)
  const rsvpsByEvent = events.map(ev => ({
    name: ev.title,
    RSVPs: rsvps.filter(r => r.event_slug === ev.slug).length
  }));

  // Prepare data for PieChart (Ideas by Category)
  const ideaCategories = ideas.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const ideasPieData = Object.keys(ideaCategories).map(key => ({
    name: key, value: ideaCategories[key]
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Events" value={events.length.toString()} icon="fa-calendar-check" color="blue" />
        <StatCard title="Ideas Submitted" value={ideas.length.toString()} icon="fa-lightbulb" color="yellow" />
        <StatCard title="Active Projects" value={projects.length.toString()} icon="fa-laptop-code" color="green" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-gray-800">RSVPs per Event</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rsvpsByEvent} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis allowDecimals={false} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="RSVPs" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-gray-800">Ideas by Category</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={ideasPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {ideasPieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string, icon: string, color: string }) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    yellow: "bg-yellow-50 text-yellow-600 border-yellow-100",
    green: "bg-green-50 text-green-600 border-green-100",
    red: "bg-red-50 text-red-600 border-red-100",
  };
  
  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center gap-6">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border ${colorMap[color]}`}>
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-500 mb-1">{title}</p>
        <p className="text-3xl font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function EventsTab() {
  const { rsvps, events, addEvent, deleteEvent } = useAdminData();
  const [selectedEvent, setSelectedEvent] = useState<string>("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ slug: "", title: "", type: "Workshop", date: "", location: "", description: "" });

  // Default selection
  if (!selectedEvent && events.length > 0) {
    setSelectedEvent(events[0].slug);
  }

  const filteredRsvps = rsvps.filter(r => r.event_slug === selectedEvent);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    await addEvent({ ...newEvent, status: "Upcoming", image_url: "" });
    setShowAddForm(false);
    setNewEvent({ slug: "", title: "", type: "Workshop", date: "", location: "", description: "" });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Events & RSVPs</h1>
        <button onClick={() => setShowAddForm(!showAddForm)} className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-colors text-sm flex items-center gap-2">
          <i className="fas fa-plus"></i> {showAddForm ? "Cancel" : "Add Event"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddEvent} className="bg-white border border-gray-200 rounded-3xl p-6 mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required placeholder="Event Title" className="border border-gray-200 p-3 rounded-xl" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} />
          <input required placeholder="URL Slug (e.g. promptwars)" className="border border-gray-200 p-3 rounded-xl" value={newEvent.slug} onChange={e => setNewEvent({...newEvent, slug: e.target.value})} />
          <input required placeholder="Date (e.g. August 25, 2026)" className="border border-gray-200 p-3 rounded-xl" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} />
          <input required placeholder="Location" className="border border-gray-200 p-3 rounded-xl" value={newEvent.location} onChange={e => setNewEvent({...newEvent, location: e.target.value})} />
          <select className="border border-gray-200 p-3 rounded-xl" value={newEvent.type} onChange={e => setNewEvent({...newEvent, type: e.target.value})}>
            <option value="Workshop">Workshop</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Seminar">Seminar</option>
          </select>
          <button type="submit" className="bg-green-600 text-white p-3 rounded-xl font-bold">Save Event</button>
        </form>
      )}

      {/* Events List */}
      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm mb-8">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Event</th>
              <th className="p-4 font-semibold">Date & Location</th>
              <th className="p-4 font-semibold">Type</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {events.map((ev) => (
              <tr key={ev.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4 font-semibold text-gray-900">{ev.title} <div className="text-xs text-gray-400 font-normal">/{ev.slug}</div></td>
                <td className="p-4 text-gray-600">{ev.date} <div className="text-xs">{ev.location}</div></td>
                <td className="p-4"><span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-bold">{ev.type}</span></td>
                <td className="p-4 text-right">
                  <button onClick={() => deleteEvent(ev.id)} className="text-gray-400 hover:text-red-600 transition-colors"><i className="fas fa-trash"></i></button>
                </td>
              </tr>
            ))}
            {events.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-500">No events found.</td></tr>}
          </tbody>
        </table>
      </div>
      
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-wrap gap-4">
          {events.map(event => (
            <button
              key={event.slug}
              onClick={() => setSelectedEvent(event.slug)}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${selectedEvent === event.slug ? "bg-gray-900 text-white shadow-sm" : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"}`}
            >
              {event.title} <span className="ml-2 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{rsvps.filter(r => r.event_slug === event.slug).length}</span>
            </button>
          ))}
        </div>
        {filteredRsvps.length > 0 && (
          <button
            onClick={() => {
              const mappedRsvps = filteredRsvps.map(({ id, event_slug, name, email, phone, attended, created_at }) => ({
                id,
                event_slug,
                name,
                email,
                campus_id: phone,
                attended,
                created_at
              }));
              exportCSV(mappedRsvps, `rsvps_${selectedEvent}`);
            }}
            className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            <i className="fas fa-download"></i> Export CSV
          </button>
        )}
      </div>

      {filteredRsvps.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="bg-blue-50 border border-blue-200 px-5 py-3 rounded-2xl flex items-center gap-4 min-w-[150px]">
            <i className="fas fa-users text-blue-600 text-2xl"></i>
            <div>
              <div className="text-xs font-bold text-blue-800 uppercase tracking-wider">Total</div>
              <div className="text-2xl font-black text-blue-700 leading-none">{filteredRsvps.length}</div>
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 px-5 py-3 rounded-2xl flex items-center gap-4 min-w-[150px]">
            <i className="fas fa-check-circle text-green-600 text-2xl"></i>
            <div>
              <div className="text-xs font-bold text-green-800 uppercase tracking-wider">Checked In</div>
              <div className="text-2xl font-black text-green-700 leading-none">{filteredRsvps.filter(r => r.attended).length}</div>
            </div>
          </div>
          <div className="bg-orange-50 border border-orange-200 px-5 py-3 rounded-2xl flex items-center gap-4 min-w-[150px]">
            <i className="fas fa-clock text-orange-600 text-2xl"></i>
            <div>
              <div className="text-xs font-bold text-orange-800 uppercase tracking-wider">Pending</div>
              <div className="text-2xl font-black text-orange-700 leading-none">{filteredRsvps.filter(r => !r.attended).length}</div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Name</th>
              <th className="p-4 font-semibold">Campus ID</th>
              <th className="p-4 font-semibold">Email</th>
              <th className="p-4 font-semibold">Attendance</th>
              <th className="p-4 font-semibold">RSVP Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredRsvps.map((rsvp) => (
              <tr key={rsvp.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4">
                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                    {rsvp.attended && <span className="px-2 py-0.5 rounded bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-wider border border-green-200 shadow-sm"><i className="fas fa-check mr-1"></i>Checked In</span>}
                    {rsvp.name}
                  </div>
                  <div className="text-xs text-gray-400 font-medium mt-1">Ticket #{rsvp.id}</div>
                </td>
                <td className="p-4 text-gray-700 dark:text-slate-300 font-bold">{rsvp.phone || "N/A"}</td>
                <td className="p-4 text-gray-600">{rsvp.email}</td>
                <td className="p-4">
                  {rsvp.attended ? (
                    <span className="px-2.5 py-1 rounded-md bg-green-50 text-green-700 text-xs font-bold"><i className="fas fa-check-circle mr-1"></i> Checked In</span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-500 text-xs font-semibold">Pending</span>
                  )}
                </td>
                <td className="p-4 text-gray-600">{new Date(rsvp.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {filteredRsvps.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">No RSVPs yet for this event.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function IdeasTab() {
  const { ideas, deleteIdea } = useAdminData();
  const [expandedIdeas, setExpandedIdeas] = useState<Record<number, boolean>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedIdeas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: number, text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredIdeas = ideas.filter((idea) => {
    const matchesSearch =
      idea.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.idea.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || idea.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(ideas.map((i) => i.category))).filter(Boolean);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Submitted Ideas</h1>
          <p className="text-sm text-gray-500 mt-1">Review, expand, and manage user event suggestions ({filteredIdeas.length} total)</p>
        </div>
        <button onClick={() => exportCSV(ideas, "ideas")} className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-2 self-start md:self-auto bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl transition-colors">
          <i className="fas fa-download"></i> Export CSV
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="sm:col-span-2 relative">
          <input
            type="text"
            placeholder="Search by name, category, or idea text..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
          />
          <i className="fas fa-search absolute left-3.5 top-3 text-gray-400 text-sm"></i>
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-xs">
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm appearance-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <i className="fas fa-chevron-down absolute right-3.5 top-3.5 text-gray-400 text-xs pointer-events-none"></i>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
              <th className="p-4 font-semibold w-10"></th>
              <th className="p-4 font-semibold">Submitted By</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Idea Preview</th>
              <th className="p-4 font-semibold">Needs Tech</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredIdeas.map((idea) => {
              const isExpanded = !!expandedIdeas[idea.id];
              return (
                <Fragment key={idea.id}>
                  <tr 
                    onClick={() => toggleExpand(idea.id)} 
                    className={`transition-colors cursor-pointer ${isExpanded ? 'bg-blue-50/30' : 'hover:bg-gray-50/60'}`}
                  >
                    <td className="p-4 text-center text-gray-400">
                      <i className={`fas ${isExpanded ? 'fa-chevron-down text-blue-600' : 'fa-chevron-right'} transition-transform duration-200`}></i>
                    </td>
                    <td className="p-4 font-semibold text-gray-900">
                      {idea.name}
                      <div className="text-xs text-gray-400 font-normal">{idea.date}</div>
                    </td>
                    <td className="p-4 text-gray-600">
                      <span className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-semibold">{idea.category}</span>
                    </td>
                    <td className="p-4 text-gray-700 max-w-xs truncate">
                      {idea.idea}
                    </td>
                    <td className="p-4 text-gray-600">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${idea.tech === "yes" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-gray-100 text-gray-600"}`}>
                        {idea.tech === "yes" ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2" onClick={(e) => e.stopPropagation()}>
                      <button className="text-gray-400 hover:text-green-600 transition-colors p-1" title="Approve"><i className="fas fa-check"></i></button>
                      <button onClick={() => deleteIdea(idea.id)} className="text-gray-400 hover:text-red-600 transition-colors p-1" title="Delete"><i className="fas fa-times"></i></button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={6} className="p-4 text-gray-700 border-t border-gray-100">
                        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm">
                          <div className="flex justify-between items-start mb-3 gap-2">
                            <div>
                              <h4 className="font-bold text-gray-800 text-sm mb-0.5">Detailed Idea Description</h4>
                              <p className="text-xs text-gray-400">Submitted by {idea.name} on {idea.date}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => handleCopy(idea.id, idea.idea, e)}
                                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
                                title="Copy idea text to clipboard"
                              >
                                <i className={`fas ${copiedId === idea.id ? 'fa-check text-green-600' : 'fa-copy'}`}></i>
                                {copiedId === idea.id ? "Copied!" : "Copy Text"}
                              </button>
                              <span className="px-2.5 py-1 rounded-md bg-purple-100 text-purple-800 text-xs font-semibold uppercase tracking-wider">{idea.category}</span>
                            </div>
                          </div>
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 bg-gray-50/60 p-4 rounded-xl border border-gray-100 shadow-inner max-h-96 overflow-y-auto">{idea.idea}</p>
                          <div className="mt-4 flex gap-4 text-xs text-gray-500 items-center justify-between">
                            <div>
                              <span className="font-semibold text-gray-700">Needs Tech Support:</span> {idea.tech === "yes" ? "Yes" : "No"}
                            </div>
                            <div className="text-gray-400">
                              Length: {idea.idea.length} characters ({idea.idea.trim().split(/\s+/).length} words)
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {filteredIdeas.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  {ideas.length === 0 ? "No ideas submitted yet." : "No ideas match your search criteria."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProjectsTab() {
  const { projects, deleteProject, publishProject } = useAdminData();

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Projects</h1>
        <button onClick={() => exportCSV(projects, "projects")} className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-2"><i className="fas fa-download"></i> Export CSV</button>
      </div>
      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Project Title</th>
              <th className="p-4 font-semibold">Author</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {projects.map((project) => (
              <tr key={project.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4">
                  <div className="font-semibold text-gray-900">{project.project_title}</div>
                  <a href={project.link} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline">{project.link || "No link"}</a>
                </td>
                <td className="p-4 text-gray-900 font-medium">
                  {project.name}
                  <div className="text-xs text-gray-400 font-normal">{project.date}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${(project.status || 'published') === 'published' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                    {(project.status || 'published').toUpperCase()}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  {(project.status || 'published') === 'pending' && (
                    <button onClick={() => publishProject(project.id)} className="text-gray-400 hover:text-green-600 transition-colors" title="Publish"><i className="fas fa-check"></i></button>
                  )}
                  <button onClick={() => deleteProject(project.id)} className="text-gray-400 hover:text-red-600 transition-colors" title="Delete"><i className="fas fa-trash"></i></button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">No projects added yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MembersTab() {
  const { members, addMember, deleteMember } = useAdminData();
  const [newMember, setNewMember] = useState({ name: "", role: "" });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if(newMember.name && newMember.role) {
      await addMember(newMember);
      setNewMember({ name: "", role: "" });
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Team Members</h1>
        <button onClick={() => exportCSV(members, "members")} className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-2"><i className="fas fa-download"></i> Export CSV</button>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-gray-200 rounded-3xl p-6 mb-8 flex flex-col md:flex-row gap-4">
        <input required placeholder="Name" className="flex-1 border border-gray-200 p-3 rounded-xl" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} />
        <input required placeholder="Role (e.g. Developer)" className="flex-1 border border-gray-200 p-3 rounded-xl" value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value})} />
        <button type="submit" className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold">Add Member</button>
      </form>

      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Name</th>
              <th className="p-4 font-semibold">Role</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4 font-semibold text-gray-900">{member.name}</td>
                <td className="p-4 text-gray-600">{member.role}</td>
                <td className="p-4 text-right">
                  <button onClick={() => deleteMember(member.id)} className="text-gray-400 hover:text-red-600 transition-colors"><i className="fas fa-trash"></i></button>
                </td>
              </tr>
            ))}
            {members.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-gray-500">No members found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CommunicationsTab() {
  const { events } = useAdminData();
  const [audience, setAudience] = useState("all");
  const [customEmails, setCustomEmails] = useState("");
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: "", success: "" });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ loading: true, error: "", success: "" });
    try {
      const res = await fetch("/api/send-mass-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience, subject, html, customEmails })
      });
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error(`Server returned invalid response format (${res.status}).`);
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send email");
      setStatus({ loading: false, error: "", success: data.message });
      setSubject("");
      setHtml("");
      setCustomEmails("");
    } catch (err: any) {
      setStatus({ loading: false, error: err.message, success: "" });
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold mb-8">Communications</h1>
      
      <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm max-w-3xl">
        <h2 className="text-xl font-bold mb-6">Send Mass Email</h2>
        
        {status.error && <div className="p-4 bg-red-50 text-red-700 rounded-xl mb-6 font-medium">{status.error}</div>}
        {status.success && <div className="p-4 bg-green-50 text-green-700 rounded-xl mb-6 font-medium">{status.success}</div>}
        
        <form onSubmit={handleSend} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Audience</label>
            <select className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" value={audience} onChange={e => setAudience(e.target.value)}>
              <option value="all">All RSVP'd Users</option>
              {events.map(ev => (
                <option key={ev.slug} value={ev.slug}>RSVPs for: {ev.title}</option>
              ))}
              <option value="custom">Custom Emails</option>
            </select>
          </div>
          
          {audience === "custom" && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Custom Emails (comma separated)</label>
              <textarea required rows={3} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" placeholder="john@example.com, jane@example.com" value={customEmails} onChange={e => setCustomEmails(e.target.value)}></textarea>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
            <input required type="text" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Email Subject" value={subject} onChange={e => setSubject(e.target.value)} />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold text-gray-700">Message (HTML Supported)</label>
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => { setSubject("Your Entry Ticket - Tech Club"); setHtml(`<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">\n  <h2 style="color: #4F46E5;">Your Entry Ticket, {{NAME}}!</h2>\n  <p>The event is tomorrow! Please find your official entry ticket below.</p>\n  {{QR_CODE}}\n  <p>Have this QR code ready on your phone when you arrive at the venue for a smooth check-in.</p>\n  <br />\n  <p>Best regards,</p>\n  <p><strong>The Tech Club Team</strong></p>\n</div>`); }} className="text-xs font-bold text-green-600 hover:text-green-800 transition-colors">
                  <i className="fas fa-magic mr-1"></i> Use Scanner Template
                </button>
                <button type="button" onClick={() => setShowPreview(!showPreview)} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors">
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </button>
              </div>
            </div>
            {showPreview ? (
              <div className="w-full border border-gray-200 p-4 rounded-xl min-h-[200px] max-h-[500px] overflow-auto bg-white shadow-inner" dangerouslySetInnerHTML={{ __html: html || '<p class="text-gray-400">Nothing to preview yet...</p>' }}></div>
            ) : (
              <textarea required rows={8} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" placeholder="<h1>Hello</h1><p>Event is starting soon!</p>" value={html} onChange={e => setHtml(e.target.value)}></textarea>
            )}
          </div>
          
          <button type="submit" disabled={status.loading} className="w-full bg-gray-900 text-white font-bold py-3.5 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50">
            {status.loading ? "Sending Emails..." : "Send Mass Email"}
          </button>
        </form>
      </div>
    </div>
  );
}

function ScannerTab() {
  const { markAttendance, rsvps } = useAdminData();
  const [scanResult, setScanResult] = useState<{status: 'success' | 'error' | null, message: string}>({status: null, message: ""});
  const [isScanning, setIsScanning] = useState(true);

  const rsvpsRef = useRef(rsvps);
  useEffect(() => {
    rsvpsRef.current = rsvps;
  }, [rsvps]);

  const onScanSuccess = async (decodedText: string) => {
    setIsScanning(false);
    
    const rsvpId = parseInt(decodedText);
    if (isNaN(rsvpId)) {
      setScanResult({status: 'error', message: "Invalid QR Code format. Please scan a valid Tech Club ticket."});
      setTimeout(() => setIsScanning(true), 3000);
      return;
    }

    // Check if valid RSVP using the ref
    const ticket = rsvpsRef.current.find(r => r.id === rsvpId);
    if (!ticket) {
      setScanResult({status: 'error', message: `Ticket #${rsvpId} not found in the system.`});
      setTimeout(() => setIsScanning(true), 3000);
      return;
    }

    if (ticket.attended) {
      setScanResult({status: 'error', message: `${ticket.name} (Ticket #${rsvpId}) has already checked in!`});
      setTimeout(() => setIsScanning(true), 3000);
      return;
    }

    try {
      await markAttendance(rsvpId);
      setScanResult({status: 'success', message: `Successfully checked in ${ticket.name}!`});
    } catch (err) {
      setScanResult({status: 'error', message: "Database error while updating attendance."});
    }
    
    // Resume scanning after 3 seconds
    setTimeout(() => {
      setScanResult({status: null, message: ""});
      setIsScanning(true);
    }, 3000);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">Ticket Scanner</h1>
      
      {scanResult.status === 'success' && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-3xl mb-8 text-center animate-in zoom-in duration-300 shadow-sm">
          <i className="fas fa-check-circle text-4xl mb-3"></i>
          <h3 className="text-xl font-bold">{scanResult.message}</h3>
        </div>
      )}
      
      {scanResult.status === 'error' && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-3xl mb-8 text-center animate-in zoom-in duration-300 shadow-sm">
          <i className="fas fa-exclamation-circle text-4xl mb-3"></i>
          <h3 className="text-xl font-bold">{scanResult.message}</h3>
        </div>
      )}

      <div className="bg-black border border-gray-200 rounded-3xl shadow-sm overflow-hidden aspect-square relative flex items-center justify-center">
        {isScanning ? (
           <Scanner onScan={(result) => onScanSuccess(result[0].rawValue)} />
        ) : (
           <div className="text-white flex flex-col items-center">
             <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
             <p className="font-semibold text-lg">Processing...</p>
           </div>
        )}
      </div>
      <p className="text-center text-gray-500 mt-6 text-sm">Please allow camera permissions if prompted.</p>
    </div>
  );
}

function ResourcesTab() {
  const [repos, setRepos] = useState<any[]>([]);
  const [learning, setLearning] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms states
  const [newRepo, setNewRepo] = useState({ owner: "", repo: "", description: "", motive: "", languages: "", tags: "", link: "" });
  const [newResource, setNewResource] = useState({ title: "", description: "", url: "", type: "video", duration: "", author: "", level: "Beginner", free: true, category: "web" });

  const fetchResources = async () => {
    setLoading(true);
    try {
      const { data: repoData, error: repoErr } = await supabase.from("tracked_repos").select("*").order("id", { ascending: false });
      if (!repoErr && repoData) setRepos(repoData);

      const { data: learnData, error: learnErr } = await supabase.from("learning_resources").select("*").order("id", { ascending: false });
      if (!learnErr && learnData) setLearning(learnData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleAddRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepo.owner || !newRepo.repo) return;
    try {
      const { error } = await supabase.from("tracked_repos").insert([{
        owner: newRepo.owner.trim(),
        repo: newRepo.repo.trim(),
        description: newRepo.description.trim() || null,
        motive: newRepo.motive.trim() || null,
        languages: newRepo.languages.trim() || null,
        tags: newRepo.tags.trim() || null,
        link: newRepo.link.trim() || null
      }]);
      if (error) throw error;
      setNewRepo({ owner: "", repo: "", description: "", motive: "", languages: "", tags: "", link: "" });
      fetchResources();
    } catch (err: any) {
      alert("Failed to add repo: " + err.message);
    }
  };

  const handleDeleteRepo = async (id: number) => {
    if (!confirm("Are you sure you want to delete this repository?")) return;
    try {
      const { error } = await supabase.from("tracked_repos").delete().eq("id", id);
      if (error) throw error;
      fetchResources();
    } catch (err: any) {
      alert("Failed to delete repo: " + err.message);
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.title || !newResource.url) return;
    try {
      const { error } = await supabase.from("learning_resources").insert([{
        title: newResource.title.trim(),
        description: newResource.description.trim() || null,
        url: newResource.url.trim(),
        type: newResource.type,
        duration: newResource.duration.trim() || null,
        author: newResource.author.trim() || null,
        level: newResource.level,
        free: newResource.free,
        category: newResource.category.trim().toLowerCase()
      }]);
      if (error) throw error;
      setNewResource({ title: "", description: "", url: "", type: "video", duration: "", author: "", level: "Beginner", free: true, category: "web" });
      fetchResources();
    } catch (err: any) {
      alert("Failed to add resource: " + err.message);
    }
  };

  const handleDeleteResource = async (id: number) => {
    if (!confirm("Are you sure you want to delete this learning material?")) return;
    try {
      const { error } = await supabase.from("learning_resources").delete().eq("id", id);
      if (error) throw error;
      fetchResources();
    } catch (err: any) {
      alert("Failed to delete resource: " + err.message);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading resources...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-12">
      {/* SECTION 1: OPEN SOURCE REPOS */}
      <div>
        <h1 className="text-3xl font-bold mb-6 font-outfit" style={{ fontFamily: "'Outfit', sans-serif" }}>Open Source Repositories</h1>
        <form onSubmit={handleAddRepo} className="bg-white border border-gray-200 rounded-3xl p-6 mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <input required placeholder="Repo Owner (e.g. facebook)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.owner} onChange={e => setNewRepo({...newRepo, owner: e.target.value})} />
          <input required placeholder="Repo Name (e.g. react)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.repo} onChange={e => setNewRepo({...newRepo, repo: e.target.value})} />
          <input placeholder="Description (Optional)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.description} onChange={e => setNewRepo({...newRepo, description: e.target.value})} />
          <input placeholder="Motive (Optional, e.g. Make web dev accessible)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.motive} onChange={e => setNewRepo({...newRepo, motive: e.target.value})} />
          <input placeholder="Languages (Optional, e.g. TypeScript, HTML)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.languages} onChange={e => setNewRepo({...newRepo, languages: e.target.value})} />
          <input placeholder="Tags (Optional, e.g. Beginner Friendly)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.tags} onChange={e => setNewRepo({...newRepo, tags: e.target.value})} />
          <input placeholder="Link (Optional, defaults to GitHub URL)" className="border border-gray-200 p-3 rounded-xl w-full" value={newRepo.link} onChange={e => setNewRepo({...newRepo, link: e.target.value})} />
          <div className="md:col-span-2 lg:col-span-3 flex justify-end">
            <button type="submit" className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-sm cursor-pointer">Add Repository</button>
          </div>
        </form>

        <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
                <th className="p-4 font-semibold">Repository</th>
                <th className="p-4 font-semibold">Description</th>
                <th className="p-4 font-semibold">Tags / Languages</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {repos.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-gray-900">{r.owner} / {r.repo}</div>
                    {r.motive && <div className="text-xs text-gray-400 italic">Motive: {r.motive}</div>}
                  </td>
                  <td className="p-4 text-sm text-gray-600 max-w-xs truncate">{r.description || "N/A"}</td>
                  <td className="p-4 text-xs text-gray-500">
                    <div>Langs: {r.languages || "N/A"}</div>
                    <div>Tags: {r.tags || "N/A"}</div>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDeleteRepo(r.id)} className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"><i className="fas fa-trash"></i></button>
                  </td>
                </tr>
              ))}
              {repos.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-500">No tracked repositories found in database.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: LEARNING MATERIALS */}
      <div>
        <h1 className="text-3xl font-bold mb-6 font-outfit" style={{ fontFamily: "'Outfit', sans-serif" }}>Learning Materials (Videos / Reading)</h1>
        <form onSubmit={handleAddResource} className="bg-white border border-gray-200 rounded-3xl p-6 mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <input required placeholder="Title (e.g. Git Full Course)" className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.title} onChange={e => setNewResource({...newResource, title: e.target.value})} />
          <input placeholder="Description (Optional)" className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.description} onChange={e => setNewResource({...newResource, description: e.target.value})} />
          <input required placeholder="URL (e.g. https://...)" className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.url} onChange={e => setNewResource({...newResource, url: e.target.value})} />
          <select className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.type} onChange={e => setNewResource({...newResource, type: e.target.value})}>
            <option value="video">Video</option>
            <option value="playlist">Playlist</option>
            <option value="docs">Docs</option>
            <option value="course">Course</option>
            <option value="article">Article</option>
          </select>
          <input placeholder="Duration (Optional, e.g. 1.5h)" className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.duration} onChange={e => setNewResource({...newResource, duration: e.target.value})} />
          <input placeholder="Author (Optional, e.g. freeCodeCamp)" className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.author} onChange={e => setNewResource({...newResource, author: e.target.value})} />
          <select className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.level} onChange={e => setNewResource({...newResource, level: e.target.value as any})}>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <input required placeholder="Category (e.g. web, programming, ai, git)" className="border border-gray-200 p-3 rounded-xl w-full" value={newResource.category} onChange={e => setNewResource({...newResource, category: e.target.value})} />
          <div className="flex items-center gap-2 p-3">
            <input type="checkbox" id="free-chk" checked={newResource.free} onChange={e => setNewResource({...newResource, free: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
            <label htmlFor="free-chk" className="text-sm font-semibold text-gray-700 select-none cursor-pointer">Free Resource</label>
          </div>
          <div className="md:col-span-2 lg:col-span-3 flex justify-end">
            <button type="submit" className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-sm cursor-pointer">Add Material</button>
          </div>
        </form>

        <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
                <th className="p-4 font-semibold">Title / Author</th>
                <th className="p-4 font-semibold">Type / Level</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {learning.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-gray-900">{l.title}</div>
                    <div className="text-xs text-gray-400">By {l.author || "N/A"} · {l.duration ? `Duration: ${l.duration}` : "No duration"} · {l.free ? "Free" : "Paid"}</div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-bold mr-2 uppercase">{l.type}</span>
                    <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-xs font-semibold">{l.level}</span>
                  </td>
                  <td className="p-4 text-sm text-gray-600 font-semibold">{l.category}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDeleteResource(l.id)} className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"><i className="fas fa-trash"></i></button>
                  </td>
                </tr>
              ))}
              {learning.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-500">No learning materials found in database.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ActivityTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [searchUser, setSearchUser] = useState("");

  const fetchData = async (isFirstLoad = false) => {
    if (isFirstLoad) setLoading(true);
    try {
      // 1. Fetch Login Logs (sorted by login_time desc)
      const { data: logsData } = await supabase
        .from('login_status')
        .select('*')
        .order('login_time', { ascending: false })
        .limit(100);
      setLogs(logsData || []);

      // 2. Fetch Registered Users
      const { data: usersData } = await supabase
        .from('use_auth')
        .select('id, name, email, roll_number, department, github_username, created_at')
        .order('created_at', { ascending: false });
      setUsersList(usersData || []);

      // 3. Fetch Admin Emails
      const { data: adminsData } = await supabase
        .from('admin_emails')
        .select('*')
        .order('created_at', { ascending: false });
      setAdmins(adminsData || []);
    } catch (err) {
      console.error("Failed to fetch activity data:", err);
    } finally {
      if (isFirstLoad) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);

    // Set up real-time subscription for login_status table
    const subscription = supabase
      .channel('login_status_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'login_status' }, () => {
        fetchData(false);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setIsAddingAdmin(true);
    try {
      const emailLower = newAdminEmail.toLowerCase().trim();
      const { error } = await supabase
        .from('admin_emails')
        .insert({ email: emailLower });
      if (error) throw error;
      setNewAdminEmail("");
      fetchData();
      const { toast } = await import('sonner');
      toast.success("Admin email added successfully!");
    } catch (err: any) {
      const { toast } = await import('sonner');
      toast.error(err.message || "Failed to add admin email");
    } finally {
      setIsAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    if (window.confirm(`Are you sure you want to remove ${email} from admins?`)) {
      try {
        const { error } = await supabase
          .from('admin_emails')
          .delete()
          .eq('email', email);
        if (error) throw error;
        fetchData();
        const { toast } = await import('sonner');
        toast.success("Admin email removed successfully!");
      } catch (err: any) {
        const { toast } = await import('sonner');
        toast.error(err.message || "Failed to remove admin email");
      }
    }
  };

  const filteredUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.roll_number.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.department.toLowerCase().includes(searchUser.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 w-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 animate-duration-1000"></div>
        <span className="ml-3 text-sm text-gray-500 font-semibold">Loading Activity & Database logs...</span>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Activity & Logs</h1>
        <p className="text-sm text-gray-500 mt-1">Monitor real-time login activity, manage dynamic administrator emails, and view registered database profiles.</p>
      </div>

      {/* Grid of database info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Database Info Card */}
        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-4 text-gray-800 flex items-center gap-2">
            <i className="fas fa-database text-red-500"></i> Supabase Integration Details
          </h3>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="font-semibold">Project Endpoint:</span>
              <span className="font-mono text-xs select-all">{import.meta.env.VITE_SUPABASE_URL || 'https://dqugcftwqgqwnjkdsxmk.supabase.co'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="font-semibold">Primary Auth Table:</span>
              <span className="font-mono text-xs">public.use_auth</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="font-semibold">Log Table:</span>
              <span className="font-mono text-xs">public.login_status</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="font-semibold">Admin Table:</span>
              <span className="font-mono text-xs">public.admin_emails</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="font-semibold">Total Registered:</span>
              <span className="font-bold text-gray-900">{usersList.length} users</span>
            </div>
          </div>
        </div>

        {/* Dynamic Admin emails manager card */}
        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold mb-4 text-gray-800 flex items-center gap-2">
              <i className="fas fa-user-shield text-red-500"></i> Dynamic Admin Access Manager
            </h3>
            <form onSubmit={handleAddAdmin} className="flex gap-2 mb-4">
              <input 
                type="email" 
                required
                placeholder="Enter email to add admin"
                value={newAdminEmail}
                onChange={e => setNewAdminEmail(e.target.value)}
                className="flex-1 border border-gray-200 px-4 py-2 text-sm rounded-xl outline-none focus:border-red-500"
              />
              <button 
                type="submit" 
                disabled={isAddingAdmin}
                className="bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                {isAddingAdmin ? "Adding..." : "Add Admin"}
              </button>
            </form>
          </div>
          
          <div className="overflow-y-auto max-h-36 divide-y divide-gray-100 border border-gray-100 rounded-2xl p-2 bg-gray-50/50">
            {admins.map(admin => (
              <div key={admin.email} className="flex justify-between items-center py-2 px-2 text-sm text-gray-700">
                <span className="font-semibold truncate">{admin.email}</span>
                <button 
                  onClick={() => handleRemoveAdmin(admin.email)} 
                  className="text-gray-400 hover:text-red-600 transition-colors p-1"
                >
                  <i className="fas fa-trash-alt text-xs"></i>
                </button>
              </div>
            ))}
            {admins.length === 0 && (
              <div className="text-center py-4 text-xs text-gray-400">No database admins yet (using hardcoded fallbacks).</div>
            )}
          </div>
        </div>
      </div>

      {/* Login Activity Monitor */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <i className="fas fa-history text-red-500 animate-pulse"></i> Real-time Login Monitor
          </h3>
          <button 
            onClick={() => fetchData(true)}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5"
          >
            <i className="fas fa-sync-alt"></i> Refresh Logs
          </button>
        </div>

        <div className="overflow-x-auto max-h-96 border border-gray-100 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Login Time</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Platform & IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {logs.map((log) => {
                let statusBadge = null;
                if (log.status === 'success') {
                  statusBadge = <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs font-bold rounded border border-green-200"><i className="fas fa-check-circle mr-1"></i>Success</span>;
                } else if (log.status === 'logging_in') {
                  statusBadge = <span className="px-2 py-0.5 bg-yellow-50 text-yellow-700 text-xs font-bold rounded border border-yellow-200 flex items-center gap-1 w-fit"><svg className="animate-spin w-3 h-3 text-yellow-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Logging In</span>;
                } else {
                  statusBadge = <span className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded border border-red-200"><i className="fas fa-times-circle mr-1"></i>Failed</span>;
                }

                return (
                  <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-gray-900">{log.name || 'Anonymous'}</div>
                      <div className="text-xs text-gray-400 font-medium">{log.email}</div>
                    </td>
                    <td className="p-4 text-gray-600 font-medium">
                      {new Date(log.login_time).toLocaleString()}
                    </td>
                    <td className="p-4">
                      {statusBadge}
                    </td>
                    <td className="p-4 text-gray-500 max-w-xs">
                      <div className="text-xs font-mono font-bold text-gray-700">{log.ip_address || 'Unknown IP'}</div>
                      <div className="text-[10px] truncate mt-0.5" title={log.user_agent}>{log.user_agent || 'Unknown UA'}</div>
                    </td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-400 font-medium">No login logs available yet. Make sure to run SQL setup script.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Users list */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <i className="fas fa-users-cog text-red-500"></i> Registered User Directory
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Explore registered member accounts ({filteredUsers.length} matches)</p>
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Search users..."
              value={searchUser}
              onChange={e => setSearchUser(e.target.value)}
              className="border border-gray-200 px-3 py-1.5 text-xs rounded-xl outline-none focus:border-red-500"
            />
            <button 
              onClick={() => exportCSV(usersList, "registered_users")}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
            >
              <i className="fas fa-download"></i> Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-96 border border-gray-100 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Name & Email</th>
                <th className="p-4 font-semibold">Campus ID</th>
                <th className="p-4 font-semibold">Department</th>
                <th className="p-4 font-semibold">GitHub</th>
                <th className="p-4 font-semibold">Join Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4">
                    <div className="font-semibold text-gray-900">{u.name}</div>
                    <div className="text-xs text-gray-400 font-medium">{u.email}</div>
                  </td>
                  <td className="p-4 text-gray-700 font-bold">
                    {u.roll_number}
                  </td>
                  <td className="p-4 text-gray-600 font-medium">
                    {u.department}
                  </td>
                  <td className="p-4 text-gray-600">
                    {u.github_username ? (
                      <a href={`https://github.com/${u.github_username}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline flex items-center gap-1.5">
                        <i className="fab fa-github"></i> @{u.github_username}
                      </a>
                    ) : (
                      <span className="text-gray-400 text-xs font-normal">None linked</span>
                    )}
                  </td>
                  <td className="p-4 text-gray-500">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">No registered users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
