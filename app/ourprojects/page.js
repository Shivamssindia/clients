'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth, onAuthStateChanged, db, collection, getDocs } from '@/lib/firebase';
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  FolderIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ArrowLeftIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function OurProjects() {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        router.push('/');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const projectsRef = collection(db, 'projects');
      const snapshot = await getDocs(projectsRef);
      const projectsData = [];
      snapshot.forEach((doc) => {
        projectsData.push({ id: doc.id, ...doc.data() });
      });
      setProjects(projectsData);
      setFilteredProjects(projectsData);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = projects;
    
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterType !== 'all') {
      filtered = filtered.filter(p => p.type === filterType);
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }
    
    setFilteredProjects(filtered);
  }, [searchTerm, filterType, filterStatus, projects]);

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      'in-progress': 'badge-progress',
      completed: 'badge-completed',
      rejected: 'badge-rejected'
    };
    return badges[status] || 'badge-pending';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'pending': <ClockIcon className="w-5 h-5 text-yellow-500" />,
      'approved': <CheckCircleIcon className="w-5 h-5 text-green-500" />,
      'in-progress': <ClockIcon className="w-5 h-5 text-blue-500" />,
      'completed': <CheckCircleIcon className="w-5 h-5 text-purple-500" />,
      'rejected': <ExclamationCircleIcon className="w-5 h-5 text-red-500" />
    };
    return icons[status] || <FolderIcon className="w-5 h-5 text-slate-400" />;
  };

  const projectTypes = ['all', 'web', 'app', 'saas', 'ai', 'ecommerce', 'crm'];
  const statusTypes = ['all', 'pending', 'approved', 'in-progress', 'completed', 'rejected'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="glass fixed w-full z-50 top-0 border-b border-white/20">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">S</span>
                </div>
                <span className="text-2xl font-bold">
                  <span className="gradient-text">Softmax</span>
                  <span className="text-slate-700">.in</span>
                </span>
              </Link>
              <span className="hidden md:inline text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                All Projects
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600 transition-colors font-medium">
                Dashboard
              </Link>
              <Link href="/pricing" className="text-slate-600 hover:text-indigo-600 transition-colors font-medium">
                Pricing
              </Link>
              {user && (
                <span className="hidden md:block text-sm text-slate-600">
                  {user.displayName}
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-28 pb-12">
        <div className="container-custom">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                Our <span className="gradient-text">Projects</span>
              </h1>
              <p className="text-slate-600 mt-1">Browse through all projects and track their progress</p>
            </div>
            <Link href="/dashboard" className="btn-secondary flex items-center gap-2 text-sm">
              <ArrowLeftIcon className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>

          {/* Search and Filters */}
          <div className="card-premium mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  className="input-modern pl-12"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <select
                  className="input-modern w-auto min-w-[140px]"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  {projectTypes.map(type => (
                    <option key={type} value={type}>
                      {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
                <select
                  className="input-modern w-auto min-w-[140px]"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  {statusTypes.map(status => (
                    <option key={status} value={status}>
                      {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
                {(filterType !== 'all' || filterStatus !== 'all' || searchTerm) && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setFilterType('all');
                      setFilterStatus('all');
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-red-600 transition-colors"
                  >
                    <XMarkIcon className="w-5 h-5" />
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length === 0 ? (
            <div className="text-center py-16 card-premium">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FolderIcon className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-700">No projects found</h3>
              <p className="text-slate-500 mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, index) => (
                <Link
                  key={project.id}
                  href={`/project/${project.id}`}
                  className="card-premium group animate-slide-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                      {getStatusIcon(project.status)}
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusBadge(project.status)}`}>
                      {project.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-900 text-lg mb-1 group-hover:text-indigo-600 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-3">{project.description}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs px-3 py-1 bg-slate-100 rounded-full text-slate-600 capitalize">
                      {project.type}
                    </span>
                    {project.budget && (
                      <span className="text-xs px-3 py-1 bg-slate-100 rounded-full text-slate-600">
                        {project.budget}
                      </span>
                    )}
                  </div>
                  {project.statusLog && project.statusLog.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <ClockIcon className="w-3 h-3" />
                        Updated: {new Date(project.statusLog[project.statusLog.length - 1].timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}