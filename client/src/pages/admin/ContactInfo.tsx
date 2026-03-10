import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Phone, Mail, MapPin, Globe, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const CONTACT_FIELDS = [
  { key: "contact_email", label: "Email Address", icon: Mail, placeholder: "info@pixelbloom.com", type: "email" },
  { key: "contact_phone", label: "Phone Number", icon: Phone, placeholder: "+233 XX XXX XXXX", type: "tel" },
  { key: "contact_phone_2", label: "Phone Number 2 (optional)", icon: Phone, placeholder: "+233 XX XXX XXXX", type: "tel" },
  { key: "contact_address", label: "Office Address", icon: MapPin, placeholder: "123 Main Street, Accra, Ghana", type: "text" },
  { key: "contact_city", label: "City", icon: MapPin, placeholder: "Accra", type: "text" },
  { key: "contact_country", label: "Country", icon: Globe, placeholder: "Ghana", type: "text" },
  { key: "contact_hours", label: "Business Hours", icon: Clock, placeholder: "Mon-Fri: 9am - 6pm", type: "text" },
  { key: "contact_whatsapp", label: "WhatsApp Number", icon: Phone, placeholder: "+233XXXXXXXXX", type: "tel" },
  { key: "contact_instagram", label: "Instagram", icon: Globe, placeholder: "https://instagram.com/pixelbloom", type: "url" },
  { key: "contact_twitter", label: "Twitter / X", icon: Globe, placeholder: "https://twitter.com/pixelbloom", type: "url" },
  { key: "contact_facebook", label: "Facebook", icon: Globe, placeholder: "https://facebook.com/pixelbloom", type: "url" },
  { key: "contact_linkedin", label: "LinkedIn", icon: Globe, placeholder: "https://linkedin.com/company/pixelbloom", type: "url" },
  { key: "contact_tiktok", label: "TikTok", icon: Globe, placeholder: "https://tiktok.com/@pixelbloom", type: "url" },
  { key: "contact_youtube", label: "YouTube", icon: Globe, placeholder: "https://youtube.com/@pixelbloom", type: "url" },
];

export default function AdminContactInfo() {
  const { data: settings, isLoading } = trpc.cms.getAllSettings.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertSetting.useMutation({
    onSuccess: () => { utils.cms.getAllSettings.invalidate(); toast.success("Saved!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });

  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      const vals: Record<string, string> = {};
      settings.forEach((s: any) => { vals[s.settingKey || s.key] = s.settingValue || s.value || ''; });
      setValues(vals);
    }
  }, [settings]);

  const handleSave = async (key: string) => {
    setSaving(key);
    await upsertMutation.mutateAsync({ key, value: values[key] || '' });
    setSaving(null);
  };

  const handleSaveAll = async () => {
    setSaving("all");
    for (const field of CONTACT_FIELDS) {
      if (values[field.key]) {
        await upsertMutation.mutateAsync({ key: field.key, value: values[field.key] });
      }
    }
    setSaving(null);
    toast.success("All contact info saved!");
  };

  return (
    <AdminLayout title="Contact Information">
      <p className="text-gray-500 text-sm mb-6">
        Edit your company contact details. These are displayed on the Contact page and footer.
      </p>

      <div className="bg-white border border-gray-200 divide-y divide-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : (
          <>
            {/* Contact Details */}
            <div className="p-4 bg-gray-50">
              <h3 className="font-semibold text-sm text-gray-700">Contact Details</h3>
            </div>
            {CONTACT_FIELDS.slice(0, 8).map((field) => (
              <div key={field.key} className="p-4 flex items-center gap-4">
                <field.icon className="w-4 h-4 text-gray-400 shrink-0" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  <input
                    type={field.type}
                    value={values[field.key] || ''}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm"
                    placeholder={field.placeholder}
                  />
                </div>
                <Button size="sm" className="rounded-none mt-5" onClick={() => handleSave(field.key)}
                  disabled={saving === field.key || saving === "all"}>
                  {saving === field.key ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                </Button>
              </div>
            ))}

            {/* Social Media */}
            <div className="p-4 bg-gray-50">
              <h3 className="font-semibold text-sm text-gray-700">Social Media Links</h3>
            </div>
            {CONTACT_FIELDS.slice(8).map((field) => (
              <div key={field.key} className="p-4 flex items-center gap-4">
                <field.icon className="w-4 h-4 text-gray-400 shrink-0" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  <input
                    type={field.type}
                    value={values[field.key] || ''}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm"
                    placeholder={field.placeholder}
                  />
                </div>
                <Button size="sm" className="rounded-none mt-5" onClick={() => handleSave(field.key)}
                  disabled={saving === field.key || saving === "all"}>
                  {saving === field.key ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                </Button>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <Button className="rounded-none" onClick={handleSaveAll} disabled={saving === "all"}>
          {saving === "all" ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save All Contact Info
        </Button>
      </div>
    </AdminLayout>
  );
}
