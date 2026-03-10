import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Loader2, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type CMSSection = 'heroSections' | 'pageSections' | 'socialLinks' | 'faqs' | 'stats' | 'processSteps';

const sections: { key: CMSSection; label: string }[] = [
  { key: 'heroSections', label: 'Hero Sections' },
  { key: 'pageSections', label: 'Page Sections' },
  { key: 'socialLinks', label: 'Social Links' },
  { key: 'faqs', label: 'FAQs' },
  { key: 'stats', label: 'Stats' },
  { key: 'processSteps', label: 'Process Steps' },
];

export default function AdminCMS() {
  const [activeSection, setActiveSection] = useState<CMSSection>('heroSections');

  return (
    <AdminLayout title="CMS Content">
      <div className="flex flex-wrap gap-2 mb-6">
        {sections.map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            className={`px-4 py-2 text-sm font-medium border transition-colors ${activeSection === s.key ? 'bg-primary text-white border-primary' : 'border-gray-200 hover:border-primary/50'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {activeSection === 'heroSections' && <HeroSectionsManager />}
      {activeSection === 'pageSections' && <PageSectionsManager />}
      {activeSection === 'socialLinks' && <SocialLinksManager />}
      {activeSection === 'faqs' && <FAQsManager />}
      {activeSection === 'stats' && <StatsManager />}
      {activeSection === 'processSteps' && <ProcessStepsManager />}
    </AdminLayout>
  );
}

function HeroSectionsManager() {
  const utils = trpc.useUtils();
  const { data: items, isLoading } = trpc.cms.getAllHeroes.useQuery();
  const upsertMutation = trpc.cms.upsertHero.useMutation({
    onSuccess: () => { utils.cms.getAllHeroes.invalidate(); toast.success("Updated!"); setEditing(null); },
  });
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="bg-white border border-gray-200">
      {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : items && items.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {items.map((item: any) => (
            <div key={item.id} className="p-4">
              {editing?.id === item.id ? (
                <div className="space-y-3">
                  <input type="text" value={editing.heading || ''} onChange={(e) => setEditing({...editing, heading: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Heading" />
                  <input type="text" value={editing.subheading || ''} onChange={(e) => setEditing({...editing, subheading: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Subheading" />
                  <textarea value={editing.description || ''} onChange={(e) => setEditing({...editing, description: e.target.value})} rows={2} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Description" />
                  <input type="text" value={editing.ctaText || ''} onChange={(e) => setEditing({...editing, ctaText: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="CTA Text" />
                  <input type="text" value={editing.ctaLink || ''} onChange={(e) => setEditing({...editing, ctaLink: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="CTA Link" />
                  <input type="text" value={editing.backgroundValue || ''} onChange={(e) => setEditing({...editing, backgroundValue: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Background Image URL" />
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-none" onClick={() => upsertMutation.mutate({ pageSlug: editing.pageSlug, heading: editing.heading || '', subheading: editing.subheading, description: editing.description, ctaText: editing.ctaText, ctaLink: editing.ctaLink, backgroundType: editing.backgroundType, backgroundValue: editing.backgroundValue, mediaUrl: editing.mediaUrl, isActive: editing.isActive })}><Save className="w-3 h-3 mr-1" /> Save</Button>
                    <Button size="sm" variant="outline" className="rounded-none" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-primary font-medium mb-1">{item.pageSlug}</p>
                    <h4 className="font-medium">{item.heading}</h4>
                    <p className="text-sm text-gray-500">{item.subheading}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setEditing({...item})}><Pencil className="w-3 h-3" /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : <div className="p-8 text-center text-gray-500">No hero sections yet.</div>}
    </div>
  );
}

function PageSectionsManager() {
  const { data: items, isLoading } = trpc.cms.getAllPageSections.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertPageSection.useMutation({
    onSuccess: () => { utils.cms.getAllPageSections.invalidate(); toast.success("Updated!"); setEditing(null); },
  });
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="bg-white border border-gray-200">
      {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : items && items.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {items.map((item: any) => (
            <div key={item.id} className="p-4">
              {editing?.id === item.id ? (
                <div className="space-y-3">
                  <input type="text" value={editing.title || ''} onChange={(e) => setEditing({...editing, title: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Title" />
                  <textarea value={editing.content || ''} onChange={(e) => setEditing({...editing, content: e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Content" />
                  <textarea value={editing.description || ''} onChange={(e) => setEditing({...editing, description: e.target.value})} rows={2} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Description" />
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-none" onClick={() => upsertMutation.mutate({ id: editing.id, pageSlug: editing.pageSlug, sectionKey: editing.sectionKey, sectionType: editing.sectionType || 'content', title: editing.title, subtitle: editing.subtitle, description: editing.description, content: editing.content, isActive: editing.isActive })}><Save className="w-3 h-3 mr-1" /> Save</Button>
                    <Button size="sm" variant="outline" className="rounded-none" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-primary font-medium mb-1">{item.pageSlug} / {item.sectionKey}</p>
                    <h4 className="font-medium">{item.title}</h4>
                    <p className="text-sm text-gray-500 truncate max-w-lg">{item.content || item.description}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setEditing({...item})}><Pencil className="w-3 h-3" /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : <div className="p-8 text-center text-gray-500">No page sections yet.</div>}
    </div>
  );
}

function SocialLinksManager() {
  const { data: items, isLoading } = trpc.cms.getAllSocialLinks.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertSocialLink.useMutation({
    onSuccess: () => { utils.cms.getAllSocialLinks.invalidate(); toast.success("Updated!"); setEditing(null); },
  });
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="bg-white border border-gray-200">
      {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : items && items.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {items.map((item: any) => (
            <div key={item.id} className="p-4">
              {editing?.id === item.id ? (
                <div className="space-y-3">
                  <input type="text" value={editing.platform || ''} onChange={(e) => setEditing({...editing, platform: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Platform" />
                  <input type="text" value={editing.url || ''} onChange={(e) => setEditing({...editing, url: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="URL" />
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-none" onClick={() => upsertMutation.mutate({ id: editing.id, platform: editing.platform, url: editing.url, iconName: editing.iconName, sortOrder: editing.sortOrder, isActive: editing.isActive })}><Save className="w-3 h-3 mr-1" /> Save</Button>
                    <Button size="sm" variant="outline" className="rounded-none" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{item.platform}</h4>
                    <p className="text-sm text-gray-500">{item.url}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setEditing({...item})}><Pencil className="w-3 h-3" /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : <div className="p-8 text-center text-gray-500">No social links yet.</div>}
    </div>
  );
}

function FAQsManager() {
  const { data: items, isLoading } = trpc.cms.getFaqs.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertFaq.useMutation({
    onSuccess: () => { utils.cms.getFaqs.invalidate(); toast.success("Saved!"); setEditing(null); setShowNew(false); },
  });
  const [editing, setEditing] = useState<any>(null);
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ question: '', answer: '', category: '' });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowNew(!showNew)} className="rounded-none"><Plus className="w-4 h-4 mr-2" /> Add FAQ</Button>
      </div>
      {showNew && (
        <div className="bg-white border border-gray-200 p-4 space-y-3">
          <input type="text" value={newForm.question} onChange={(e) => setNewForm({...newForm, question: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Question" />
          <textarea value={newForm.answer} onChange={(e) => setNewForm({...newForm, answer: e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Answer" />
          <input type="text" value={newForm.category} onChange={(e) => setNewForm({...newForm, category: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Category" />
          <div className="flex gap-2">
            <Button size="sm" className="rounded-none" onClick={() => { upsertMutation.mutate(newForm); setNewForm({ question: '', answer: '', category: '' }); }}>Create</Button>
            <Button size="sm" variant="outline" className="rounded-none" onClick={() => setShowNew(false)}>Cancel</Button>
          </div>
        </div>
      )}
      <div className="bg-white border border-gray-200">
        {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : items && items.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {items.map((item: any) => (
              <div key={item.id} className="p-4">
                {editing?.id === item.id ? (
                  <div className="space-y-3">
                    <input type="text" value={editing.question || ''} onChange={(e) => setEditing({...editing, question: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Question" />
                    <textarea value={editing.answer || ''} onChange={(e) => setEditing({...editing, answer: e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Answer" />
                    <div className="flex gap-2">
                      <Button size="sm" className="rounded-none" onClick={() => upsertMutation.mutate({ id: editing.id, question: editing.question, answer: editing.answer, category: editing.category })}><Save className="w-3 h-3 mr-1" /> Save</Button>
                      <Button size="sm" variant="outline" className="rounded-none" onClick={() => setEditing(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{item.question}</h4>
                      <p className="text-sm text-gray-500 truncate max-w-lg">{item.answer}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setEditing({...item})}><Pencil className="w-3 h-3" /></Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : <div className="p-8 text-center text-gray-500">No FAQs yet.</div>}
      </div>
    </div>
  );
}

function StatsManager() {
  const { data: items, isLoading } = trpc.cms.getStats.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertStat.useMutation({
    onSuccess: () => { utils.cms.getStats.invalidate(); toast.success("Updated!"); setEditing(null); },
  });
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="bg-white border border-gray-200">
      {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : items && items.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {items.map((item: any) => (
            <div key={item.id} className="p-4">
              {editing?.id === item.id ? (
                <div className="space-y-3">
                  <input type="text" value={editing.label || ''} onChange={(e) => setEditing({...editing, label: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Label" />
                  <input type="text" value={editing.value || ''} onChange={(e) => setEditing({...editing, value: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Value" />
                  <input type="text" value={editing.iconName || ''} onChange={(e) => setEditing({...editing, iconName: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Icon Name" />
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-none" onClick={() => upsertMutation.mutate({ id: editing.id, label: editing.label, value: editing.value, iconName: editing.iconName, sortOrder: editing.sortOrder })}><Save className="w-3 h-3 mr-1" /> Save</Button>
                    <Button size="sm" variant="outline" className="rounded-none" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{item.value}</h4>
                    <p className="text-sm text-gray-500">{item.label}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setEditing({...item})}><Pencil className="w-3 h-3" /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : <div className="p-8 text-center text-gray-500">No stats yet.</div>}
    </div>
  );
}

function ProcessStepsManager() {
  const { data: items, isLoading } = trpc.cms.getAllProcessSteps.useQuery();
  const utils = trpc.useUtils();
  const upsertMutation = trpc.cms.upsertProcessStep.useMutation({
    onSuccess: () => { utils.cms.getAllProcessSteps.invalidate(); toast.success("Updated!"); setEditing(null); },
  });
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="bg-white border border-gray-200">
      {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : items && items.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {items.map((item: any) => (
            <div key={item.id} className="p-4">
              {editing?.id === item.id ? (
                <div className="space-y-3">
                  <input type="text" value={editing.title || ''} onChange={(e) => setEditing({...editing, title: e.target.value})} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Title" />
                  <textarea value={editing.description || ''} onChange={(e) => setEditing({...editing, description: e.target.value})} rows={2} className="w-full px-3 py-2 border border-gray-200 focus:border-primary focus:outline-none text-sm" placeholder="Description" />
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-none" onClick={() => upsertMutation.mutate({ id: editing.id, pageSlug: editing.pageSlug, title: editing.title, description: editing.description, iconName: editing.iconName, sortOrder: editing.sortOrder, isActive: editing.isActive })}><Save className="w-3 h-3 mr-1" /> Save</Button>
                    <Button size="sm" variant="outline" className="rounded-none" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-primary font-medium mb-1">{item.pageSlug} • Step {item.sortOrder || ''}</p>
                    <h4 className="font-medium">{item.title}</h4>
                    <p className="text-sm text-gray-500">{item.description}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setEditing({...item})}><Pencil className="w-3 h-3" /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : <div className="p-8 text-center text-gray-500">No process steps yet.</div>}
    </div>
  );
}
