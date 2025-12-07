'use server';

import Booking from '@/database/booking.model';
import connectDB from "@/lib/mongodb";
import type { IBooking } from '@/database/booking.model';
import { Types } from 'mongoose';

type CreateBookingInput = {
    eventId: string; // Accept eventId as string
    slug: string;
    email: string;
    firstName: string;
    lastName: string;
    organizationOrSchool?: string;
}

export const createBooking = async (bookingData: CreateBookingInput) => {
    try {
        await connectDB();

        // Convert eventId to ObjectId
        const { eventId, ...rest } = bookingData;
        const bookingFields = {
            ...rest,
            eventId: new Types.ObjectId(eventId),
        };

        await Booking.create(bookingFields);

        return { success: true };
    } catch (e) {
        console.error('create booking failed', e);
        return { success: false };
    }
}