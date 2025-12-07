import Image from "next/image";
import ExploreBtn from "@/components/ExploreBtn";
import EventCard from "@/components/EventCard";
import type { IEvent } from "@/database/event.model";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default async function Home() {
    'use cache';
    const response = await fetch(`${BASE_URL}/api/events`);
    const data = await response.json();
    const events = data.events;
    

    return (
        <section>
            <h1 className="text-center">
                The hub for Every Dev <br /> Event You Can&apos;t Miss
            </h1>
            <p className="text-center mt-5">
                Hackathons, conferences, meetups, and more - all in one place.
            </p>
            <ExploreBtn />
            <div className="mt-20 space-y-7">
                <h3>
                    Featured Events
                </h3>
                <ul className="events">
                    {events && events.length > 0 && events.map((event: IEvent) => (
                        <li key={event.slug} className="list-none">
                            <EventCard {...event} />
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}