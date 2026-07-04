'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth, onAuthStateChanged, db, doc, getDoc, updateDoc, collection, addDoc, query, where, getDocs } from '@/lib/firebase';
import {
  ArrowLeftIcon,
  ClockIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  CreditCardIcon,
  GlobeAltIcon,
  DevicePhoneMobileIcon,
  CloudArrowUpIcon,
  CpuChipIcon,
  ShoppingCartIcon,
  UserGroupIcon,
  CalendarIcon,
  TagIcon,
} from '@heroicons/react/24/outline';

export default function ProjectDetail() {
  const [project, setProject] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 'low' });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentUPI, setPaymentUPI] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) router.push('/');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) fetchProjectDetails();
  }, [user, params.id]);

  const fetchProjectDetails = async () => {
    try {
      const docRef = doc(db, 'projects', params.id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const projectData = { id: docSnap.id, ...docSnap.data() };
        if (projectData.userId !== user.uid) {
          router.push('/dashboard');
          return;
        }
        setProject(projectData);
        const ticketsRef = collection(db, 'tickets');
        const q = query(ticketsRef, where('projectId', '==', params.id));
        const ticketsSnap = await getDocs(q);
        const ticketsData = [];
        ticketsSnap.forEach((doc) => ticketsData.push({ id: doc.id, ...doc.data() }));
        setTickets(ticketsData);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ticketLimit = project.ticketLimit || 5;
      if (tickets.length >= ticketLimit) {
        alert(`You have reached the maximum ticket limit of ${ticketLimit}`);
        setSubmitting(false);
        return;
      }
      await addDoc(collection(db, 'tickets'), {
        ...newTicket,
        projectId: params.id,
        userId: user.uid,
        userEmail: user.email,
        status: 'open',
        createdAt: new Date().toISOString(),
        messages: [],
      });
      setNewTicket({ title: '', description: '', priority: 'low' });
      setShowTicketForm(false);
      fetchProjectDetails();
    } catch (error) {
      console.error('Error creating ticket:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async () => {
    if (!paymentUPI) {
      alert('Please enter UPI ID for verification');
      return;
    }
    setSubmitting(true);
    try {
      await updateDoc(doc(db, 'projects', params.id), {
        paymentUPI,
        paymentStatus: 'pending',
        paymentDate: new Date().toISOString(),
      });
      setShowPayment(false);
      setPaymentUPI('');
      fetchProjectDetails();
    } catch (error) {
      console.error('Error processing payment:', error);
    } finally {
      setSubmitting(false);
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

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-[#DCF1EB] text-[#1F6A5C]',
      medium: 'bg-gold-100 text-[#8A6A16]',
      high: 'bg-garnet-100 text-garnet-700',
    };
    return colors[priority] || 'bg-paper-muted text-[#4A413B]';
  };

  const getTypeIcon = (type) => {
    const icons = {
      web: <GlobeAltIcon className="w-4 h-4" />,
      app: <DevicePhoneMobileIcon className="w-4 h-4" />,
      saas: <CloudArrowUpIcon className="w-4 h-4" />,
      ai: <CpuChipIcon className="w-4 h-4" />,
      ecommerce: <ShoppingCartIcon className="w-4 h-4" />,
      crm: <UserGroupIcon className="w-4 h-4" />,
    };
    return icons[type] || <TagIcon className="w-4 h-4" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <p className="text-xl text-[#7A6F68]">Project not found</p>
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
                Project Details
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-[#4A413B] hover:text-garnet-500 transition-colors font-medium">Dashboard</Link>
              <Link href="/ourprojects" className="text-[#4A413B] hover:text-garnet-500 transition-colors font-medium">Projects</Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-28 pb-12">
        <div className="container-custom">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[#7A6F68] hover:text-garnet-500 transition-colors mb-6 font-medium">
            <ArrowLeftIcon className="w-5 h-5" />
            Back to Dashboard
          </button>

          <div className="card-premium mb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl md:text-3xl font-display font-bold text-ink">{project.name}</h1>
                  <span className={getStatusBadge(project.status)}>{project.status}</span>
                </div>
                <p className="text-[#7A6F68]">{project.description}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-xs px-3 py-1 bg-paper-muted rounded-full text-[#4A413B] flex items-center gap-1 font-mono">
                    {getTypeIcon(project.type)}
                    <span className="capitalize">{project.type}</span>
                  </span>
                  {project.budget && (
                    <span className="text-xs px-3 py-1 bg-paper-muted rounded-full text-[#4A413B] font-mono">Budget: {project.budget}</span>
                  )}
                  <span className="text-xs px-3 py-1 bg-paper-muted rounded-full text-[#4A413B] flex items-center gap-1 font-mono">
                    <CalendarIcon className="w-3 h-3" />
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setShowTicketForm(true)} className="btn-primary flex items-center gap-2 text-sm">
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                  Create Ticket
                </button>
                <button onClick={() => setShowPayment(true)} className="btn-gold flex items-center gap-2 text-sm">
                  <CreditCardIcon className="w-5 h-5" />
                  Make Payment
                </button>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card-premium">
              <h3 className="text-lg font-display font-semibold text-ink mb-6 flex items-center gap-2">
                <ClockIcon className="w-5 h-5 text-garnet-500" />
                Status Timeline
              </h3>
              {project.statusLog && project.statusLog.length > 0 ? (
                <div className="space-y-6 relative pl-6 ledger-line before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px">
                  {project.statusLog.map((log, index) => (
                    <div key={index} className="relative">
                      <div className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 border-paper-card ${
                        index === project.statusLog.length - 1 ? 'bg-garnet-500' : 'bg-[#D9CFC7]'
                      }`}></div>
                      <div className="bg-paper-muted/60 rounded-xl p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-ink capitalize">{log.status}</span>
                          <span className="text-xs text-[#A79C93] font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-[#7A6F68] mt-1">{log.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#7A6F68] text-center py-8">No status updates yet</p>
              )}
            </div>

            <div className="card-premium">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-display font-semibold text-ink flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5 text-garnet-500" />
                  Tickets
                </h3>
                <span className="text-sm text-[#7A6F68] bg-paper-muted px-3 py-1 rounded-full font-mono">
                  {tickets.length}/{project.ticketLimit || 5}
                </span>
              </div>

              {tickets.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-garnet-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <DocumentTextIcon className="w-6 h-6 text-garnet-500" />
                  </div>
                  <p className="text-[#7A6F68] text-sm">No tickets yet</p>
                  <button onClick={() => setShowTicketForm(true)} className="mt-2 text-garnet-500 font-medium text-sm hover:text-garnet-600">
                    Create Ticket →
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="bg-paper-muted/60 rounded-xl p-4 border border-[#EEE7DF] hover:border-garnet-500/30 transition-all">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-ink text-sm truncate">{ticket.title}</h4>
                          <p className="text-xs text-[#7A6F68] line-clamp-2">{ticket.description}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${getPriorityColor(ticket.priority)}`}>{ticket.priority}</span>
                          <span className={getStatusBadge(ticket.status)}>{ticket.status}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-xs text-[#A79C93] font-mono">
                        <ChatBubbleLeftRightIcon className="w-3 h-3" />
                        <span>{ticket.messages?.length || 0} replies</span>
                        <span className="w-1 h-1 rounded-full bg-[#D9CFC7]"></span>
                        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showTicketForm && (
        <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-paper-card rounded-2xl max-w-md w-full p-6 shadow-premium">
            <h3 className="text-2xl font-display font-bold text-ink mb-4">Create New Ticket</h3>
            <form onSubmit={handleCreateTicket}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Title</label>
                  <input
                    type="text"
                    required
                    className="input-modern"
                    placeholder="Ticket title"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Description</label>
                  <textarea
                    required
                    rows="3"
                    className="input-modern"
                    placeholder="Describe your issue"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Priority</label>
                  <select
                    className="input-modern"
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="text-xs text-[#7A6F68] flex items-center gap-1 font-mono">
                  <ClockIcon className="w-3 h-3" />
                  Tickets remaining: {(project.ticketLimit || 5) - tickets.length}
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="submit" disabled={submitting} className="flex-1 btn-primary">
                  {submitting ? 'Creating…' : 'Create Ticket'}
                </button>
                <button type="button" onClick={() => setShowTicketForm(false)} className="flex-1 btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPayment && (
        <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-paper-card rounded-2xl max-w-md w-full p-6 shadow-premium">
            <h3 className="text-2xl font-display font-bold text-ink mb-4">Make Payment</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-1">UPI ID for Verification</label>
                <input
                  type="text"
                  placeholder="your@upi"
                  className="input-modern"
                  value={paymentUPI}
                  onChange={(e) => setPaymentUPI(e.target.value)}
                />
                <p className="text-xs text-[#7A6F68] mt-1">Enter your UPI ID for payment verification</p>
              </div>
              <div className="bg-gold-100/60 border border-gold-500/30 rounded-xl p-4">
                <p className="text-sm text-[#8A6A16] flex items-start gap-2">
                  <span className="text-lg">⚠️</span>
                  <span>Complete the payment through the provided UPI ID. Admin will verify and update status.</span>
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handlePayment} disabled={submitting} className="flex-1 btn-gold">
                {submitting ? 'Submitting…' : 'Submit Payment'}
              </button>
              <button onClick={() => setShowPayment(false)} className="flex-1 btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
