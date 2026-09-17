import { useEffect, useState } from "react";
import { RoomStatus, type BookingInputApi, type Room, type RoomInput, type RoomType } from "@jongna/shared";
import { apiError, roomApi, roomImageUrl, bookingApi } from "../lib/api";
import { authClient } from "../lib/auth";
import { toast } from "react-toastify";

const statusLabels: Record<Exclude<RoomStatus, "DELETED">, string> = {
  AVILIBLE: "ว่าง",
  UNAVILIBLE: "ไม่ว่าง",
  CLEANING: "กำลังทำความสะอาด",
};



export default function Rooms() {
  const [search, setSearch] = useState("");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { data: session } = authClient.useSession();
  const canManage = Boolean(session);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [editorRoom, setEditorRoom] = useState<Room | null | undefined>(undefined);
  const [isRoomTypeEditorOpen, setRoomTypeEditorOpen] = useState(false);

  useEffect(() => {
    let current = true;
    const timeout = window.setTimeout(() => {
      void roomApi.list(1, search).then((page) => {
        if (!current) return;
        setRooms(page.items);
        setTotal(page.total);
        setError("");
      }).catch((requestError: unknown) => {
        if (current) setError(apiError(requestError));
      }).finally(() => {
        if (current) setLoading(false);
      });
    }, 200);
    return () => { current = false; window.clearTimeout(timeout); };
  }, [search]);


  async function openDetails(id: string) {
    try { setSelectedRoom(await roomApi.get(id)); }
    catch (requestError) { setError(apiError(requestError)); }
  }

  function CheckAvilible(room: Room) {
    if (room.status === "AVILIBLE") {
      return true
    } else {
      return false
    }
  }

  async function ReserveRoom(id: string) {
    try {

      const datetime = new Date()

      const BookingData: BookingInputApi = {
        roomId: id,
        check_in_date: datetime,
        check_out_date: datetime,
      }

      const NewBooking = await bookingApi.create(BookingData)

      console.log(NewBooking)
      toast.success("Success!")
    } catch(err) {
      toast.error("Something went wrong")
    }
  }

  return (
    <section className="rooms-page">
      <div className="rooms-heading">
        <div>
          <p className="eyebrow">รายการห้องพัก</p>
          <h1>ค้นหาห้องพัก</h1>
          <p>ค้นหาห้องพักด้วยหมายเลขห้องหรือประเภทห้อง</p>
        </div>
      </div>

      <label className="room-search">
        <span>ค้นหาห้องพัก</span>
        <input
          value={search}
          onChange={(event) => {
            setLoading(true);
            setSearch(event.target.value);
          }}
          placeholder="เช่น 101 หรือ ดีลักซ์"
          autoComplete="off"
        />
      </label>

      <p className="search-summary">
        {loading ? "กำลังค้นหาห้องพัก…" : "พบ " + total + " ห้อง"}
      </p>

      {error && <p className="form-error">{error}</p>}

      <div className="room-grid">
        {!loading && rooms.map((room) => (
          <article className="room-grid-card" key={room.id}>
            {roomImageUrl(room.image) && (
              <div className="w-full flex justify-center align-middle">
                <img
                  className="room-card-image rounded-xl"
                  src={roomImageUrl(room.image) ?? undefined}
                  alt={`ห้อง ${room.number}`}
                  onClick={() => void openDetails(room.id)}
                />
              </div>
            )}

            <div
              className="room-card-top"
              onClick={() => void openDetails(room.id)}
            >
              <span className="room-number">{room.number}</span>
              <span className={`status ${room.status.toLowerCase()}`}>
                {statusLabels[room.status as Exclude<RoomStatus, "DELETED">]}
              </span>
            </div>

            <h2 onClick={() => void openDetails(room.id)}>{room.roomType.name}</h2>
            <p onClick={() => void openDetails(room.id)}>
              {room.roomType.description || "ห้องพักสะดวกสบาย"}
            </p>

            <div className="room-card-footer">
              <span>เริ่มต้น</span>
              <strong>
                ฿{room.price.toLocaleString()} <small>/คืน</small>
              </strong>
            </div>

            { CheckAvilible(room) && (
              <div 
                className="w-full flex justify-center align-middle bg-green-400 p-2 rounded-md mt-2 text-md"
                onClick={ async () => await ReserveRoom(room.id)}
                >
                <button>จองห้อง</button>
              </div>
            ) 

            }
          </article>
        ))}
      </div>

      {!loading && !rooms.length && (
        <div className="empty-search">
          <h2>ไม่พบห้องพักที่ตรงกัน</h2>
          <p>ลองค้นหาด้วยหมายเลขห้องหรือประเภทห้องอื่น</p>
        </div>
      )}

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

          {canManage && <div className="form-actions"></div>}
        </aside>
      )}
    </section>
  );
}
