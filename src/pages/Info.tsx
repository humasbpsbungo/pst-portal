import { useEffect, useState } from "react";
import { Clock, Phone, HelpCircle, Mail, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import * as Icons from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import { getActiveInfoBlocks, InfoBlock } from "../lib/cms";

export default function Info() {
  const [blocks, setBlocks] = useState<InfoBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBlocks() {
      try {
        const data = await getActiveInfoBlocks();
        setBlocks(data);
      } catch (err) {
        console.error("Failed to load info blocks:", err);
      } finally {
        setLoading(false);
      }
    }
    loadBlocks();
  }, []);

  // Helper to get icon component from name
  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Find the single operating_hours block
  const operatingHours = blocks.find(b => b.key === 'operating_hours');
  const contact = blocks.find(b => b.key === 'contact');
  const faq = blocks.find(b => b.key === 'faq');

  return (
    <div className="px-4 pt-4">
      <SectionTitle title="Informasi" subtitle="Panduan layanan & kontak resmi" />

      <div className="mt-6 space-y-4">
        {/* Jam Layanan */}
        {operatingHours && (
          <div className="group rounded-[24px] bg-white p-5 shadow-soft border border-slate-100 transition-all hover:border-blue-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                {getIcon(operatingHours.icon || 'Clock')}
              </div>
              <div className="text-sm font-black text-slate-900 uppercase tracking-tight">{operatingHours.title}</div>
            </div>
            <div className="space-y-2 text-sm text-slate-600 font-medium">
              {/* Regular hours (Mon-Thu) */}
              {operatingHours.content?.days && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{operatingHours.content.days}:</span>
                  <span className="text-slate-900 font-bold">{operatingHours.content.hours}</span>
                </div>
              )}
              {/* Friday hours */}
              {operatingHours.content?.friday && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{operatingHours.content.friday}:</span>
                  <span className="text-slate-900 font-bold">{operatingHours.content.hour_friday}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Kontak */}
        {contact && (
          <div id="kontak" className="rounded-[24px] bg-white p-5 shadow-soft border border-slate-100 transition-all hover:border-emerald-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                {getIcon(contact.icon || 'Phone')}
              </div>
              <div className="text-sm font-black text-slate-900 uppercase tracking-tight">{contact.title}</div>
            </div>
            <div className="space-y-3">
              {contact.content.email && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="w-5 flex justify-center text-slate-400"><Mail className="w-4 h-4" /></div>
                  <span className="font-medium">{contact.content.email}</span>
                </div>
              )}
              {contact.content.phone && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="w-5 flex justify-center text-slate-400"><Phone className="w-4 h-4" /></div>
                  <span className="font-medium">{contact.content.phone}</span>
                </div>
              )}
              {contact.content.address && (
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <div className="w-5 flex justify-center mt-1 text-slate-400"><MapPin className="w-4 h-4" /></div>
                  <span className="font-medium">{contact.content.address}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FAQ / Panduan Ringkas */}
        {faq && Array.isArray(faq.content.items) && faq.content.items.length > 0 && (
          <div className="rounded-[24px] bg-slate-50 p-5 border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-white text-slate-800 flex items-center justify-center shadow-sm">
                {getIcon(faq.icon || 'HelpCircle')}
              </div>
              <div className="text-sm font-black text-slate-900 uppercase tracking-tight">{faq.title}</div>
            </div>
            <div className="space-y-3">
              {faq.content.items.map((text: string, i: number) => (
                <div key={i} className="flex items-start gap-3 text-[13px] text-slate-600 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Render any other blocks dynamically */}
        {blocks.filter(b => !['operating_hours', 'contact', 'faq'].includes(b.key)).map(block => (
          <div key={block.id} className="rounded-[24px] bg-white p-5 shadow-soft border border-slate-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center">
                {getIcon(block.icon)}
              </div>
              <div className="text-sm font-black text-slate-900 uppercase tracking-tight">{block.title}</div>
            </div>
            <div className="text-sm text-slate-600">
              {JSON.stringify(block.content)}
            </div>
          </div>
        ))}
      </div>

      <div className="h-20" />
    </div>
  );
}
