import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";
import { Button, FieldLabel, Input, Select, Textarea } from "../components/Field";
import { rpcCreateTicket } from "../lib/api";
import type { ServiceType } from "../types";

type SuccessData = { ticket_no: string; public_token: string };

function SuccessCard({ data, onTrack }: { data: SuccessData; onTrack: () => void }) {
  return (
    <div className="mx-4 mt-4 rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
      <div className="text-sm font-bold text-slate-900">Berhasil!</div>
      <div className="mt-2 text-sm text-slate-600">Simpan nomor & token berikut untuk melacak status.</div>
      <div className="mt-3 rounded-xl bg-slate-50 p-3 border border-slate-200">
        <div className="text-xs text-slate-500">Nomor Tiket</div>
        <div className="text-base font-extrabold text-slate-900">{data.ticket_no}</div>
        <div className="mt-2 text-xs text-slate-500">Token</div>
        <div className="break-all font-mono text-sm">{data.public_token}</div>
      </div>
      <div className="mt-4">
        <Button onClick={onTrack}>Lacak Tiket</Button>
      </div>
    </div>
  );
}

export default function FormRouter() {
  const { serviceType } = useParams();
  const nav = useNavigate();
  const st = (serviceType ?? "") as ServiceType;

  const [success, setSuccess] = useState<SuccessData | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [requesterName, setRequesterName] = useState("");
  const [requesterContact, setRequesterContact] = useState("");
  const [requesterInstitution, setRequesterInstitution] = useState("");

  async function createBaseTicket(params: { service: ServiceType; subject: string; description: string }) {
    const rows = await rpcCreateTicket({
      p_service: params.service,
      p_channel: "pwa",
      p_subject: params.subject,
      p_description: params.description,
      p_requester_name: requesterName.trim(),
      p_requester_contact: requesterContact.trim() || null,
      p_requester_institution: requesterInstitution.trim() || null
    });
    const row = rows?.[0];
    if (!row) throw new Error("RPC tidak mengembalikan hasil.");
    return row;
  }

  async function handleSubmit(e: React.FormEvent, doSubmit: () => Promise<{ ticket_no: string; public_token: string }>) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const res = await doSubmit();
      setSuccess(res);
    } catch (e: any) {
      setErr(e?.message ?? "Gagal mengirim permohonan.");
    } finally {
      setLoading(false);
    }
  }

  if (!st) {
    return (
      <div className="px-4 pt-4">
        <SectionTitle title="Form" subtitle="Service type tidak ditemukan." />
      </div>
    );
  }

  if (success) {
    return (
      <div>
        <div className="px-4 pt-4">
          <SectionTitle title="Pengajuan Layanan" subtitle={st} />
        </div>
        <SuccessCard
          data={success}
          onTrack={() => nav("/lacak")}
        />
      </div>
    );
  }

  const IdentityFields = (
    <>
      <div>
        <FieldLabel>Nama *</FieldLabel>
        <Input value={requesterName} onChange={(e) => setRequesterName(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Kontak (WA/Email) *</FieldLabel>
        <Input value={requesterContact} onChange={(e) => setRequesterContact(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Instansi/Asal (opsional)</FieldLabel>
        <Input value={requesterInstitution} onChange={(e) => setRequesterInstitution(e.target.value)} />
      </div>
    </>
  );

  // Minimal: implement 2 utama + 1 pengaduan; lainnya bisa ditambah belakangan
  if (st === "pst_consultation") {
    const [topic, setTopic] = useState("");
    const [desc, setDesc] = useState("");
    const [follow, setFollow] = useState("whatsapp");

    return (
      <div>
        <div className="px-4 pt-4">
          <SectionTitle title="Konsultasi Statistik" subtitle="WA / Zoom / Offline" />
        </div>

        <form className="mx-4 mt-4 space-y-4 rounded-2xl bg-white p-4 shadow-soft border border-slate-100"
          onSubmit={(e) =>
            handleSubmit(e, async () => {
              if (!requesterName.trim()) throw new Error("Nama wajib diisi.");
              if (!requesterContact.trim()) throw new Error("Kontak wajib diisi.");
              if (!topic.trim()) throw new Error("Topik wajib diisi.");

              const subject = `Konsultasi Statistik - ${topic.trim()}`;
              const description = `${desc.trim()}\n\nPreferensi tindak lanjut: ${follow}`.trim();

              const row = await createBaseTicket({ service: st, subject, description });
              return { ticket_no: row.ticket_no, public_token: row.public_token };
            })
          }>
          {IdentityFields}

          <div>
            <FieldLabel>Topik *</FieldLabel>
            <Input value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Uraian (opsional)</FieldLabel>
            <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} />
          </div>
          <div>
            <FieldLabel>Preferensi tindak lanjut</FieldLabel>
            <Select value={follow} onChange={(e) => setFollow(e.target.value)}>
              <option value="whatsapp">WhatsApp</option>
              <option value="zoom">Zoom</option>
              <option value="offline">Offline</option>
            </Select>
          </div>

          {err && <div className="text-sm text-red-600">{err}</div>}
          <Button type="submit" disabled={loading}>{loading ? "Mengirim…" : "Kirim"}</Button>
        </form>
      </div>
    );
  }

  if (st === "pst_data_request") {
    const [title, setTitle] = useState("");
    const [purpose, setPurpose] = useState("");
    const [dataNeeded, setDataNeeded] = useState("");

    return (
      <div>
        <div className="px-4 pt-4">
          <SectionTitle title="Permintaan Data Statistik" subtitle="Isi data yang dibutuhkan sejelas mungkin" />
        </div>

        <form className="mx-4 mt-4 space-y-4 rounded-2xl bg-white p-4 shadow-soft border border-slate-100"
          onSubmit={(e) =>
            handleSubmit(e, async () => {
              if (!requesterName.trim()) throw new Error("Nama wajib diisi.");
              if (!requesterContact.trim()) throw new Error("Kontak wajib diisi.");
              if (!title.trim()) throw new Error("Judul wajib diisi.");
              if (!purpose.trim()) throw new Error("Tujuan wajib diisi.");
              if (!dataNeeded.trim()) throw new Error("Rincian data wajib diisi.");

              const subject = `Permintaan Data - ${title.trim()}`;
              const description = `Tujuan: ${purpose.trim()}\n\nData dibutuhkan:\n${dataNeeded.trim()}`;

              const row = await createBaseTicket({ service: st, subject, description });
              return { ticket_no: row.ticket_no, public_token: row.public_token };
            })
          }>
          {IdentityFields}

          <div>
            <FieldLabel>Judul *</FieldLabel>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Tujuan *</FieldLabel>
            <Textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} rows={3} />
          </div>
          <div>
            <FieldLabel>Rincian data *</FieldLabel>
            <Textarea value={dataNeeded} onChange={(e) => setDataNeeded(e.target.value)} rows={4} />
          </div>

          {err && <div className="text-sm text-red-600">{err}</div>}
          <Button type="submit" disabled={loading}>{loading ? "Mengirim…" : "Kirim Permintaan"}</Button>
        </form>
      </div>
    );
  }

  if (st === "complaint_pst") {
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");

    return (
      <div>
        <div className="px-4 pt-4">
          <SectionTitle title="Saran & Pengaduan PST" subtitle="Sampaikan pengaduan Anda" />
        </div>

        <form className="mx-4 mt-4 space-y-4 rounded-2xl bg-white p-4 shadow-soft border border-slate-100"
          onSubmit={(e) =>
            handleSubmit(e, async () => {
              if (!requesterName.trim()) throw new Error("Nama wajib diisi.");
              if (!requesterContact.trim()) throw new Error("Kontak wajib diisi.");
              if (!title.trim()) throw new Error("Judul wajib diisi.");
              if (!desc.trim()) throw new Error("Uraian wajib diisi.");

              const subject = `Pengaduan PST - ${title.trim()}`;
              const description = desc.trim();

              const row = await createBaseTicket({ service: st, subject, description });
              return { ticket_no: row.ticket_no, public_token: row.public_token };
            })
          }>
          {IdentityFields}

          <div>
            <FieldLabel>Judul *</FieldLabel>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Uraian *</FieldLabel>
            <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} />
          </div>

          {err && <div className="text-sm text-red-600">{err}</div>}
          <Button type="submit" disabled={loading}>{loading ? "Mengirim…" : "Kirim Pengaduan"}</Button>
        </form>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4">
      <SectionTitle title="Form" subtitle={`Belum tersedia: ${st}`} />
      <div className="mt-4 rounded-2xl bg-white p-4 shadow-soft border border-slate-100 text-sm text-slate-600">
        Tambahkan handler di <code>src/pages/FormRouter.tsx</code>.
      </div>
    </div>
  );
}
