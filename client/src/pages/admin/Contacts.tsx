import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function AdminContacts() {
  const { data: contacts, isLoading } = trpc.contact.getAll.useQuery();

  return (
    <AdminLayout title="Contact Messages">
      <div className="bg-white border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : contacts && contacts.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {contacts.map((c: any) => (
              <div key={c.id} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium">{c.name}</h4>
                    <p className="text-sm text-gray-500">{c.email} {c.phone && `• ${c.phone}`}</p>
                  </div>
                  <span className="text-xs text-gray-400">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}</span>
                </div>
                {c.subject && <p className="text-sm font-medium mb-1">{c.subject}</p>}
                <p className="text-sm text-gray-600">{c.message}</p>
                {c.service && <span className="text-xs bg-primary/10 text-primary px-2 py-1 mt-2 inline-block">{c.service}</span>}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No contact messages yet.</div>
        )}
      </div>
    </AdminLayout>
  );
}
