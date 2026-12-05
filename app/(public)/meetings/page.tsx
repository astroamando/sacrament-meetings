import Link from "next/link";
import { auth } from "@/auth";
import { Suspense } from "react";
import MeetingCard from "@/components/MeetingCard";
import MeetingSearch from "@/components/MeetingSearch";
import Pagination from "@/components/Pagination";
import { getPaginatedMeetings } from "@/lib/meetings-postgres";

export const dynamic = "force-dynamic";

export default async function MeetingsPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; page?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const query = typeof params.query === "string" ? params.query.trim() : "";
  const requested = Number(params.page || "1");
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;

  const { meetings, currentPage, totalPages } =
    await getPaginatedMeetings(query, page);

  return (
    <main>
      <h1 className="mb-4 text-3xl font-bold">Sacrament Meetings</h1>
      {session?.user && (
  <Link href="/meetings/new" className="mb-4 inline-block rounded bg-blue-700 px-4 py-2 text-white">
    New Meeting
  </Link>
)}
<Suspense fallback={<p>Loading search...</p>}>
        <MeetingSearch />
      </Suspense>

      <div className="grid gap-6 md:grid-cols-2">
        {meetings.map(meeting => (
          <MeetingCard key={meeting.id} meeting={meeting} />
        ))}
      </div>

      {meetings.length === 0 && <p>No meetings found.</p>}

      <Suspense fallback={null}>
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </Suspense>
    </main>
  );
}
