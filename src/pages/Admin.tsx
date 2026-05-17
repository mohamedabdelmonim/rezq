import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Trash2, 
  ShieldAlert, 
  CheckCircle, 
  XCircle, 
  Search,
  Users,
  LayoutDashboard
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

const Admin: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [verificationRequests, setVerificationRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      if (!loading) navigate('/');
      return;
    }

    const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'listings');
    });

    const vq = query(collection(db, 'verification_requests'), orderBy('submittedAt', 'desc'));
    const unsubscribeVQ = onSnapshot(vq, (snapshot) => {
      setVerificationRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'verification_requests');
    });

    return () => {
      unsubscribe();
      unsubscribeVQ();
    };
  }, [user, navigate]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await deleteDoc(doc(db, 'listings', id));
        toast.success('Listing deleted');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `listings/${id}`);
      }
    }
  };

  const handleVerification = async (requestId: string, userId: string, status: 'verified' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'verification_requests', requestId), { status, reviewedAt: Date.now() });
      await updateDoc(doc(db, 'users', userId), { 
        isVerified: status === 'verified',
        verificationStatus: status 
      });
      toast.success(`User verification ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'listings', id), { isFeatured: !current });
      toast.success(current ? 'Removed from featured' : 'Marked as featured');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `listings/${id}`);
    }
  };

  if (loading) return <div>Loading Admin Panel...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-primary/5 border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">Total Listings</CardTitle>
          </CardHeader>
          <CardContent>
             <p className="text-2xl font-bold">{listings.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">Active Spams</CardTitle>
          </CardHeader>
          <CardContent>
             <p className="text-2xl font-bold">{listings.filter(l => l.status === 'spam').length}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="listings" className="w-full">
        <TabsList className="grid w-full grid-cols-3 rounded-xl h-12">
          <TabsTrigger value="listings" className="rounded-lg">Listings</TabsTrigger>
          <TabsTrigger value="verifications" className="rounded-lg">Verifications</TabsTrigger>
          <TabsTrigger value="users" className="rounded-lg">Users</TabsTrigger>
        </TabsList>
        
        <TabsContent value="listings" className="space-y-4 pt-4">
           {listings.map((l) => (
             <div key={l.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                   <img src={l.images[0]} className="w-12 h-12 rounded-lg object-cover" />
                   <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{l.title}</p>
                      <p className="text-xs text-muted-foreground">{l.sellerName}</p>
                   </div>
                </div>
                <div className="flex gap-2">
                   <Button 
                    variant={l.isFeatured ? 'default' : 'outline'} 
                    size="icon" 
                    className="rounded-full h-8 w-8"
                    onClick={() => toggleFeatured(l.id, l.isFeatured)}
                   >
                     <CheckCircle className="h-4 w-4" />
                   </Button>
                   <Button 
                    variant="destructive" 
                    size="icon" 
                    className="rounded-full h-8 w-8"
                    onClick={() => handleDelete(l.id)}
                   >
                     <Trash2 className="h-4 w-4" />
                   </Button>
                </div>
             </div>
           ))}
        </TabsContent>

        <TabsContent value="verifications" className="space-y-4 pt-4">
           {verificationRequests.length > 0 ? (
             verificationRequests.map((req) => (
               <Card key={req.id} className="overflow-hidden border-none bg-muted/20 rounded-2xl">
                 <CardHeader className="p-4 flex flex-row items-center justify-between">
                   <div>
                     <CardTitle className="text-sm font-bold">{req.userName}</CardTitle>
                     <p className="text-xs text-muted-foreground">{req.phoneNumber}</p>
                   </div>
                   <Badge variant={req.status === 'verified' ? 'default' : req.status === 'pending' ? 'secondary' : 'destructive'}>
                     {req.status}
                   </Badge>
                 </CardHeader>
                 <CardContent className="p-4 pt-0 space-y-4">
                   <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-muted-foreground">Type</p>
                        <p className="font-bold">{req.documentType}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Number</p>
                        <p className="font-bold">{req.documentNumber}</p>
                      </div>
                   </div>
                   
                   <div className="flex gap-2 h-24">
                      <img src={req.frontImage} className="h-full w-1/2 object-cover rounded-lg cursor-pointer" onClick={() => window.open(req.frontImage)} />
                      {req.backImage && <img src={req.backImage} className="h-full w-1/2 object-cover rounded-lg cursor-pointer" onClick={() => window.open(req.backImage)} />}
                   </div>

                   {req.status === 'pending' && (
                     <div className="flex gap-2 pt-2">
                        <Button 
                          className="flex-1 rounded-xl" 
                          onClick={() => handleVerification(req.id, req.userId, 'verified')}
                        >
                          Approve
                        </Button>
                        <Button 
                          variant="destructive" 
                          className="flex-1 rounded-xl"
                          onClick={() => handleVerification(req.id, req.userId, 'rejected')}
                        >
                          Reject
                        </Button>
                     </div>
                   )}
                 </CardContent>
               </Card>
             ))
           ) : (
             <div className="text-center py-20 text-muted-foreground">No verification requests</div>
           )}
        </TabsContent>

        <TabsContent value="users" className="pt-4 text-center py-10 text-muted-foreground">
           User management coming soon...
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Admin;
