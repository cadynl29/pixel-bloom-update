import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Loader2, Mail } from "lucide-react";

export default function AdminNewsletter() {
  const { data: subscribers, isLoading } = trpc.newsletter.getAll.useQuery();

  return (
    <AdminLayout title="Newsletter Subscribers">
      <div className="mb-6">
        <p className="text-gray-500">{subscribers?.length || 0} subscribers</p>
      </div>
      <div className="bg-white border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : subscribers && subscribers.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {subscribers.map((s: any) => (
              <div key={s.id} className="p-4 flex items-center gap-3">
                <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="font-medium">{s.email}</span>
                <span className="text-xs text-gray-400 ml-auto">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No subscribers yet.</div>
        )}
      </div>
    </AdminLayout>
  );
}
