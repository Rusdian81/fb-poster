'use client';
import { useEffect, useState } from 'react';
const j = (u, o) => fetch(u, o).then((r) => r.json());
const send = (u, b, m = 'POST') => j(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
const LBL = { scheduled: 'Terjadwal', posting: 'Memposting', posted: 'Terposting', failed: 'Gagal', manual_todo: 'Perlu posting manual', done: 'Selesai' };

export default function Home() {
  const [pages, setPages] = useState([]), [posts, setPosts] = useState([]), [msg, setMsg] = useState('');
  const [pf, setPf] = useState({ name: '', fb_page_id: '', token: '', country: 'ID' });
  const [f, setF] = useState({ message: '', link: '', when: '', gap: 15, groups: '' }), [sel, setSel] = useState([]);
  const load = async () => { const a = await j('/api/pages'), b = await j('/api/posts'); setPages(Array.isArray(a) ? a : []); setPosts(Array.isArray(b) ? b : []); };
  useEffect(() => { load(); }, []);
  const note = (r) => { setMsg(r.error || r.ok || ''); load(); };
  const toggle = (id, on) => setSel(on ? [...sel, id] : sel.filter((x) => x !== id));

  return (
    <main>
      <h1>FB Poster</h1>
      {msg && <p className="note" role="status">{msg}</p>}

      <section>
        <h2>Page Facebook</h2>
        {!pages.length && <p className="mute">Belum ada Page. Tambahkan Page dan token aksesnya di bawah.</p>}
        <ul>{pages.map((p) => (
          <li key={p.id}><label><input type="checkbox" checked={sel.includes(p.id)} onChange={(e) => toggle(p.id, e.target.checked)} /> {p.name} <small>{p.country}, ID {p.fb_page_id}</small></label></li>
        ))}</ul>
        <form onSubmit={async (e) => { e.preventDefault(); note(await send('/api/pages', pf)); setPf({ ...pf, token: '' }); }}>
          <div className="row">
            <input placeholder="Nama Page" value={pf.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} />
            <input placeholder="Page ID" value={pf.fb_page_id} onChange={(e) => setPf({ ...pf, fb_page_id: e.target.value })} />
            <select value={pf.country} onChange={(e) => setPf({ ...pf, country: e.target.value })}>
              {['ID', 'MY', 'SG', 'TH', 'VN', 'PH', 'TW', 'BR'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <input type="password" placeholder="Page access token (disimpan terenkripsi)" value={pf.token} onChange={(e) => setPf({ ...pf, token: e.target.value })} />
          <div><button>Simpan Page</button></div>
        </form>
      </section>

      <section>
        <h2>Buat posting</h2>
        <form onSubmit={async (e) => { e.preventDefault(); const r = await send('/api/posts', { ...f, when: f.when ? new Date(f.when).toISOString() : '', page_ids: sel }); if (r.ok) setF({ ...f, message: '', link: '' }); note(r); }}>
          <textarea rows={5} placeholder="Caption" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <input placeholder="Link affiliate (opsional)" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
          <div className="row">
            <label>Jadwal (kosong = sekarang)<input type="datetime-local" value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })} /></label>
            <label>Jeda antar Page (menit)<input type="number" min="1" value={f.gap} onChange={(e) => setF({ ...f, gap: +e.target.value || 1 })} /></label>
          </div>
          <textarea rows={3} placeholder="Link grup, satu per baris (jadi daftar tugas posting manual)" value={f.groups} onChange={(e) => setF({ ...f, groups: e.target.value })} />
          <div><button>Masukkan ke antrean ({sel.length} Page terpilih)</button></div>
        </form>
      </section>

      <section>
        <h2>Antrean dan riwayat</h2>
        {!posts.length && <p className="mute">Belum ada posting.</p>}
        <div className="tw"><table>
          <thead><tr><th>Tujuan</th><th>Caption</th><th>Jadwal</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>{posts.map((p) => (
            <tr key={p.id}>
              <td>{p.target_type === 'page' ? (p.fb_pages?.name || 'Page dihapus') : <small>Grup</small>}</td>
              <td>{p.message.slice(0, 70)}{p.message.length > 70 && '...'}{p.error && <div className="failed"><small>{p.error}</small></div>}</td>
              <td><small>{new Date(p.scheduled_at).toLocaleString('id-ID')}</small></td>
              <td className={'st ' + p.status}>{LBL[p.status]}</td>
              <td>
                {p.status === 'failed' && <button className="alt" onClick={async () => note(await send('/api/posts', { id: p.id, action: 'retry' }, 'PATCH'))}>Ulangi</button>}
                {p.status === 'manual_todo' && <>
                  <button className="alt" onClick={() => { navigator.clipboard.writeText(p.message + (p.link ? '\n' + p.link : '')); setMsg('Caption disalin'); }}>Salin caption</button>{' '}
                  <a className="btn alt" href={p.group_url} target="_blank" rel="noreferrer">Buka grup</a>{' '}
                  <button onClick={async () => note(await send('/api/posts', { id: p.id, action: 'done' }, 'PATCH'))}>Tandai selesai</button>
                </>}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </section>
    </main>
  );
}
