import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function AdminSettings() {
  const { data: settings, isLoading } = trpc.cms.getAllSettings.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertSetting.useMutation({
    onSuccess: () => { utils.cms.getAllSettings.invalidate(); toast.success("Setting saved!"); },
  });

  const [editValues, setEditValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings) {
      const vals: Record<string, string> = {};
      settings.forEach((s: any) => { vals[s.key] = s.value || ''; });
      setEditValues(vals);
    }
  }, [settings]);

  const handleSave = (key: string) => {
    upsertMutation.mutate({ key, value: editValues[key] || '' });
  };

  return (
    <AdminLayout title="Settings">
      <div className="bg-white border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : settings && settings.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {settings.map((s: any) => (
              <div key={s.id} className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">{s.label || s.key}</label>
                    {s.description && <p className="text-xs text-gray-400 mb-2">{s.description}</p>}
                    <input
                      type="text"
                      value={editValues[s.key] || ''}
                      onChange={(e) => setEditValues({ ...editValues, [s.key]: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm"
                    />
                  </div>
                  <Button size="sm" className="rounded-none mt-6" onClick={() => handleSave(s.key)} disabled={upsertMutation.isPending}>
                    <Save className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No settings configured yet.</div>
        )}
      </div>
    </AdminLayout>
  );
}
