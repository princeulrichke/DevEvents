import {NextRequest, NextResponse} from "next/server";
import { v2 as cloudinary } from 'cloudinary';

import connectDB from "@/lib/mongodb";
import Event from '@/database/event.model';

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const formData = await req.formData();

        let eventData: any;

        try {
            eventData = Object.fromEntries(formData.entries());
        } catch (e) {
            return NextResponse.json({ message: 'Invalid JSON data format'}, { status: 400 })
        }

        const file = formData.get('image') as File;
        if(!file) return NextResponse.json({ message: 'Image file is required'}, { status: 400 });

        // Parse tags and agenda
        let tags = [];
        let agenda = [];
        try {
            tags = JSON.parse(formData.get('tags') as string);
            agenda = JSON.parse(formData.get('agenda') as string);
        } catch {
            return NextResponse.json({ message: 'Tags and agenda must be valid JSON arrays'}, { status: 400 });
        }

        // Parse organizer
        let organizer;
        try {
            organizer = JSON.parse(formData.get('organizer') as string);
        } catch {
            // fallback: build from individual fields
            organizer = {
                name: formData.get('organizer_name'),
                email: formData.get('organizer_email'),
                organization: formData.get('organizer_organization'),
                partners: formData.get('organizer_partners') ? JSON.parse(formData.get('organizer_partners') as string) : [],
            };
        }

        // Upload image to Cloudinary
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'DevEvent' }, (error, results) => {
                if(error) return reject(error);
                resolve(results);
            }).end(buffer);
        });

        eventData.image = (uploadResult as { secure_url: string }).secure_url;

        // Create event using the full model
        const createdEvent = await Event.create({
            title: eventData.title,
            description: eventData.description,
            overview: eventData.overview,
            image: eventData.image,
            venue: eventData.venue,
            location: eventData.location,
            date: eventData.date,
            time: eventData.time,
            mode: eventData.mode,
            audience: eventData.audience,
            agenda: agenda,
            organizer: organizer,
            tags: tags,
        });

        return NextResponse.json({ message: 'Event created successfully', event: createdEvent }, { status: 201 });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ message: 'Event Creation Failed', error: e instanceof Error ? e.message : 'Unknown'}, { status: 500 })
    }
}

export async function GET() {
    try {
        await connectDB();

        const events = await Event.find().sort({ createdAt: -1 });

        return NextResponse.json({ message: 'Events fetched successfully', events }, { status: 200 });
    } catch (e) {
        return NextResponse.json({ message: 'Event fetching failed', error: e }, { status: 500 });
    }
}