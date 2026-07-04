'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth, onAuthStateChanged, signOut, db, doc, getDoc, collection, addDoc, query, where, getDocs } from '@/lib/firebase';
import {
  PlusCircleIcon,
  FolderIcon,
  TicketIcon,
  CreditCardIcon,
  ArrowRightOnRectangleIcon,
  ClockIcon,
  CheckCircleIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [clientProfile, setClientProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [projectData, setProjectData] = useState({
    name: '',
    description: '',
    type: 'web',
    budget: '',
  });
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        const profileSnap = await getDoc(doc(db, 'clients', u.uid));
        if (!profileSnap.exists() || !profileSnap.data().profileCompleted) {
          router.push('/profile?welcome=1');
          return;
        }
        setClientProfile(profileSnap.data());
        await fetchUserData(u.uid);
      } else {
        router.push('/');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const fetchUserData = async (userId) => {
    try {
      const projectsRef = collection(db, 'projects');
      const q = query(projectsRef, where('userId', '==', userId));
      const projectsSnap = await getDocs(q);
      const projectsData = [];
      projectsSnap.forEach((doc) => projectsData.push({ id: doc.id, ...doc.data() }));
      setProjects(projectsData);

      const ticketsRef = collection(db, 'tickets');
      const ticketQuery = query(ticketsRef, where('userId', '==', userId));
      const ticketsSnap = await getDocs(ticketQuery);
      const ticketsData = [];
      ticketsSnap.forEach((doc) => ticketsData.push({ id: doc.id, ...doc.data() }));
      setTickets(ticketsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const docRef = await addDoc(collection(db, 'projects'), {
        ...projectData,
        userId: user.uid,
        userEmail: user.email,
        companyName: clientProfile?.companyName || '',
        status: 'pending',
        ticketLimit: 5,
        createdAt: new Date().toISOString(),
        statusLog: [
          {
            status: 'pending',
            timestamp: new Date().toISOString(),
            message: 'Project request submitted',
          },
        ],
      });
      setProjects([...projects, { id: docRef.id, ...projectData, status: 'pending' }]);
      setShowProjectForm(false);
      setProjectData({ name: '', description: '', type: 'web', budget: '' });
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setCreating(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      'in-progress': 'badge-progress',
      completed: 'badge-completed',
      rejected: 'badge-rejected',
    };
    return badges[status] || 'badge-pending';
  };

  const stats = [
    { label: 'Total Projects', value: projects.length, icon: FolderIcon },
    { label: 'Active Tickets', value: tickets.filter((t) => t.status !== 'resolved').length, icon: TicketIcon },
    { label: 'In Progress', value: projects.filter((p) => p.status === 'in-progress').length, icon: ClockIcon },
    { label: 'Completed', value: projects.filter((p) => p.status === 'completed').length, icon: CheckCircleIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <nav className="glass fixed w-full z-50 top-0 border-b border-black/5">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-gradient-to-br from-garnet-500 to-garnet-glow rounded-xl flex items-center justify-center">
                  <span className="text-white font-display font-bold text-xl">S</span>
                </div>
                <span className="text-2xl font-display font-bold">
                  <span className="gradient-text">Softmax</span><span className="text-ink">.in</span>
                </span>
              </Link>
              <span className="hidden md:inline text-xs font-mono text-garnet-500 bg-garnet-50 px-3 py-1 rounded-full uppercase tracking-wide">
                Dashboard
              </span>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/profile" className="hidden md:flex items-center gap-2 text-sm text-[#7A6F68] hover:text-garnet-500 transition-colors px-3 py-2 rounded-lg hover:bg-garnet-50">
                <Cog6ToothIcon className="w-5 h-5" />
              </Link>
              <div className="hidden md:flex items-center gap-2 text-sm text-[#4A413B]">
                <UserCircleIcon className="w-5 h-5" />
                <span>{user?.displayName || 'User'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-[#7A6F68] hover:text-garnet-500 transition-colors px-3 md:px-4 py-2 rounded-lg hover:bg-garnet-50"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-28 pb-12">
        <div className="container-custom">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-ink">
              Welcome back, <span className="gradient-text">{user?.displayName?.split(' ')[0] || 'there'}</span>
            </h1>
            <p className="text-[#7A6F68] mt-1">
              {clientProfile?.companyName ? `${clientProfile.companyName} — ` : ''}manage your projects and track progress
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
            {stats.map((stat, index) => (
              <div key={index} className="card-premium p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm text-[#7A6F68] font-medium">{stat.label}</p>
                    <p className="text-2xl md:text-3xl font-display font-bold text-ink mt-1">{stat.value}</p>
                  </div>
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center bg-garnet-50">
                    <stat.icon className="w-5 h-5 md:w-6 md:h-6 text-garnet-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 mb-8">
            <button onClick={() => setShowProjectForm(true)} className="btn-primary flex items-center gap-2 text-sm md:text-base">
              <PlusCircleIcon className="w-5 h-5" />
              <span>Request New Project</span>
            </button>
            <Link href="/pricing" className="btn-secondary flex items-center gap-2 text-sm md:text-base">
              <CreditCardIcon className="w-5 h-5" />
              <span>View Pricing</span>
            </Link>
          </div>

          <div className="card-premium">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-bold text-ink flex items-center gap-2">
                <FolderIcon className="w-5 h-5 text-garnet-500" />
                Your Projects
              </h3>
              <Link href="/ourprojects" className="text-garnet-500 hover:text-garnet-600 font-medium flex items-center gap-1 text-sm">
                View All
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-garnet-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderIcon className="w-8 h-8 text-garnet-500" />
                </div>
                <p className="text-[#7A6F68]">No projects yet. Start your first project!</p>
                <button onClick={() => setShowProjectForm(true)} className="mt-4 text-garnet-500 font-medium hover:text-garnet-600">
                  Create Project →
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.slice(0, 5).map((project) => (
                  <div
                    key={project.id}
                    className="group flex flex-wrap items-center justify-between p-4 rounded-xl border border-[#EEE7DF] hover:border-garnet-500/30 hover:shadow-card transition-all cursor-pointer"
                    onClick={() => router.push(`/project/${project.id}`)}
                  >
                    <div className="flex-1 min-w-[200px]">
                      <h4 className="font-semibold text-ink group-hover:text-garnet-500 transition-colors">{project.name}</h4>
                      <p className="text-sm text-[#7A6F68] line-clamp-1">{project.description}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-xs px-3 py-1 bg-paper-muted rounded-full text-[#4A413B] capitalize font-mono">{project.type}</span>
                        {project.budget && (
                          <span className="text-xs px-3 py-1 bg-paper-muted rounded-full text-[#4A413B] font-mono">{project.budget}</span>
                        )}
                        <span className={getStatusBadge(project.status)}>{project.status}</span>
                      </div>
                    </div>
                    <ArrowRightIcon className="w-5 h-5 text-[#A79C93] group-hover:text-garnet-500 group-hover:translate-x-1 transition-all" />
                  </div>
                ))}
                {projects.length > 5 && (
                  <div className="text-center pt-4">
                    <Link href="/ourprojects" className="text-garnet-500 font-medium hover:text-garnet-600">
                      View all {projects.length} projects →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showProjectForm && (
        <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-paper-card rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto shadow-premium">
            <h3 className="text-2xl font-display font-bold text-ink mb-4">Request New Project</h3>
            <form onSubmit={handleCreateProject}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Project Name</label>
                  <input
                    type="text"
                    required
                    className="input-modern"
                    placeholder="Enter project name"
                    value={projectData.name}
                    onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Description</label>
                  <textarea
                    required
                    rows="3"
                    className="input-modern"
                    placeholder="Describe your project"
                    value={projectData.description}
                    onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Project Type</label>
                  <select
                    className="input-modern"
                    value={projectData.type}
                    onChange={(e) => setProjectData({ ...projectData, type: e.target.value })}
                  >
                    <option value="web">Website</option>
                    <option value="app">Mobile App</option>
                    <option value="saas">SaaS</option>
                    <option value="ai">AI Automation</option>
                    <option value="ecommerce">E-Commerce</option>
                    <option value="crm">CRM/ERP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Budget Range</label>
                  <select
                    className="input-modern"
                    value={projectData.budget}
                    onChange={(e) => setProjectData({ ...projectData, budget: e.target.value })}
                  >
                    <option value="">Select budget range</option>
                    <option value="50k-100k">₹50,000 - ₹100,000</option>
                    <option value="100k-200k">₹100,000 - ₹200,000</option>
                    <option value="200k-500k">₹200,000 - ₹500,000</option>
                    <option value="500k+">₹500,000+</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="submit" disabled={creating} className="flex-1 btn-primary">
                  {creating ? 'Submitting…' : 'Submit Request'}
                </button>
                <button type="button" onClick={() => setShowProjectForm(false)} className="flex-1 btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
