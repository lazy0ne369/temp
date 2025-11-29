import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LogOut, Home, Mail, Phone, MapPin, Briefcase, DollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "@/context/AdminContext";
import { useToast } from "@/hooks/use-toast";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { userRequests, adminLogout } = useAdmin();
  const { toast } = useToast();

  const handleLogout = () => {
    adminLogout();
    toast({
      title: "Logged Out",
      description: "Admin session ended",
    });
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-md border-b border-border z-50 py-4">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">Manage user requests</p>
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Section */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 border-border">
            <div className="text-3xl font-bold text-primary mb-2">
              {userRequests.length}
            </div>
            <p className="text-sm text-muted-foreground">Total Requests</p>
          </Card>
          <Card className="p-6 border-border">
            <div className="text-3xl font-bold text-success mb-2">
              {userRequests.length}
            </div>
            <p className="text-sm text-muted-foreground">New Requests</p>
          </Card>
          <Card className="p-6 border-border">
            <div className="text-3xl font-bold text-warning mb-2">0</div>
            <p className="text-sm text-muted-foreground">In Progress</p>
          </Card>
          <Card className="p-6 border-border">
            <div className="text-3xl font-bold text-success mb-2">0</div>
            <p className="text-sm text-muted-foreground">Completed</p>
          </Card>
        </div>

        {/* User Requests Table */}
        <Card className="border-border overflow-hidden">
          <div className="p-6 border-b border-border">
            <h2 className="text-xl font-bold text-foreground">User Requests</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Overview of all customer improvement requests
            </p>
          </div>

          {userRequests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Phone
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Property Type
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Improvement
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Budget
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {userRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="border-b border-border hover:bg-secondary/30 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-foreground font-medium">
                        {request.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {request.email}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {request.phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground flex items-center gap-2">
                        <Home className="w-4 h-4" />
                        {request.propertyType}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {request.improvementType}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        {request.budget}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {request.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No user requests yet</p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;
