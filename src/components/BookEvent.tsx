'use client';

import { useState } from "react";
import { createBooking } from "@/lib/actions/booking.actions";
import posthog from "posthog-js";

const BookEvent = ({ eventId, slug }: { eventId: string, slug: string; }) => {
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [organizationOrSchool, setOrganizationOrSchool] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Pass eventId as string; let backend handle ObjectId conversion
        const { success } = await createBooking({
            eventId,
            slug,
            email,
            firstName,
            lastName,
            organizationOrSchool,
        });

        if (success) {
            setSubmitted(true);
            posthog.capture('event_booked', { eventId, slug, email, firstName, lastName, organizationOrSchool });
        } else {
            console.error('Booking creation failed');
            posthog.captureException('Booking creation failed');
        }
    }

    return (
        <div id="book-event">
            {submitted ? (
                <p className="text-sm">Thank you for signing up!</p>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="firstName">First Name</label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            id="firstName"
                            placeholder="Enter your first name"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="lastName">Last Name</label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            id="lastName"
                            placeholder="Enter your last name"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="organizationOrSchool">Organization or School (optional)</label>
                        <input
                            type="text"
                            value={organizationOrSchool}
                            onChange={(e) => setOrganizationOrSchool(e.target.value)}
                            id="organizationOrSchool"
                            placeholder="Enter your organization or school"
                        />
                    </div>
                    <div>
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            id="email"
                            placeholder="Enter your email address"
                            required
                        />
                    </div>
                    <button type="submit" className="button-submit">Submit</button>
                </form>
            )}
        </div>
    )
}
export default BookEvent