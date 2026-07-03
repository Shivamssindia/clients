'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth, onAuthStateChanged, db, doc, getDoc, updateDoc, collection, addDoc, query, where, getDocs, arrayUnion } from '@/lib/firebase';
import {
  ArrowLeftIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  CreditCardIcon,
  PaperAirplaneIcon,
  UserIcon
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
  const params = useParams();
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
    if (user) {
      fetchProjectDetails();
    }
  }, [user, params.id]);

  const fetchProjectDetails = async () => {
    try {
      // Fetch project
      const docRef = doc(db, 'projects', params.id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const projectData = { id: docSnap.id, ...docSnap.data() };
        // Check if user owns this project
        if (projectData.userId !== user.uid) {
          router.push('/dashboard');
          return;
        }
        setProject(projectData);
        
        // Fetch tickets for this project
        const ticketsRef = collection(db, 'tickets');
        const q = query(ticketsRef, where('projectId', '==', params.id));
        const ticketsSnap = await getDocs(q);
        const ticketsData = [];
        ticketsSnap.forEach((doc) => {
          ticketsData.push({ id: doc.id, ...doc.data() });
        });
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
    try {
      // Check ticket limit
      const ticketLimit = project.ticketLimit || 5;
      if (tickets.length >= ticketLimit) {
        alert(`You have reached the maximum ticket limit of ${ticketLimit}`);
        return;
      }

      await addDoc(collection(db, 'tickets'), {
        ...newTicket,
        projectId: params.id,
        userId: user.uid,
        userEmail: user.email,
        status: 'open',
        createdAt: new Date().toISOString(),
        messages: []
      });
      
      setNewTicket({ title: '', description: '', priority: 'low' });
      setShowTicketForm(false);
      fetchProjectDetails();
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handlePayment = async () => {
    if (!paymentUPI) {
      alert('Please enter UPI ID for verification');
      return;
    }
    
    try {
      await updateDoc(doc(db, 'projects', params.id), {
        paymentUPI: paymentUPI,
        paymentStatus: 'pending',
        paymentDate: new Date().toISOString()
      });
      
      setShowPayment(false);
      setPaymentUPI('');
      fetchProjectDetails();
    } catch (error) {
      console.error('Error processing payment:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      approved: 'bg-green-100 text-green-800 border-green-300',
      'in-progress': 'bg-blue-100 text-blue-800 border-blue-300',
      completed: 'bg-purple-100 text-purple-800 border-purple-300',
      rejected: 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Project not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold">
                <span className="gradient-text">Softmax</span>
                <span className="text-gray-700">.in</span>
              </Link>
              <span className="ml-4 text-sm text-gray-500">Project Details</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
                Dashboard
              </Link>
              <Link href="/ourprojects" className="text-gray-700 hover:text-blue-600 transition-colors">
                Projects
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-6"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Back to Dashboard
          </button>

          {/* Project Header */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                <p className="text-gray-600 mt-1">{project.description}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-xs px-3 py-1 bg-gray-100 rounded-full">
                    Type: {project.type}
                  </span>
                  {project.budget && (
                    <span className="text-xs px-3 py-1 bg-gray-100 rounded-full">
                      Budget: {project.budget}
                    </span>
                  )}
                  <span className={`text-xs px-3 py-1 rounded-full border ${getStatusColor(project.status)}`}>
                    Status: {project.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowTicketForm(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <ChatBubbleLeftRightIcon className="w-5 h-5" />
                  Create Ticket
                </button>
                <button
                  onClick={() => setShowPayment(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <CreditCardIcon className="w-5 h-5" />
                  Make Payment
                </button>
              </div>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ClockIcon className="w-5 h-5" />
              Project Status Timeline
            </h3>
            {project.statusLog && project.statusLog.length > 0 ? (
              <div className="space-y-4">
                {project.statusLog.map((log, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${
                        index === project.statusLog.length - 1 ? 'bg-blue-600' : 'bg-gray-300'
                      }`}></div>
                      {index < project.statusLog.length - 1 && (
                        <div className="w-0.5 h-8 bg-gray-300"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{log.status}</p>
                      <p className="text-sm text-gray-600">{log.message}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No status updates yet</p>
            )}
          </div>

          {/* Tickets Section */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <DocumentTextIcon className="w-5 h-5" />
                Tickets ({tickets.length}/{project.ticketLimit || 5})
              </h3>
            </div>

            {tickets.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No tickets created yet</p>
            ) : (
              <div className="space-y-4">
                {tickets.map((ticket) => (
                  <div key={ticket.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{ticket.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(ticket.status)}`}>
                            {ticket.status}
                          </span>
                          <span className="text-xs text-gray-400">
                            Created: {new Date(ticket.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {ticket.messages?.length || 0} replies
                        </span>
                        <ChatBubbleLeftRightIcon className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ticket Form Modal */}
      {showTicketForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Create New Ticket</h3>
            <form onSubmit={handleCreateTicket}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Create Ticket
                </button>
                <button
                  type="button"
                  onClick={() => setShowTicketForm(false)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Make Payment</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  UPI ID for Verification
                </label>
                <input
                  type="text"
                  placeholder="your@upi"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  value={paymentUPI}
                  onChange={(e) => setPaymentUPI(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Please enter your UPI ID for payment verification
                </p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  ⚠️ Please complete the payment through the provided UPI ID. 
                  The admin will verify and update your payment status.
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handlePayment}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Submit Payment
              </button>
              <button
                onClick={() => setShowPayment(false)}
                className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}