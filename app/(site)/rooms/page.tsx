import type {Metadata} from "next";
import {getRooms} from "@/lib/db";
import RoomCard from "@/components/RoomCard";

export const metadata: Metadata = {title: "All Rooms on ECR | Blue Waves Villas And Resorts"};

export default async function Rooms() {
  const rooms = await getRooms();
  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="font-serif text-3xl md:text-4xl">All Rooms</h1>
      {rooms.length ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{rooms.map((r) => <RoomCard key={r.slug} r={r} />)}</div> : <p className="mt-6 text-ink/70">No rooms are listed yet.</p>}
    </div>
  );
}
