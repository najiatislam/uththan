# 🌱 উত্থান (Uththan) — Feature Guide & UX Gap Analysis

> **Ascent Towards Equality** — A mobile-first digital community portal for the Dalit and underprivileged communities of Bangladesh.

---

## 📋 Table of Contents

1. [App Overview](#1-app-overview)
2. [How to Use the App](#2-how-to-use-the-app)
3. [Feature Deep-Dive](#3-feature-deep-dive)
   - [Authentication](#-authentication-লগইন--নিবন্ধন)
   - [Home Dashboard](#-home-dashboard-হোম)
   - [শিক্ষা — Learning Hub](#-শিক্ষা--learning-hub)
   - [অধিকার — Rights Portal](#-অধিকার--rights-portal)
   - [বন্ধন — Mentorship](#-বন্ধন--mentorship)
   - [সুরক্ষা — Micro-Insurance](#-সুরক্ষা--micro-insurance)
4. [Missing Features & UX Gaps](#4-missing-features--ux-gaps)
5. [Quick Summary Table](#5-quick-summary-table)

---

## 1. App Overview

**Uththan** is a mobile-first web app (PWA-style) targeting socioeconomically marginalised communities — particularly the Dalit and underprivileged populations of Bangladesh. It consolidates four pillars of empowerment into a single app:

| Pillar | Bengali Name | English Name |
|--------|-------------|--------------|
| 📚 Education | শিক্ষা | Learning Hub |
| ⚖️ Rights | অধিকার | Rights Portal |
| 🤝 Mentorship | বন্ধন | Mentorship |
| 🛡️ Insurance | সুরক্ষা | Micro-Insurance |

The entire UI is in **Bengali (বাংলা)** and is designed as a mobile card-based app with bottom navigation.

**Tech Stack:** React + TypeScript (Vite) on the frontend, Node.js + Express + TypeScript on the backend, MongoDB Atlas as the primary database with a local JSON mock fallback.

---

## 2. How to Use the App

### Step 1 — Log In or Register
- Open the app. You are taken to the **Login screen**.
- You can either:
  - **Register** with your name, mobile number (Bangladeshi format e.g. `017xxxxxxxx`), and a password (min. 6 chars).
  - **Log in** with your existing mobile number and password.
  - Use the **"ডেমো গেস্ট লগইন"** one-click button to access a pre-loaded demo account instantly without signing up.

### Step 2 — Explore the Home Dashboard
- After login you land on the **Home screen**, which shows:
  - Your name and avatar in the header.
  - A live **announcement card** for recent government notices.
  - **Four feature tiles** (শিক্ষা, অধিকার, বন্ধন, সুরক্ষা) to navigate to each section.
  - A **course progress card** showing your most recent enrolled course.
  - A daily **motivational quote** at the bottom.

### Step 3 — Navigate Using Bottom Navigation
- The persistent **bottom navigation bar** gives you one-tap access to all four modules from anywhere in the app.

### Step 4 — Use Each Module
Each module is described in detail below under [Feature Deep-Dive](#3-feature-deep-dive).

---

## 3. Feature Deep-Dive

---

### 🔐 Authentication (লগইন / নিবন্ধন)

**What it does:**
Secures the app so only registered users can access features.

**How a user uses it:**

| Action | Steps |
|--------|-------|
| **New Registration** | Tap "নতুন অ্যাকাউন্ট" tab → Enter your name, mobile number, password → Tap "নিবন্ধন করুন" |
| **Login** | Enter your registered mobile number and password → Tap "লগইন" |
| **Demo Login** | Tap "🔑 ডেমো গেস্ট লগইন (এক ক্লিকে)" — no credentials needed |

**Under the hood:**
- Passwords are hashed with **bcryptjs** (industry-standard).
- A **JWT token** (valid 7 days) is issued on success and stored in the browser.
- All protected routes redirect to `/login` if you are not authenticated.
- Server-side validation ensures mobile numbers are in valid Bangladeshi format.

---

### 🏠 Home Dashboard (হোম)

**What it does:**
Gives a high-level summary of the app and personalises the experience.

**User flow:**
1. Your **name** and first-letter **avatar** are displayed in the green header.
2. An **Announcement Card** (📢) shows the latest government notice (e.g. social safety net programmes). Tapping it does not navigate anywhere currently (see [UX Gaps](#4-missing-features--ux-gaps)).
3. The **4-tile feature grid** lets you tap any module to jump directly to it.
4. The **Progress Card** shows:
   - Your currently enrolled course (or first available course).
   - A visual progress bar showing completed vs. total chapters.
   - A "পড়া চালিয়ে যান →" (Continue Reading) link to go to শিক্ষা.
5. A **Motivational Quote** card is displayed at the bottom for inspiration.

---

### 📚 শিক্ষা — Learning Hub

**What it does:**
Provides free SSC and HSC-level remedial courses with chapter-level progress tracking.

**How a user uses it:**

| Step | Action |
|------|--------|
| **Browse courses** | Navigate to শিক্ষা. Courses are listed under two tabs: "SSC কোর্সসমূহ" and "HSC কোর্সসমূহ". Tap a tab to switch. |
| **Enrol in a course** | Find a course you haven't joined. Tap the green **"শুরু করুন"** (Start) button on that course card. |
| **Track chapters** | Tap on any enrolled course card to expand it and see the full chapter list. |
| **Mark a chapter done** | Tap any chapter row to toggle it as complete (✓). Completed chapters turn green. |
| **Monitor progress** | The progress bar on each course card updates in real time. |

**Current course catalogue:**
- **SSC level:** Physics (পদার্থবিজ্ঞান), Mathematics (গণিত), Chemistry (রসায়ন), Higher Math (উচ্চতর গণিত)
- **HSC level:** Additional courses available at the HSC tab.

**Technical notes:**
- Progress is saved to the backend (MongoDB or mock JSON) via API call.
- Optimistic UI updates ensure the progress bar feels instant.
- Courses are filtered by level (`SSC` / `HSC`) dynamically from the database.

---

### ⚖️ অধিকার — Rights Portal

**What it does:**
A searchable information portal covering constitutional rights, government job quotas, and social welfare schemes specifically relevant to Dalit and underprivileged communities.

**How a user uses it:**

| Step | Action |
|------|--------|
| **Search** | Type a keyword in the search bar (e.g. "কোটা", "ভাতা", "সংবিধান"). Results filter in real time (250ms debounce). |
| **Filter by category** | Tap a chip pill: "সব" (All), "অধিকার" (Rights), "কোটা সুবিধা" (Quota Benefits), "কল্যাণ স্কিম" (Welfare Schemes). |
| **Read an entry** | Tap any card to expand it and read the full details and application process. |
| **Visit official link** | If available, a 🔗 link appears at the bottom of the expanded card, linking to the official government website (e.g. সমাজসেবা অধিদপ্তর). |
| **Clear search** | Tap the "মুছুন" button in the search bar to reset. |

**Categories explained:**
- **অধিকার (Rights):** Constitutional and legal rights for marginalised communities.
- **কোটা সুবিধা (Quota Benefits):** Government job reservation quota information.
- **কল্যাণ স্কিম (Welfare Schemes):** Social safety net programmes, stipends, and grants.

---

### 🤝 বন্ধন — Mentorship

**What it does:**
Connects users to volunteer mentors for career, academic, and legal guidance through a step-by-step quiz matching system and a real-time chat interface.

**How a user uses it:**

**First-time users (not yet matched):**

| Step | What happens |
|------|-------------|
| 1. See the welcome screen | Shows app description and a preview of available mentors. |
| 2. Tap "মেন্টর ম্যাচিং কুইজ শুরু করুন" | Starts the 2-question matching quiz. |
| 3. Answer Question 1 | Select your current education level (SSC / HSC / Graduate / Working). |
| 4. Answer Question 2 | Select what you need help with (Study guidance / Career advice / Legal rights / Motivation). |
| 5. Matching screen | A spinner runs for ~1.5 seconds while the backend matches you to the best available mentor. |
| 6. Chat screen | You are connected to your matched mentor and can start messaging. |

**Returning users (already matched):**
- You land directly on the **chat screen** with your mentor profile shown at the top.
- Your full chat history is loaded from the server.
- Type in the input box and tap ➤ to send a message.

**Rematch:**
- Tap the **"রিম্যাচ 🔄"** button in the top-right corner to disconnect from your current mentor and take the quiz again to find a new match.

**Mentor panel shown on welcome screen:**
Displays up to 3 mentor previews (name, role, avatar).

---

### 🛡️ সুরক্ষা — Micro-Insurance

**What it does:**
Provides access to low-cost micro health and life insurance plans, a dashboard for your active policy, and a digital claims filing system.

**How a user uses it:**

**If no plan is active:**
1. Scroll down to see available plans listed under "উপলব্ধ ক্ষুদ্র-বিমা স্কিমসমূহ".
2. Each plan shows: plan name, monthly premium, maximum coverage limit, description, and feature list.
3. Tap **"স্কিম চালু করুন"** on any plan → A confirmation dialog appears → Confirm to activate the plan.

**If a plan is active:**
1. The top of the page shows your **Active Plan Dashboard** with:
   - Plan name and status badge (সক্রিয় / পেন্ডিং).
   - Start date and coverage limit.
   - Total premium paid so far.
2. Tap **"বিমা দাবি উত্থাপন"** (File a Claim) to open the claim form modal.

**Filing an insurance claim:**
1. The modal opens from the bottom of the screen.
2. The plan name is pre-filled (read-only).
3. Enter the **claim amount** (in ৳ Taka) and the **reason/hospital details** in the textarea.
4. Tap **"আবেদন জমা দিন"** to submit. A spinner confirms submission.

**Claims history:**
- After submitting, all past claims appear in the "দাবির ইতিহাস" section.
- Each claim shows: plan name, claim ID, date, reason, amount, and a colour-coded **status badge**:
  - 🟡 **পেন্ডিং** — Under review.
  - 🟢 **অনুমোদিত** — Approved.
  - 🔴 **প্রত্যাখ্যাত** — Rejected.

---

## 4. Missing Features & UX Gaps

The following features are **absent or incomplete** in the current version and would significantly improve usability and user-friendliness for the target audience.

---

### 🚨 Critical (Blocks Core Usability)

| # | Gap | Description |
|---|-----|-------------|
| 1 | **No password reset / "Forgot Password"** | If a user forgets their password, there is no recovery flow. For a low-literacy audience with shared devices, this is critical. |
| 2 | **No OTP / SMS verification on registration** | Anyone can register with a fake number. No phone number ownership verification exists, making the system insecure for real insurance and mentorship use. |
| 3 | **Mentor chat is simulated, not real-time** | Chat messages are stored in the backend mock DB but there is no WebSocket/SSE connection. Messages sent by the "mentor" are actually pre-loaded from the database — there is no real mentor responding in real time. |
| 4 | **No way to actually pay a premium** | The "স্কিম চালু করুন" button activates a plan without any payment gateway. Insurance without payment is not real insurance — this needs bKash/Nagad/SSL Commerz integration. |
| 5 | **No log-out button** | After logging in, there is no way to log out from inside the app. The JWT token stays in the browser until it expires (7 days). Critical for shared-device users. |

---

### ⚠️ Important (Degrades User Experience)

| # | Gap | Description |
|---|-----|-------------|
| 6 | **Home announcement card is not tappable/linkable** | The 📢 announcement tells users to "see the Odhikar tab" but tapping the card does nothing. It should navigate to the অধিকার page. |
| 7 | **No profile/settings page** | Users cannot change their name, phone number, or password. There is no account settings section at all. |
| 8 | **Mentor quiz has only 2 questions** | The matching algorithm is very basic (only education level + goal). More questions (district, language preference, availability) would produce better matches. |
| 9 | **No notification system** | Insurance claim status changes (Pending → Approved) happen silently. Users have no way to know without manually opening the app. Push notifications or an in-app notification centre are missing. |
| 10 | **Course content is titles only — no actual content** | The শিক্ষা module shows chapter names and allows marking them as complete, but there are **no actual lessons, text, videos, or quizzes** inside any chapter. The core learning experience is absent. |
| 11 | **No offline support** | The app requires an internet connection for everything. Given the rural, low-connectivity target audience, offline mode (cached courses, cached rights info) would be very valuable. |
| 12 | **No search in শিক্ষা** | Users cannot search for a specific course or subject. As the course catalogue grows, this becomes a problem. |

---

### 💡 Nice to Have (Would Significantly Improve Engagement)

| # | Gap | Description |
|---|-----|-------------|
| 13 | **No Bangla keyboard shortcut or voice input hint** | Many target users may struggle to type in Bengali on mobile. A hint to use their phone's Bangla keyboard or voice input would help. |
| 14 | **Motivational quote is hardcoded** | The home page always shows the same Nelson Mandela quote. A rotating daily quote (fetched from backend or a static list) would feel more alive. |
| 15 | **No sharing feature** | Users cannot share a rights article, an insurance plan, or a course link with family members via WhatsApp/social media. |
| 16 | **No accessibility language toggle (English/Bengali)** | The entire UI is in Bengali only. Some educated users or administrators may prefer an English option. |
| 17 | **No gamification / learning streaks** | No badges, completion certificates, or streak tracking to motivate continued learning — these are proven tools for engagement in low-income EdTech. |
| 18 | **Claim form has no file upload** | Real insurance claims require uploading a hospital bill / prescription photo. The form only takes text input. |
| 19 | **No admin dashboard** | There is no way for an administrator to approve/reject claims, manage mentor availability, add new rights content, or add new courses without directly editing the database. |
| 20 | **No "About" or "Help" page** | New users have no onboarding tutorial, FAQ, or help section. First-time users may not understand what the app is for or how to use it. |

---

## 5. Quick Summary Table

| Feature | Status | User-Friendly? |
|---------|--------|----------------|
| Login / Register | ✅ Working | ✅ Yes — but missing Forgot Password & OTP |
| Demo Guest Login | ✅ Working | ✅ Very easy |
| Home Dashboard | ✅ Working | ⚠️ Announcement not tappable |
| Course Browse & Enrol | ✅ Working | ⚠️ No actual course content inside chapters |
| Chapter Progress Tracking | ✅ Working | ✅ Yes |
| Rights Search & Filter | ✅ Working | ✅ Yes |
| Official Govt. Links | ✅ Working | ✅ Yes |
| Mentor Matching Quiz | ✅ Working | ⚠️ Only 2 questions, limited matching quality |
| Mentor Chat | ⚠️ Simulated | ❌ Not real-time, no live mentor |
| Insurance Plan Browse | ✅ Working | ✅ Yes |
| Insurance Plan Activation | ⚠️ No payment | ❌ No payment gateway integration |
| Claims Filing | ✅ Working | ⚠️ No file upload for receipts |
| Claims History | ✅ Working | ✅ Yes |
| Log Out | ❌ Missing | ❌ No log-out button exists |
| Password Reset | ❌ Missing | ❌ No recovery flow |
| Notifications | ❌ Missing | ❌ No push or in-app alerts |
| Offline Mode | ❌ Missing | ❌ Requires internet for all features |
| Profile / Settings | ❌ Missing | ❌ Cannot update personal info |
| Admin Dashboard | ❌ Missing | ❌ No content management UI |
| Actual Course Content | ❌ Missing | ❌ Only chapter names, no lessons |

---

*Documentation generated: June 2026 — উত্থান · Ascent Towards Equality*
