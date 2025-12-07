'use server';
import connectDB from "@/lib/mongodb";
import Event from '@/database/event.model';
import Booking from '@/database/booking.model';
import { Types } from 'mongoose';
export const getSimilarEvents = async (slug: string) => {
    try {
        await connectDB();
        const event = await Event.findOne({ slug }).lean();
        if (!event) return [];

        const similarEvents = await Event.find({
            _id: { $ne: event._id }, // Exclude the current event
            tags: { $in: event.tags },
        })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean();
        return similarEvents;
    } catch (error) {
        return [];
    }
}

export const getBookingCountForEvent = async (eventId: string) => {
    try {
        await connectDB();
        const count = await Booking.countDocuments({ eventId: new Types.ObjectId(eventId) });
        return count;
    } catch (error) {
        console.error('Error fetching booking count:', error);
        return 0;
    }
}