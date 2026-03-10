import { useEffect } from 'react';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Briefcase, Users, FileText, MessageSquare,
  DollarSign, Music, TrendingUp, Eye
} from 'lucide-react';
import AdminLayout from './AdminLayout';

export default function AdminDashboard() {
  const { data: portfolio } = trpc.portfolio.getAll.useQuery();
  const { data: team } = trpc.team.getAll.useQuery();
  const { data: blog } = trpc.blog.getAll.useQuery();
  const { data: testimonials } = trpc.testimonials.getAll.useQuery();
  const { data: productionServices } = trpc.productionServices.getAll.useQuery();
  const { data: audioTracks } = trpc.audioTracks.getAll.useQuery();

  const homepageCount = portfolio?.filter((p: any) => p.showOnHomepage).length || 0;

  const stats = [
    { title: 'Portfolio Items', count: portfolio?.length || 0, icon: Briefcase, link: '/admin/portfolio', color: 'text-blue-600 bg-blue-50' },
    { title: 'On Homepage', count: homepageCount, icon: Eye, link: '/admin/portfolio', color: 'text-primary bg-primary/10' },
    { title: 'Team Members', count: team?.length || 0, icon: Users, link: '/admin/team', color: 'text-green-600 bg-green-50' },
    { title: 'Blog Posts', count: blog?.length || 0, icon: FileText, link: '/admin/blog', color: 'text-purple-600 bg-purple-50' },
    { title: 'Testimonials', count: testimonials?.length || 0, icon: MessageSquare, link: '/admin/testimonials', color: 'text-orange-600 bg-orange-50' },
    { title: 'Services', count: productionServices?.length || 0, icon: DollarSign, link: '/admin/production-services', color: 'text-pink-600 bg-pink-50' },
    { title: 'Audio Tracks', count: audioTracks?.length || 0, icon: Music, link: '/admin/audio', color: 'text-indigo-600 bg-indigo-50' },
  ];

  return (
    <AdminLayout title="Dashboard">
      <p className="text-gray-500 mb-6">Manage your website content and settings</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.link}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.title}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{stat.count}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-gray-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            {portfolio && portfolio.length > 0 ? (
              <div className="space-y-3">
                {portfolio.slice(0, 5).map((item: any) => (
                  <div key={item.id} className="flex items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt="" className="w-10 h-8 object-cover rounded bg-gray-100" />
                    ) : (
                      <div className="w-10 h-8 bg-gray-100 rounded" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.title}</p>
                      <p className="text-xs text-gray-500">{item.category}</p>
                    </div>
                    {item.showOnHomepage && (
                      <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded">Homepage</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No portfolio items yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Team</CardTitle>
          </CardHeader>
          <CardContent>
            {team && team.length > 0 ? (
              <div className="space-y-3">
                {team.map((member: any) => (
                  <div key={member.id} className="flex items-center gap-3">
                    {(member.image || member.photo) ? (
                      <img src={member.image || member.photo} alt="" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                        {member.name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No team members yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
