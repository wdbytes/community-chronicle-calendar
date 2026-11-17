# Community Chronicle Calendar

Build a modern, professional community event calendar web application.

The application will eventually have three components:

1. A public-facing calendar where anyone can browse community events without logging in.
2. A public event submission form where visitors can submit events for administrator approval.
3. A private administrator portal where authorized administrators can manage events, review submissions, and manage categories.

For this first phase, focus on the application foundation, database structure, and public calendar interface. Do not build the submission system or administrator portal yet.

### Public Calendar

Create a polished monthly calendar interface inspired by modern calendar applications such as Google Calendar.

Include:
- Traditional seven-column calendar grid, Monday through Sunday.
- Previous and next month navigation.
- A Today button.
- Clearly displayed month and year.
- Events displayed on their corresponding dates.
- Event titles and times.
- Clickable events that open a detailed event view.
- Month view and chronological list/agenda view.
- Responsive desktop, tablet, and mobile layouts.

### Events and Categories

Create a database structure for calendar events with the following fields:

- Title.
- Description.
- Start date and time.
- End date and time.
- All-day event option.
- Location and address.
- Organization/event host.
- Website URL.
- Registration URL.
- Category.
- Publication status.

Create a separate categories table with:
- Category name.
- Description.
- Customizable display color.

Create initial example categories:
- Community.
- Arts & Culture.
- Education.
- Government.
- Health & Wellness.
- Sports & Recreation.
- Family.
- Business.

Events should automatically inherit their display color from their assigned category.

### Design

Use the supplied calendar screenshot as visual inspiration.

The design should be clean, professional, modern, and appropriate for a local community organization or publication.

Prioritize readable event titles, comfortable spacing, subtle borders, intuitive navigation, and tasteful category colors.

### Technical Foundation

Use Lovable's native backend or Supabase for persistent database storage.

Structure the database and application so that we can add the following in future phases without rebuilding the application:

- Administrator authentication and protected management portal.
- Event creation, editing, and deletion.
- Public event submission form.
- Pending submission approval workflow.
- Category management.
- Recurring events.
- Calendar exports.

Do not create a static mockup. The calendar and database should be functional.

Keep the architecture organized, use reusable components, and avoid unnecessary dependencies.

For this phase, prioritize a working public calendar with sample events and category-based colors. Do not implement future features prematurely.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://community-chronicle-calendar.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5c4af325-9393-4dfb-8272-22844207a3f8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
