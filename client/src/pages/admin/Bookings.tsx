import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function AdminBookings() {
  const { data: bookings, isLoading } = trpc.bookings.getAllBookings.useQuery();

  return (
    <AdminLayout title="Bookings">
      <div className="bg-white border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : bookings && bookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left p-3 font-medium">Customer</th>
                  <th className="text-left p-3 font-medium">Service</th>
                  <th className="text-left p-3 font-medium">Date</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bookings.map((b: any) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="p-3">
                      <p className="font-medium">{b.customerName}</p>
                      <p className="text-gray-500 text-xs">{b.customerEmail}</p>
                    </td>
                    <td className="p-3">{b.packageName}</td>
                    <td className="p-3">{b.appointmentDate} {b.appointmentTime}</td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-1 rounded ${
                        b.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        b.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{b.status || 'pending'}</span>
                    </td>
                    <td className="p-3">GH₵ {(b.priceGHS || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No bookings yet.</div>
        )}
      </div>
    </AdminLayout>
  );
}
