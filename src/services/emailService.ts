import emailjs from '@emailjs/browser';
import { User } from '../types';

// These should ideally be in environment variables
const SERVICE_ID = 'service_id'; // Placeholder
const TEMPLATE_ID = 'template_id'; // Placeholder
const PUBLIC_KEY = 'public_key'; // Placeholder

export const emailService = {
    sendAnnouncementEmail: async (
        students: User[],
        announcement: { title: string; content: string; date?: string; authorName: string }
    ) => {
        // In a real backend, we would batch these or send via a backend queue.
        // For frontend-only EmailJS, we have limits. We'll simulate sending or send to one for demo.

        console.log(`Preparing to send emails to ${students.length} students`);

        const emailPromises = students.map(student => {
            const templateParams = {
                to_name: student.name,
                to_email: student.email,
                announcement_title: announcement.title,
                announcement_content: announcement.content,
                event_date: announcement.date ? `Event Date: ${announcement.date}` : '',
                author_name: announcement.authorName
            };

            // Check if we have valid keys (basic check)
            if (SERVICE_ID === 'service_id') {
                console.log('Mock Email Sent:', templateParams);
                return Promise.resolve({ status: 200, text: 'Mock Success' });
            }

            return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
                .catch(err => {
                    console.error('Failed to send email to', student.email, err);
                    return null;
                });
        });

        try {
            await Promise.all(emailPromises);
            console.log('All emails processed');
            return true;
        } catch (error) {
            console.error('Error in email service:', error);
            return false;
        }
    }
};
