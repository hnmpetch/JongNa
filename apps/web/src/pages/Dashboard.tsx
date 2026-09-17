import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from "react";
import type { DashboardStats, Room, RoomInput, RoomStatus, RoomType, RoomTypeInput, RoomUpdate } from "@jongna/shared";
import { apiError, roomApi, roomImageUrl } from "../lib/api";
import { authClient } from "../lib/auth";

const emptyStats: DashboardStats = { total: 0, available: 0, unavailable: 0, cleaning: 0 };
const statusLabels: Record<Exclude<RoomStatus, "DELETED">, string> = {
  AVILIBLE: "ว่าง",
  UNAVILIBLE: "ไม่ว่าง",
  CLEANING: "กำลังทำความสะอาด",
};

function RoomEditor({ room, roomTypes, onClose, onSaved }: {
  room: Room | null;
  roomTypes: RoomType[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [number, setNumber] = useState(room?.number ?? "");
  const [roomTypeId, setRoomTypeId] = useState(String(room?.roomTypeId ?? roomTypes[0]?.id ?? ""));
  const [price, setPrice] = useState(String(room?.price ?? ""));
  const [status, setStatus] = useState<Exclude<RoomStatus, "DELETED">>(room?.status === "DELETED" ? "UNAVILIBLE" : room?.status ?? "UNAVILIBLE");
  const [image, setImage] = useState<string | null>(room?.image ?? null);
  const [imagePreview, setImagePreview] = useState<string | null>(roomImageUrl(room?.image));
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    const previousPreview = imagePreview;
    setImagePreview(URL.createObjectURL(file));
    setUploadingImage(true);
    try {
      const uploaded = await roomApi.uploadImage(file);
      setImage(uploaded.image);
    } catch (requestError) {
      setError(apiError(requestError));
      setImagePreview(previousPreview);
    } finally {
      setUploadingImage(false);
    }
  }

  function removeImage() {
    setImage(null);
    setImagePreview(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (room) {
        const payload: RoomUpdate = { number, roomTypeId: Number(roomTypeId), price: Number(price), status, image };
        await roomApi.update(room.id, payload);
      } else {
        const payload: RoomInput = { number, roomTypeId: Number(roomTypeId), price: Number(price), status, ...(image ? { image } : {}) };
        await roomApi.create(payload);
      }
      await onSaved();
      onClose();
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  return <aside className="side-panel" aria-label={room ? "แก้ไขห้องพัก" : "เพิ่มห้องพัก"}>
    <div className="panel-heading"><div><p className="eyebrow">จัดการห้องพัก</p><h2>{room ? "แก้ไขห้องพัก" : "เพิ่มห้องพัก"}</h2></div><button className="icon-button" onClick={onClose} aria-label="ปิด">×</button></div>
    {!roomTypes.length && <p className="form-error">กรุณาสร้างประเภทห้องพักก่อนเพิ่มห้อง</p>}
    <form className="room-form" onSubmit={submit}>
      <label>หมายเลขห้อง<input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="เช่น 101" required /></label>
      <label>ประเภทห้อง<select value={roomTypeId} onChange={(e) => setRoomTypeId(e.target.value)} required disabled={!roomTypes.length}>
        {roomTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
      </select></label>
      <label>ราคาต่อคืน<input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required /></label>
      <label>สถานะ<select value={status} onChange={(e) => setStatus(e.target.value as Exclude<RoomStatus, "DELETED">)}>
        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>รูปภาพห้องพัก <span className="ไม่บังคับ-label">optional</span>
        {imagePreview && <img className="room-image-preview" src={imagePreview} alt="ตัวอย่างรูปห้องพัก" />}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => void handleImageChange(e)} disabled={uploadingImage} />
        {uploadingImage && <span className="image-upload-status">กำลังอัปโหลดรูปภาพ…</span>}
        {imagePreview && !uploadingImage && <button type="button" className="text-button" onClick={removeImage}>ลบรูปภาพ</button>}
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="secondary-button" onClick={onClose}>ยกเลิก</button><button className="primary-button" disabled={saving || uploadingImage || !roomTypes.length}>{saving ? "กำลังบันทึก…" : "บันทึกห้องพัก"}</button></div>
    </form>
  </aside>;
}

function RoomTypeEditor({ onClose, onSaved }: { onClose: () => void; onSaved: () => Promise<void> }) {
  const [name, setName] = useState("");
  const [description, setรายละเอียด] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload: RoomTypeInput = { name, ...(description.trim() ? { description: description.trim() } : {}) };
      await roomApi.createType(payload);
      await onSaved();
      onClose();
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  return <aside className="side-panel" aria-label="เพิ่มประเภทห้อง">
    <div className="panel-heading"><div><p className="eyebrow">ตั้งค่าห้องพัก</p><h2>เพิ่มประเภทห้อง</h2></div><button className="icon-button" onClick={onClose} aria-label="ปิด">×</button></div>
    <form className="room-form" onSubmit={submit}>
      <label>ประเภทห้อง name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="เช่น ดีลักซ์คิง" maxLength={100} required autoFocus /></label>
      <label>รายละเอียด <span className="ไม่บังคับ-label">optional</span><textarea value={description} onChange={(event) => setรายละเอียด(event.target.value)} placeholder="รายละเอียดสั้น ๆ ของประเภทห้องนี้" maxLength={3000} rows={5} /></label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="secondary-button" onClick={onClose}>ยกเลิก</button><button className="primary-button" disabled={saving}>{saving ? "กำลังสร้าง…" : "สร้างประเภทห้อง"}</button></div>
    </form>
  </aside>;
}

export default function Dashboard() {
  const { data: session } = authClient.useSession();
  const canManage = Boolean(session);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [editorRoom, setEditorRoom] = useState<Room | null | undefined>(undefined);
  const [isRoomTypeEditorOpen, setRoomTypeEditorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [page, dashboardStats, types] = await Promise.all([roomApi.list(), roomApi.stats(), roomApi.types()]);
      setRooms(page.items);
      setStats(dashboardStats);
      setRoomTypes(types);
      setSelectedRoom((current) => current ? page.items.find((room) => room.id === current.id) ?? null : null);
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadDashboard(); }, [loadDashboard]);

  async function openDetails(id: string) {
    try { setSelectedRoom(await roomApi.get(id)); }
    catch (requestError) { setError(apiError(requestError)); }
  }

  async function removeSelected() {
    if (!selectedRoom || !window.confirm("ต้องการลบห้อง " + selectedRoom.number + " ใช่หรือไม่?")) return;
    try {
      await roomApi.remove(selectedRoom.id);
      setSelectedRoom(null);
      await loadDashboard();
    } catch (requestError) { setError(apiError(requestError)); }
  }

  const cards = [
    ["ห้องทั้งหมด", stats.total, "total"], ["ห้องว่าง", stats.available, "available"],
    ["ห้องไม่ว่าง", stats.unavailable, "occupied"], ["กำลังทำความสะอาด", stats.cleaning, "cleaning"],
  ];

  return (
    <div className="dashboard">
      <section className="dashboard-heading">
        <div>
          <p className="eyebrow">การจัดการโรงแรม</p>
          <h1>ภาพรวมห้องพัก</h1>
          <p>จัดการสถานะห้องพักให้พร้อมสำหรับผู้เข้าพักทุกคน</p>
        </div>

        {canManage ? (
          <div className="dashboard-actions">
            <button
              className="secondary-button"
              onClick={() => setRoomTypeEditorOpen(true)}
            >
              + เพิ่มประเภทห้อง
            </button>
            <button
              className="primary-button"
              onClick={() => setEditorRoom(null)}
            >
              + เพิ่มห้องพัก
            </button>
          </div>
        ) : (
          <p className="view-only-note">
            ดูข้อมูลห้องพักได้เท่านั้น <a href="/login">เข้าสู่ระบบ</a> เพื่อจัดการห้องพัก
          </p>
        )}
      </section>

      <section className="stat-grid">
        {cards.map(([label, value, variant]) => (
          <article className={`stat-card ${variant}`} key={String(label)}>
            <p>{label}</p>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section className="table-card">
        <div className="section-heading">
          <div>
            <h2>รายการห้องพัก</h2>
            <p>{loading ? "กำลังโหลดห้องพัก…" : "แสดง " + rooms.length + " ห้อง"}</p>
          </div>
          <button className="text-button" onClick={() => void loadDashboard()}>
            รีเฟรช
          </button>
        </div>

        {error && <p className="form-error table-error">{error}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ลำดับ</th>
                <th>ประเภทห้อง</th>
                <th>หมายเลขห้อง</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {!loading && rooms.map((room, index) => (
                <tr
                  key={room.id}
                  tabIndex={0}
                  onClick={() => void openDetails(room.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void openDetails(room.id);
                  }}
                >
                  <td>{index + 1}</td>
                  <td>{room.roomType.name}</td>
                  <td>{room.number}</td>
                  <td>
                    <span className={`status ${room.status.toLowerCase()}`}>
                      {statusLabels[room.status as Exclude<RoomStatus, "DELETED">]}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && !rooms.length && (
                <tr>
                  <td colSpan={4} className="empty-state">
                    ยังไม่มีห้องพัก เพิ่มห้องพักแรกเพื่อเริ่มต้นใช้งาน
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedRoom && (
        <aside className="detail-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">รายละเอียดห้องพัก</p>
              <h2>ห้อง {selectedRoom.number}</h2>
            </div>
            <button
              className="icon-button"
              onClick={() => setSelectedRoom(null)}
              aria-label="ปิด"
            >
              ×
            </button>
          </div>

          <dl>
            <div>
              <dt>ประเภทห้อง</dt>
              <dd>{selectedRoom.roomType.name}</dd>
            </div>
            <div>
              <dt>ราคาต่อคืน</dt>
              <dd>฿{selectedRoom.price.toLocaleString()}</dd>
            </div>
            <div>
              <dt>สถานะ</dt>
              <dd>{statusLabels[selectedRoom.status as Exclude<RoomStatus, "DELETED">]}</dd>
            </div>
            <div>
              <dt>รายละเอียด</dt>
              <dd>{selectedRoom.roomType.description || "ไม่มีรายละเอียด"}</dd>
            </div>
            <div>
              <dt>สร้างเมื่อ</dt>
              <dd>{new Date(selectedRoom.createdAt).toLocaleString()}</dd>
            </div>
          </dl>

          {canManage && (
            <div className="form-actions">
              <button
                className="secondary-button"
                onClick={() => setEditorRoom(selectedRoom)}
              >
                แก้ไข
              </button>
              <button
                className="danger-button"
                onClick={() => void removeSelected()}
              >
                ลบ
              </button>
            </div>
          )}
        </aside>
      )}

      {editorRoom !== undefined && (
        <RoomEditor
          room={editorRoom}
          roomTypes={roomTypes}
          onClose={() => setEditorRoom(undefined)}
          onSaved={loadDashboard}
        />
      )}

      {isRoomTypeEditorOpen && (
        <RoomTypeEditor
          onClose={() => setRoomTypeEditorOpen(false)}
          onSaved={loadDashboard}
        />
      )}
    </div>
  );
}
